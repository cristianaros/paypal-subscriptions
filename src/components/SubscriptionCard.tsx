'use client';

import React from 'react';
import { Subscription } from '@/lib/types';
import { ShieldCheck, Calendar, Mail, AlertTriangle, RefreshCw, XCircle } from 'lucide-react';

interface SubscriptionCardProps {
  subscription: Subscription | null;
  onCancelRequest: () => void;
  onRefresh: () => void;
  loading?: boolean;
}

export default function SubscriptionCard({
  subscription,
  onCancelRequest,
  onRefresh,
  loading = false,
}: SubscriptionCardProps) {
  if (!subscription) {
    return (
      <div className="rounded-2xl glass-card p-8 text-center max-w-xl mx-auto my-8">
        <div className="w-12 h-12 rounded-full bg-gray-800 text-gray-400 flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-white">Sin Suscripción Activa</h3>
        <p className="text-sm text-gray-400 mt-2">
          Actualmente no tienes un plan recurrente activo en tu cuenta.
        </p>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2 animate-pulse" />
            ACTIVA
          </span>
        );
      case 'APPROVAL_PENDING':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            PENDIENTE DE APROBACIÓN
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
            CANCELADA
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-orange-500/10 text-orange-400 border border-orange-500/30">
            SUSPENDIDA
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-500/10 text-gray-400 border border-gray-500/30">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="rounded-2xl glass-card p-8 border border-gray-800 relative overflow-hidden glow-paypal">
      {/* Background Subtle Accent */}
      <div className="absolute -right-16 -top-16 w-64 h-64 bg-paypal-blue/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800/80 pb-6">
        <div>
          <div className="flex items-center space-x-3">
            <h3 className="text-2xl font-bold text-white">
              {subscription.plan?.name || 'Plan Pro PayPal'}
            </h3>
            {getStatusBadge(subscription.status)}
          </div>
          <p className="text-xs text-gray-400 font-mono mt-1">
            PayPal Sub ID: <span className="text-paypal-gold font-semibold">{subscription.paypal_subscription_id}</span>
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Verificar en Sandbox</span>
        </button>
      </div>

      {/* Grid de Detalles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        <div className="flex items-start space-x-3">
          <div className="p-2 rounded-lg bg-gray-800/60 text-paypal-gold">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 block font-medium">Suscriptor (PayPal Email)</span>
            <span className="text-sm text-gray-200 font-semibold">
              {subscription.subscriber_email || 'comprador-sandbox@paypal.com'}
            </span>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="p-2 rounded-lg bg-gray-800/60 text-emerald-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 block font-medium">Próxima Fecha de Renovar / Cobro</span>
            <span className="text-sm text-gray-200 font-semibold">
              {subscription.next_billing_time
                ? new Date(subscription.next_billing_time).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })
                : 'Renovación mensual automática en PayPal'}
            </span>
          </div>
        </div>
      </div>

      {/* Cancel Action */}
      {subscription.status === 'ACTIVE' && (
        <div className="mt-8 pt-6 border-t border-gray-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-gray-400 flex items-center">
            <AlertTriangle className="w-4 h-4 text-amber-400 mr-2 flex-shrink-0" />
            <span>Al cancelar, mantendrás acceso hasta el final de tu ciclo de facturación.</span>
          </div>

          <button
            onClick={onCancelRequest}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors w-full sm:w-auto justify-center"
          >
            <XCircle className="w-4 h-4" />
            <span>Cancelar Suscripción</span>
          </button>
        </div>
      )}
    </div>
  );
}
