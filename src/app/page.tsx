'use client';

import React, { useState, useEffect } from 'react';
import SubscriptionCard from '@/components/SubscriptionCard';
import CancelModal from '@/components/CancelModal';
import { Subscription, PaymentLog } from '@/lib/types';
import Link from 'next/link';
import { ShieldCheck, ArrowRight, History, CheckCircle2, RefreshCw } from 'lucide-react';

export default function DashboardPage() {
  const [subscription, setSubscription] = useState<Subscription | null>({
    id: 'sub_local_1',
    paypal_subscription_id: 'I-BW523182GA2',
    status: 'ACTIVE',
    subscriber_email: 'comprador-sandbox@paypal.com',
    subscriber_name: 'Usuario Prueba Sandbox',
    next_billing_time: '2026-09-02T12:00:00Z',
    plan: {
      id: 2,
      name: 'Plan Pro',
      slug: 'pro',
      description: 'El plan más popular para profesionales',
      paypal_plan_id: 'P-PRO-SANDBOX-ID',
      price: 29.00,
      currency: 'USD',
      interval: 'MONTH',
      features: ['Proyectos ilimitados', 'Integración Webhooks'],
      is_active: true,
    },
  });

  const [paymentLogs, setPaymentLogs] = useState<PaymentLog[]>([
    {
      id: 'log_1',
      paypal_sale_id: 'SALE-8823194',
      amount: 29.00,
      currency: 'USD',
      status: 'COMPLETED',
      event_type: 'PAYMENT.SALE.COMPLETED',
      paid_at: '2026-08-02 12:00:00',
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const fetchSubscriptionDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/billing/paypal/details?id=I-BW523182GA2');
      if (res.ok) {
        const data = await res.json();
        if (data.subscription) {
          setSubscription(data.subscription);
        }
      }
    } catch (e) {
      console.log('Usando datos de muestra en entorno local');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async (reason: string) => {
    try {
      const res = await fetch('/api/billing/paypal/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionId: subscription?.paypal_subscription_id || 'I-BW523182GA2',
          reason: reason,
        }),
      });

      setSubscription((prev) =>
        prev
          ? {
              ...prev,
              status: 'CANCELLED',
              canceled_at: new Date().toISOString(),
              cancellation_reason: reason,
            }
          : null
      );

      setNotification('Suscripción cancelada exitosamente en PayPal Sandbox.');
    } catch (err: any) {
      throw new Error(err.message || 'Error al cancelar');
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner / Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-gray-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
            Panel de Gestión de Suscripción
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Consulta el estado de tu cuenta, renovaciones automáticas y administra tu plan con PayPal API.
          </p>
        </div>

        <Link
          href="/pricing"
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-paypal-blue hover:bg-paypal-lightBlue text-white shadow-lg transition-all"
        >
          <span>Cambiar / Ver Planes</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {notification && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-xs underline">
            Cerrar
          </button>
        </div>
      )}

      {/* Main Subscription Card */}
      <SubscriptionCard
        subscription={subscription}
        onCancelRequest={() => setIsCancelModalOpen(true)}
        onRefresh={fetchSubscriptionDetails}
        loading={loading}
      />

      {/* Historial de Pagos y Renovaciones */}
      <div className="rounded-2xl glass-card p-6 border border-gray-800">
        <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-4">
          <div className="flex items-center space-x-2 text-white">
            <History className="w-5 h-5 text-paypal-gold" />
            <h3 className="font-bold text-lg">Historial de Renovaciones y Cobros</h3>
          </div>
          <span className="text-xs text-gray-400">Sincronizado con Webhooks</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">ID Transacción PayPal</th>
                <th className="py-3 px-4">Monto</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4">Evento</th>
                <th className="py-3 px-4">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {paymentLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-paypal-gold font-medium">
                    {log.paypal_sale_id}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-white">
                    ${log.amount.toFixed(2)} {log.currency}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      COMPLETADO
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-400 font-mono">{log.event_type}</td>
                  <td className="py-3.5 px-4 text-gray-400">{log.paid_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Cancelación */}
      {subscription && (
        <CancelModal
          isOpen={isCancelModalOpen}
          subscriptionId={subscription.paypal_subscription_id}
          onClose={() => setIsCancelModalOpen(false)}
          onConfirmCancel={handleCancelSubscription}
        />
      )}
    </div>
  );
}
