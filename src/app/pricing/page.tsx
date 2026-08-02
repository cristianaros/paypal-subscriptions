'use client';

import React from 'react';
import PricingPlans from '@/components/PricingPlans';
import { useRouter } from 'next/navigation';

export default function PricingPage() {
  const router = useRouter();

  const handleSubscriptionCreated = (subId: string) => {
    console.log('Suscripción creada en PayPal con ID:', subId);
    setTimeout(() => {
      router.push('/?status=success');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <PricingPlans onSubscriptionCreated={handleSubscriptionCreated} />
    </div>
  );
}
