import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Sembrando datos iniciales en la base de datos...\n');

  // ─── 1. Crear Plan Básico ───────────────────────────────────────────────
  const planBasic = await prisma.plan.upsert({
    where: { slug: 'basic' },
    update: {},
    create: {
      name: 'Plan Básico',
      slug: 'basic',
      description: 'Ideal para profesionales e independientes.',
      paypalPlanId: process.env.PAYPAL_PLAN_ID_BASIC || 'P-BASIC-SANDBOX-REPLACE-ME',
      price: 12.00,
      currency: 'USD',
      interval: 'MONTH',
      features: JSON.stringify([
        'Acceso a todas las funciones básicas',
        'Hasta 5 proyectos simultáneos',
        'Soporte estándar por email',
        'Renovación automática mensual',
      ]),
      isActive: true,
    },
  });
  console.log('✅ Plan Básico creado:', planBasic.id);

  // ─── 2. Crear Plan Pro ─────────────────────────────────────────────────
  const planPro = await prisma.plan.upsert({
    where: { slug: 'pro' },
    update: {},
    create: {
      name: 'Plan Pro',
      slug: 'pro',
      description: 'El plan más popular para startups y equipos.',
      paypalPlanId: process.env.PAYPAL_PLAN_ID_PRO || 'P-PRO-SANDBOX-REPLACE-ME',
      price: 29.00,
      currency: 'USD',
      interval: 'MONTH',
      features: JSON.stringify([
        'Todo lo del Plan Básico',
        'Proyectos ilimitados',
        'Integración con Webhooks en tiempo real',
        'Soporte prioritario 24/7',
        'Renovaciones automáticas con notificaciones',
      ]),
      isActive: true,
    },
  });
  console.log('✅ Plan Pro creado:', planPro.id);

  // ─── 3. Crear Plan Empresarial Anual ───────────────────────────────────
  const planEnterprise = await prisma.plan.upsert({
    where: { slug: 'enterprise-yearly' },
    update: {},
    create: {
      name: 'Plan Empresarial (Anual)',
      slug: 'enterprise-yearly',
      description: 'Para organizaciones con máximo rendimiento y 2 meses gratis.',
      paypalPlanId: process.env.PAYPAL_PLAN_ID_ENT || 'P-ENT-SANDBOX-REPLACE-ME',
      price: 240.00,
      currency: 'USD',
      interval: 'YEAR',
      features: JSON.stringify([
        'Todas las funciones del Plan Pro',
        'Facturación anual con descuento equivalente a 2 meses gratis',
        'Gerente de cuenta dedicado',
        'SLA garantizado del 99.9%',
        'Capacitación y onboarding personalizado',
      ]),
      isActive: true,
    },
  });
  console.log('✅ Plan Empresarial (Anual) creado:', planEnterprise.id);

  // ─── 4. Crear Usuario de Prueba ────────────────────────────────────────
  const testUser = await prisma.user.upsert({
    where: { email: 'sandbox-buyer@paypal.com' },
    update: {},
    create: {
      id: 'user_sandbox_test_001',
      email: 'sandbox-buyer@paypal.com',
      name: 'Usuario de Prueba PayPal Sandbox',
    },
  });
  console.log('✅ Usuario de prueba creado:', testUser.id);

  // ─── 5. Crear Suscripción de Prueba ─────────────────────────────────
  const testSubscription = await prisma.subscription.upsert({
    where: { paypalSubscriptionId: 'I-BW523182GA2' },
    update: {},
    create: {
      userId: testUser.id,
      planId: planPro.id,
      paypalSubscriptionId: 'I-BW523182GA2',
      status: 'ACTIVE',
      subscriberEmail: 'sandbox-buyer@paypal.com',
      subscriberName: 'Usuario de Prueba PayPal Sandbox',
      nextBillingTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 días
      rawPaypalData: JSON.stringify({
        id: 'I-BW523182GA2',
        status: 'ACTIVE',
        plan_id: 'P-PRO-SANDBOX-REPLACE-ME',
      }),
    },
  });
  console.log('✅ Suscripción de prueba creada:', testSubscription.id);

  // ─── 6. Registrar Log de Pago Inicial ─────────────────────────────────
  await prisma.paymentLog.create({
    data: {
      subscriptionId: testSubscription.id,
      paypalSaleId: 'SALE-8823194-SEED',
      amount: 29.00,
      currency: 'USD',
      status: 'COMPLETED',
      eventType: 'PAYMENT.SALE.COMPLETED',
      paidAt: new Date(),
      payload: JSON.stringify({
        id: 'SALE-8823194-SEED',
        state: 'completed',
        amount: { total: '29.00', currency: 'USD' },
      }),
    },
  });
  console.log('✅ Log de pago inicial registrado.\n');

  console.log('🎉 Seed completado exitosamente.');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
