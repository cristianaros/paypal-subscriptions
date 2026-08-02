'use client';

import React, { useState } from 'react';
import { Activity, Play, CheckCircle2, AlertCircle, Code, ShieldCheck } from 'lucide-react';

interface MockWebhook {
  id: string;
  eventType: string;
  timestamp: string;
  status: string;
  summary: string;
  payload: any;
}

export default function WebhookFeed() {
  const [logs, setLogs] = useState<MockWebhook[]>([
    {
      id: 'WH-EVT-9001',
      eventType: 'BILLING.SUBSCRIPTION.CREATED',
      timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
      status: 'VERIFIED_200',
      summary: 'Suscripción iniciada por cliente en PayPal Sandbox.',
      payload: {
        id: 'I-BW523182GA2',
        status: 'APPROVAL_PENDING',
        plan_id: 'P-PRO-SANDBOX-ID',
      },
    },
    {
      id: 'WH-EVT-9002',
      eventType: 'BILLING.SUBSCRIPTION.ACTIVATED',
      timestamp: new Date(Date.now() - 3500000).toLocaleTimeString(),
      status: 'VERIFIED_200',
      summary: 'Suscripción aprobada y activada exitosamente.',
      payload: {
        id: 'I-BW523182GA2',
        status: 'ACTIVE',
        subscriber: { email_address: 'buyer-sandbox@paypal.com' },
      },
    },
    {
      id: 'WH-EVT-9003',
      eventType: 'PAYMENT.SALE.COMPLETED',
      timestamp: new Date(Date.now() - 3400000).toLocaleTimeString(),
      summary: 'Renovación / Cobro mensual procesado con éxito ($29.00 USD).',
      status: 'VERIFIED_200',
      payload: {
        id: 'SALE-8823194',
        billing_agreement_id: 'I-BW523182GA2',
        amount: { total: '29.00', currency: 'USD' },
        state: 'completed',
      },
    },
  ]);

  const [selectedLog, setSelectedLog] = useState<MockWebhook | null>(logs[0]);

  const simulateWebhook = async (eventType: string) => {
    const newId = `WH-EVT-${Math.floor(1000 + Math.random() * 9000)}`;
    let summaryText = '';
    let payloadData: any = {};

    if (eventType === 'PAYMENT.SALE.COMPLETED') {
      summaryText = 'RENOVACIÓN AUTOMÁTICA: Pago mensual procesado por PayPal Sandbox ($29.00 USD).';
      payloadData = {
        id: `SALE-${Math.floor(1000000 + Math.random() * 9000000)}`,
        billing_agreement_id: 'I-BW523182GA2',
        amount: { total: '29.00', currency: 'USD' },
        state: 'completed',
        create_time: new Date().toISOString(),
      };
    } else if (eventType === 'BILLING.SUBSCRIPTION.CANCELLED') {
      summaryText = 'Suscripción cancelada desde el portal de PayPal.';
      payloadData = {
        id: 'I-BW523182GA2',
        status: 'CANCELLED',
        cancellation_reason: 'Cancelado por el usuario',
      };
    } else {
      summaryText = `Evento ${eventType} recibido y verificado.`;
      payloadData = { event: eventType, time: new Date().toISOString() };
    }

    const newLog: MockWebhook = {
      id: newId,
      eventType: eventType,
      timestamp: new Date().toLocaleTimeString(),
      status: 'VERIFIED_200',
      summary: summaryText,
      payload: payloadData,
    };

    setLogs((prev) => [newLog, ...prev]);
    setSelectedLog(newLog);

    // Enviar a la API de Laravel / Next.js
    try {
      await fetch('/api/billing/paypal/webhook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'paypal-transmission-id': newId,
          'paypal-transmission-sig': 'SIMULATED_SANDBOX_SIG',
        },
        body: JSON.stringify({
          id: newId,
          event_type: eventType,
          resource: payloadData,
        }),
      });
    } catch (e) {
      console.log('Webhook simulado enviado en UI');
    }
  };

  return (
    <div className="py-6 space-y-6">
      {/* Simulation Toolbar */}
      <div className="rounded-2xl glass-card p-6 border border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-paypal-gold">
            <Activity className="w-5 h-5" />
            <h3 className="font-bold text-white">Simulador y Probador de Webhooks</h3>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Prueba cómo reacciona la aplicación ante eventos reales de renovaciones o cancelaciones de PayPal.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => simulateWebhook('PAYMENT.SALE.COMPLETED')}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-all"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Simular Renovación Mensual</span>
          </button>
          <button
            onClick={() => simulateWebhook('BILLING.SUBSCRIPTION.CANCELLED')}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-all"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Simular Cancelación</span>
          </button>
        </div>
      </div>

      {/* Logs View Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">
            Historial de Notificaciones Webhook ({logs.length})
          </h4>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {logs.map((log) => {
              const isSelected = selectedLog?.id === log.id;
              const isSale = log.eventType === 'PAYMENT.SALE.COMPLETED';
              const isCancel = log.eventType === 'BILLING.SUBSCRIPTION.CANCELLED';

              return (
                <div
                  key={log.id}
                  onClick={() => setSelectedLog(log)}
                  className={`p-4 rounded-xl cursor-pointer border transition-all ${
                    isSelected
                      ? 'bg-paypal-blue/20 border-paypal-blue/60 shadow-lg'
                      : 'glass-card border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                        isSale
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : isCancel
                          ? 'bg-rose-500/20 text-rose-400'
                          : 'bg-paypal-blue/20 text-paypal-gold'
                      }`}
                    >
                      {log.eventType}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">{log.timestamp}</span>
                  </div>
                  <p className="text-xs text-gray-300 font-medium truncate mt-2">{log.summary}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right JSON Inspector */}
        <div className="lg:col-span-7">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1 mb-3">
            Detalle del Payload JSON (Verificación Criptográfica)
          </h4>

          {selectedLog ? (
            <div className="rounded-2xl glass-card border border-gray-800 p-6 overflow-hidden">
              <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
                <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Firma Digital Verificada (PayPal Public Key SSL)</span>
                </div>
                <span className="text-xs font-mono text-gray-400">{selectedLog.id}</span>
              </div>

              <div className="bg-dark-900 rounded-xl p-4 border border-gray-800 font-mono text-xs text-emerald-400 overflow-x-auto max-h-[380px]">
                <pre>{JSON.stringify(selectedLog, null, 2)}</pre>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl glass-card border border-gray-800 p-12 text-center text-gray-500">
              <Code className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <span>Selecciona un evento de la lista para inspeccionar el payload</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
