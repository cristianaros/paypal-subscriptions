'use client';

import React from 'react';
import WebhookFeed from '@/components/WebhookFeed';
import { Activity } from 'lucide-react';

export default function WebhooksPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-800 pb-6">
        <div className="flex items-center space-x-3 text-paypal-gold mb-2">
          <Activity className="w-6 h-6" />
          <span className="text-xs font-bold uppercase tracking-wider">Manejo Asíncrono de Eventos</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
          Monitor de Webhooks de PayPal
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Inspecciona notificaciones en vivo emitidas por PayPal cuando una suscripción se activa, se renueva automáticamente o se cancela.
        </p>
      </div>

      <WebhookFeed />
    </div>
  );
}
