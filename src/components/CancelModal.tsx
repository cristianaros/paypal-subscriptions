'use client';

import React, { useState } from 'react';
import { AlertOctagon, Loader2, X } from 'lucide-react';

interface CancelModalProps {
  isOpen: boolean;
  subscriptionId: string;
  onClose: () => void;
  onConfirmCancel: (reason: string) => Promise<void>;
}

export default function CancelModal({
  isOpen,
  subscriptionId,
  onClose,
  onConfirmCancel,
}: CancelModalProps) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await onConfirmCancel(reason || 'Solicitado por el cliente desde el panel');
      setLoading(false);
      onClose();
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Error al procesar la cancelación en PayPal API');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-900/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg rounded-2xl glass-card border border-rose-500/30 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <div className="flex items-center space-x-3 text-rose-400">
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Confirmar Cancelación de Suscripción</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <p className="text-sm text-gray-300">
            ¿Estás seguro de que deseas cancelar tu suscripción con ID{' '}
            <span className="font-mono text-paypal-gold font-bold">{subscriptionId}</span>?
          </p>

          <p className="text-xs text-gray-400">
            Esta acción se comunicará inmediatamente con la API REST v1 de PayPal para detener los cobros automáticos futuros.
          </p>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2">
              Motivo de la cancelación (Opcional):
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ejemplo: Encontré otra alternativa, proyecto finalizado, etc."
              className="w-full rounded-xl bg-dark-900 border border-gray-700 p-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-800">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-300 bg-gray-800 hover:bg-gray-700 transition-colors"
            >
              Mantener Suscripción
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition-colors shadow-lg shadow-rose-600/20"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Cancelando en PayPal...' : 'Sí, Cancelar Suscripción'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
