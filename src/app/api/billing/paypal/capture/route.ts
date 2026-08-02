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
 * POST /api/billing/paypal/capture
 * Consulta el estado de la suscripción en PayPal y actualiza la BD con Prisma
 */
export async function POST(req: Request) {
  try {
    const { subscription_id } = await req.json();

    if (!subscription_id) {
      return NextResponse.json({ error: 'subscription_id es requerido' }, { status: 400 });
    }

    // 1. Consultar estado actual en PayPal REST API
    const token = await getPayPalToken();
    const paypalRes = await fetch(`${PAYPAL_BASE}/v1/billing/subscriptions/${subscription_id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    const paypalData = await paypalRes.json();

    // 2. Actualizar (o crear si no existe) la suscripción en la BD con Prisma
    const updated = await prisma.subscription.upsert({
      where: { paypalSubscriptionId: subscription_id },
      update: {
        status: (paypalData.status as any) ?? 'APPROVED',
        subscriberEmail: paypalData.subscriber?.email_address,
        subscriberName: paypalData.subscriber?.name
          ? `${paypalData.subscriber.name.given_name ?? ''} ${paypalData.subscriber.name.surname ?? ''}`.trim()
          : undefined,
        nextBillingTime: paypalData.billing_info?.next_billing_time
          ? new Date(paypalData.billing_info.next_billing_time)
          : null,
        currentPeriodStart: paypalData.billing_info?.last_payment?.time
          ? new Date(paypalData.billing_info.last_payment.time)
          : null,
        rawPaypalData: paypalData,
      },
      create: {
        userId: 'user_sandbox_test_001',
        paypalSubscriptionId: subscription_id,
        status: (paypalData.status as any) ?? 'APPROVED',
        subscriberEmail: paypalData.subscriber?.email_address,
        nextBillingTime: paypalData.billing_info?.next_billing_time
          ? new Date(paypalData.billing_info.next_billing_time)
          : null,
        rawPaypalData: paypalData,
      },
      include: { plan: true },
    });

    return NextResponse.json({
      success: true,
      subscription_id,
      status: updated.status,
      message: 'Suscripción verificada y sincronizada con la BD correctamente.',
    });
  } catch (error: any) {
    console.error('Error en /api/billing/paypal/capture:', error);
    return NextResponse.json(
      { error: error.message || 'Error en captura' },
      { status: 500 }
    );
  }
}
