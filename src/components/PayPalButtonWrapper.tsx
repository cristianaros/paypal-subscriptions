'use client';

import React, { useState } from 'react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

interface PayPalButtonWrapperProps {
  planId: string;
  planName: string;
  planPrice: number;
  currency?: string;
  onSuccess: (subscriptionId: string) => void;
}

export default function PayPalButtonWrapper({
  planId,
  planName,
  planPrice,
  currency = 'USD',
  onSuccess,
}: PayPalButtonWrapperProps) {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  // Reemplazar con tu Sandbox Client ID real de PayPal Developer Portal
  const paypalClientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || 'test';

  const handleCreateSubscription = (data: any, actions: any) => {
    setLoading(true);
    setErrorMessage(null);

    // Método 1: Usando la API direct de PayPal SDK en Frontend con plan_id
    return actions.subscription.create({
      plan_id: planId.startsWith('P-') ? planId : 'P-3RX065706M348833MY2534FI', // Plan ID de ejemplo Sandbox
    });
  };

  const handleApprove = async (data: any, actions: any) => {
    setLoading(false);
    const subscriptionId = data.subscriptionID;
    setSuccessId(subscriptionId);
    
    // Notificar al backend
    try {
      await fetch('/api/billing/paypal/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription_id: subscriptionId }),
      });
    } catch (e) {
      console.warn('Error sincronizando captura con backend local:', e);
    }

    onSuccess(subscriptionId);
  };

  const handleError = (err: any) => {
    setLoading(false);
    console.error('Error de PayPal Button:', err);
    setErrorMessage('Ocurrió un inconveniente al procesar la suscripción con PayPal Sandbox.');
  };

  return (
    <div className="w-full mt-4">
      {successId ? (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <h4 className="font-semibold text-emerald-300">¡Suscripción Aprobada!</h4>
          <p className="text-xs text-emerald-400/80 mt-1 font-mono">ID: {successId}</p>
        </div>
      ) : (
        <PayPalScriptProvider
          options={{
            clientId: paypalClientId,
            components: 'buttons',
            intent: 'subscription',
            vault: true,
            currency: currency,
          }}
        >
          {loading && (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="w-6 h-6 animate-spin text-paypal-gold mr-2" />
              <span className="text-xs text-gray-400">Cargando PayPal Sandbox...</span>
            </div>
          )}

          {errorMessage && (
            <div className="mb-3 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center">
              <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="relative z-10">
            <PayPalButtons
              style={{
                shape: 'rect',
                color: 'gold',
                layout: 'vertical',
                label: 'subscribe',
              }}
              createSubscription={handleCreateSubscription}
              onApprove={handleApprove}
              onError={handleError}
            />
          </div>
        </PayPalScriptProvider>
      )}
    </div>
  );
}
