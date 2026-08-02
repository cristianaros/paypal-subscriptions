'use client';

import React from 'react';
import { BookOpen, CheckCircle, ShieldCheck, Terminal, Globe, Key, AlertTriangle } from 'lucide-react';

export default function GuidePage() {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-gray-800 pb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-3">
          <ShieldCheck className="w-4 h-4" />
          <span>Manual Completo Sandbox & Producción</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
          Guía de Verificación Sandbox, Webhooks y Salida a Producción
        </h1>
        <p className="text-sm text-gray-400 mt-2">
          Instrucciones detalladas para probar en PayPal Sandbox, configurar túneles de Webhooks locales y publicar cambios online en producción.
        </p>
      </div>

      {/* Steps */}
      <div className="space-y-6">
        {/* Step 1 */}
        <div className="rounded-2xl glass-card p-6 border border-gray-800">
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 rounded-xl bg-paypal-blue text-white flex items-center justify-center font-extrabold flex-shrink-0">
              1
            </div>
            <div className="space-y-3 flex-1">
              <h3 className="text-xl font-bold text-white flex items-center">
                <Key className="w-5 h-5 text-paypal-gold mr-2" />
                Obtención de Credenciales PayPal Developer
              </h3>
              <p className="text-xs text-gray-300">
                1. Inicia sesión en{' '}
                <a
                  href="https://developer.paypal.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-paypal-lightBlue underline"
                >
                  PayPal Developer Dashboard
                </a>.
                <br />
                2. Dirígete a <strong className="text-white">Apps & Credentials</strong> y selecciona el selector de entorno (<span className="text-emerald-400">Sandbox</span> o <span className="text-rose-400">Live</span>).
                <br />
                3. Haz clic en <strong className="text-white">Create App</strong> y copia tu <span className="font-mono text-paypal-gold">Client ID</span> y <span className="font-mono text-paypal-gold">Secret Key</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Step 2 */}
        <div className="rounded-2xl glass-card p-6 border border-gray-800">
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 rounded-xl bg-paypal-blue text-white flex items-center justify-center font-extrabold flex-shrink-0">
              2
            </div>
            <div className="space-y-3 flex-1">
              <h3 className="text-xl font-bold text-white flex items-center">
                <Terminal className="w-5 h-5 text-emerald-400 mr-2" />
                Configurar Webhooks Locales con Ngrok
              </h3>
              <p className="text-xs text-gray-300">
                Para recibir notificaciones asíncronas de cobros y renovaciones en tu máquina de desarrollo:
              </p>
              <div className="bg-dark-900 rounded-xl p-4 border border-gray-800 font-mono text-xs text-emerald-400">
                # Ejecutar Ngrok para apuntar a Laravel (puerto 8000) o Next.js (puerto 3000)<br />
                ngrok http 8000
              </div>
              <p className="text-xs text-gray-400">
                Copia la URL pública generada por Ngrok (ej: <span className="text-white font-mono">https://abc1234.ngrok-free.app/api/webhooks/paypal</span>) y regístrarla en PayPal Developer en tu App -&gt; <strong className="text-white">Add Webhook</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="rounded-2xl glass-card p-6 border border-gray-800">
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 rounded-xl bg-paypal-blue text-white flex items-center justify-center font-extrabold flex-shrink-0">
              3
            </div>
            <div className="space-y-3 flex-1">
              <h3 className="text-xl font-bold text-white flex items-center">
                <Globe className="w-5 h-5 text-paypal-gold mr-2" />
                Publicar Cambios (Salida a Producción Online)
              </h3>
              <div className="space-y-2 text-xs text-gray-300">
                <div className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Cambiar en <span className="font-mono text-white">.env</span> la variable <span className="font-mono text-paypal-gold">PAYPAL_MODE=live</span>.</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Actualizar con las credenciales de <strong className="text-white">Live Client ID</strong> y <strong className="text-white">Live Secret Key</strong>.</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Registrar la URL del Webhook de producción con SSL HTTPS activo (<span className="font-mono text-white">https://tu-dominio.com/api/webhooks/paypal</span>).</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Asignar la variable <span className="font-mono text-paypal-gold">PAYPAL_WEBHOOK_ID</span> con el hash de producción.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
