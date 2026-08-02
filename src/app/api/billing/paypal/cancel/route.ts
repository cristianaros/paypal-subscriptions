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
 * POST /api/billing/paypal/cancel
 * Cancela la suscripción en PayPal y actualiza el estado en Prisma / BD
 */
export async function POST(req: Request) {
  try {
    const { subscriptionId, reason = 'Solicitado por el usuario' } = await req.json();

    if (!subscriptionId) {
      return NextResponse.json({ error: 'subscriptionId es requerido' }, { status: 400 });
    }

    // 1. Cancelar en PayPal REST API v1
    const token = await getPayPalToken();
    const paypalRes = await fetch(
      `${PAYPAL_BASE}/v1/billing/subscriptions/${subscriptionId}/cancel`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      }
    );

    // PayPal responde 204 No Content cuando la cancelación es exitosa
    if (!paypalRes.ok && paypalRes.status !== 204) {
      const errorText = await paypalRes.text();
      throw new Error(`PayPal API Error al cancelar: ${errorText}`);
    }

    // 2. Actualizar el estado en la BD con Prisma
    const updated = await prisma.subscription.update({
      where: { paypalSubscriptionId: subscriptionId },
      data: {
        status: 'CANCELLED',
        canceledAt: new Date(),
        cancellationReason: reason,
      },
    });

    return NextResponse.json({
      success: true,
      subscriptionId,
      status: 'CANCELLED',
      canceledAt: updated.canceledAt,
      message: 'Suscripción cancelada correctamente en PayPal y actualizada en la BD.',
    });
  } catch (error: any) {
    console.error('Error en /api/billing/paypal/cancel:', error);
    return NextResponse.json(
      { error: error.message || 'Error al cancelar la suscripción' },
      { status: 500 }
    );
  }
}
