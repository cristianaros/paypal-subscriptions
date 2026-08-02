'use client';

import React, { useState } from 'react';
import { Plan } from '@/lib/types';
import PayPalButtonWrapper from './PayPalButtonWrapper';
import { Check, Sparkles, Zap, ShieldAlert } from 'lucide-react';

interface PricingPlansProps {
  plans?: Plan[];
  onSubscriptionCreated?: (subId: string) => void;
}

const DEFAULT_PLANS: Plan[] = [
  {
    id: 1,
    name: 'Plan Básico',
    slug: 'basic',
    description: 'Ideal para independientes y freelancers.',
    paypal_plan_id: 'P-BASIC-SANDBOX-ID',
    price: 12.00,
    currency: 'USD',
    interval: 'MONTH',
    features: [
      'Acceso a todas las funciones básicas',
      'Hasta 5 proyectos simultáneos',
      'Soporte estándar por email',
      'Integración con PayPal Sandbox',
    ],
    is_active: true,
  },
  {
    id: 2,
    name: 'Plan Pro',
    slug: 'pro',
    description: 'El plan más popular para profesionales y startups.',
    paypal_plan_id: 'P-PRO-SANDBOX-ID',
    price: 29.00,
    currency: 'USD',
    interval: 'MONTH',
    features: [
      'Todo lo del Plan Básico',
      'Proyectos ilimitados',
      'Integración con Webhooks en tiempo real',
      'Soporte prioritario 24/7',
      'Renovación automática mensual',
    ],
    is_active: true,
  },
  {
    id: 3,
    name: 'Plan Empresarial',
    slug: 'enterprise',
    description: 'Para organizaciones con requerimientos de escala.',
    paypal_plan_id: 'P-ENT-SANDBOX-ID',
    price: 240.00,
    currency: 'USD',
    interval: 'YEAR',
    features: [
      'Todas las funciones avanzadas',
      'Facturación anual con 2 meses gratis',
      'Webhooks dedicados con reintentos',
      'Gerente de cuenta exclusivo',
      'SLA garantizado del 99.9%',
    ],
    is_active: true,
  },
];

export default function PricingPlans({ plans = DEFAULT_PLANS, onSubscriptionCreated }: PricingPlansProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string | number | null>(null);

  return (
    <div className="py-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-paypal-blue/20 border border-paypal-blue/40 text-paypal-gold text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Planes Integrados con PayPal REST API</span>
        </div>
        <h2 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
          Elige el Plan Perfecto para tu Negocio
        </h2>
        <p className="mt-4 text-base text-gray-400">
          Suscripciones recurrentes automatizadas. Cancela en cualquier momento sin cargos ocultos.
        </p>
      </div>

      {/* Grid de Planes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
        {plans.map((plan) => {
          const isPopular = plan.slug === 'pro';
          const isSelected = selectedPlanId === plan.id;

          return (
            <div
              key={plan.id}
              className={`relative rounded-2xl glass-card p-8 flex flex-col justify-between transition-all duration-300 ${
                isPopular
                  ? 'border-2 border-paypal-gold glow-gold scale-105 z-10 bg-dark-800/90'
                  : 'hover:border-gray-700 hover:scale-[1.02]'
              }`}
            >
              {isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-paypal-gold to-amber-500 text-dark-900 text-xs font-extrabold px-4 py-1 rounded-full uppercase tracking-wider shadow-lg flex items-center">
                  <Zap className="w-3.5 h-3.5 mr-1 fill-dark-900" />
                  Más Recomendado
                </div>
              )}

              <div>
                <h3 className="text-2xl font-bold text-white">{plan.name}</h3>
                <p className="text-xs text-gray-400 mt-2 min-h-[36px]">{plan.description}</p>

                <div className="mt-6 flex items-baseline">
                  <span className="text-4xl font-extrabold text-white">${plan.price.toFixed(2)}</span>
                  <span className="ml-2 text-sm text-gray-400 font-medium">
                    / {plan.interval === 'MONTH' ? 'mes' : 'año'}
                  </span>
                </div>

                <div className="my-6 border-t border-gray-800" />

                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start text-sm text-gray-300">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                {isSelected ? (
                  <PayPalButtonWrapper
                    planId={plan.paypal_plan_id}
                    planName={plan.name}
                    planPrice={plan.price}
                    currency={plan.currency}
                    onSuccess={(subId) => {
                      if (onSubscriptionCreated) onSubscriptionCreated(subId);
                    }}
                  />
                ) : (
                  <button
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm transition-all shadow-lg ${
                      isPopular
                        ? 'bg-gradient-to-r from-paypal-gold to-amber-500 hover:from-amber-400 hover:to-amber-600 text-dark-900 shadow-paypal-gold/20'
                        : 'bg-paypal-blue hover:bg-paypal-lightBlue text-white shadow-paypal-blue/20'
                    }`}
                  >
                    Suscribirse con PayPal
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
