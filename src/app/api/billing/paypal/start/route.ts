import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

const PAYPAL_BASE =
  process.env.PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';

async function getPayPalToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID || process.env.PAYPAL_SANDBOX_CLIENT_ID || '';
  const secret = process.env.PAYPAL_SECRET || process.env.PAYPAL_SANDBOX_CLIENT_SECRET || '';
  const auth = Buffer.from(`${clientId}:${secret}`).toString('base64');

  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
    cache: 'no-store',
  });

  const data = await res.json();
  return data.access_token;
}

/**
 * POST /api/billing/paypal/start
 * Inicia una suscripción en PayPal y la guarda como APPROVAL_PENDING en Prisma
 */
export async function POST(req: Request) {
  try {
    const { planSlug, userId = 'user_sandbox_test_001', email } = await req.json();

    if (!planSlug) {
      return NextResponse.json({ error: 'planSlug es requerido' }, { status: 400 });
    }

    // 1. Buscar el plan en la BD (Prisma)
    const plan = await prisma.plan.findUnique({ where: { slug: planSlug } });

    if (!plan) {
      return NextResponse.json({ error: `Plan '${planSlug}' no encontrado en la BD` }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'http://localhost:3000';

    // 2. Crear la Suscripción en PayPal REST API v1
    const token = await getPayPalToken();
    const paypalRes = await fetch(`${PAYPAL_BASE}/v1/billing/subscriptions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        plan_id: plan.paypalPlanId,
        subscriber: email ? { email_address: email } : undefined,
        application_context: {
          brand_name: 'Mi Plataforma SaaS',
          locale: 'es-ES',
          shipping_preference: 'NO_SHIPPING',
          user_action: 'SUBSCRIBE_NOW',
          return_url: `${appUrl}/api/billing/paypal/capture`,
          cancel_url: `${appUrl}/pricing?status=cancelled`,
        },
      }),
    });

    const paypalData = await paypalRes.json();

    if (!paypalRes.ok || !paypalData.id) {
      throw new Error(`PayPal API Error: ${JSON.stringify(paypalData)}`);
    }

    // 3. Guardar la suscripción como APPROVAL_PENDING en la BD (Prisma)
    await prisma.subscription.upsert({
      where: { paypalSubscriptionId: paypalData.id },
      update: { status: 'APPROVAL_PENDING' },
      create: {
        userId,
        planId: plan.id,
        paypalSubscriptionId: paypalData.id,
        status: 'APPROVAL_PENDING',
        subscriberEmail: email,
        rawPaypalData: paypalData,
      },
    });

    // 4. Extraer el approval_url de PayPal
    const approvalUrl = paypalData.links?.find(
      (l: { rel: string; href: string }) => l.rel === 'approve'
    )?.href;

    return NextResponse.json({
      success: true,
      subscription_id: paypalData.id,
      approval_url: approvalUrl,
      status: 'APPROVAL_PENDING',
    });
  } catch (error: any) {
    console.error('Error en /api/billing/paypal/start:', error);
    return NextResponse.json(
      { error: error.message || 'Error iniciando la suscripción' },
      { status: 500 }
    );
  }
}
