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

async function verifyWebhookSignature(
  headers: Record<string, string>,
  rawBody: string
): Promise<boolean> {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;

  if (!webhookId) {
    console.warn('⚠️  PAYPAL_WEBHOOK_ID no definido. Omitiendo verificación estricta (útil en Sandbox).');
    return true;
  }

  const token = await getPayPalToken();
  const res = await fetch(`${PAYPAL_BASE}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      auth_algo: headers['paypal-auth-algo'] ?? '',
      cert_url: headers['paypal-cert-url'] ?? '',
      transmission_id: headers['paypal-transmission-id'] ?? '',
      transmission_sig: headers['paypal-transmission-sig'] ?? '',
      transmission_time: headers['paypal-transmission-time'] ?? '',
      webhook_id: webhookId,
      webhook_event: JSON.parse(rawBody),
    }),
  });

  const data = await res.json();
  return data.verification_status === 'SUCCESS';
}

/**
 * POST /api/billing/paypal/webhook
 * Receptor de eventos de PayPal (Renovaciones, Activaciones, Cancelaciones)
 * Actualiza la BD con Prisma según el tipo de evento
 */
export async function POST(req: Request) {
  const rawBody = await req.text();

  const paypalHeaders: Record<string, string> = {};
  const headerKeys = [
    'paypal-auth-algo',
    'paypal-cert-url',
    'paypal-transmission-id',
    'paypal-transmission-sig',
    'paypal-transmission-time',
  ];
  headerKeys.forEach((key) => {
    const val = req.headers.get(key);
    if (val) paypalHeaders[key] = val;
  });

  // ─── 1. Verificar firma criptográfica de PayPal ─────────────────────────
  const isValid = await verifyWebhookSignature(paypalHeaders, rawBody);
  if (!isValid) {
    console.warn('❌ Webhook rechazado: Firma digital inválida');
    return NextResponse.json({ error: 'Firma inválida' }, { status: 401 });
  }

  let event: any = {};
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Payload inválido' }, { status: 400 });
  }

  const eventType: string = event.event_type ?? 'UNKNOWN';
  const resource = event.resource ?? {};
  const paypalEventId: string = event.id ?? `WH-${Date.now()}`;

  console.log(`📬 Webhook PayPal recibido: [${eventType}] - ID: ${paypalEventId}`);

  // ─── 2. Registrar el evento en la tabla webhook_events (Auditoría) ──────
  try {
    await prisma.webhookEvent.upsert({
      where: { paypalEventId },
      update: {},
      create: {
        paypalEventId,
        eventType,
        resourceType: event.resource_type,
        summary: event.summary,
        payload: event,
        verified: true,
      },
    });
  } catch (e) {
    console.error('Error guardando webhook_event:', e);
  }

  // ─── 3. Procesar el evento según su tipo ────────────────────────────────
  switch (eventType) {

    // ── Suscripción Creada (APPROVAL_PENDING) ──
    case 'BILLING.SUBSCRIPTION.CREATED': {
      const subId: string = resource.id;
      if (subId) {
        await prisma.subscription.upsert({
          where: { paypalSubscriptionId: subId },
          update: { status: 'APPROVAL_PENDING' },
          create: {
            userId: 'user_sandbox_test_001',
            paypalSubscriptionId: subId,
            status: 'APPROVAL_PENDING',
            subscriberEmail: resource.subscriber?.email_address,
            rawPaypalData: resource,
          },
        });
      }
      break;
    }

    // ── Suscripción Activada (ACTIVE) ──────────
    case 'BILLING.SUBSCRIPTION.ACTIVATED': {
      const subId: string = resource.id;
      if (subId) {
        await prisma.subscription.upsert({
          where: { paypalSubscriptionId: subId },
          update: {
            status: 'ACTIVE',
            subscriberEmail: resource.subscriber?.email_address,
            nextBillingTime: resource.billing_info?.next_billing_time
              ? new Date(resource.billing_info.next_billing_time)
              : undefined,
          },
          create: {
            userId: 'user_sandbox_test_001',
            paypalSubscriptionId: subId,
            status: 'ACTIVE',
            subscriberEmail: resource.subscriber?.email_address,
            rawPaypalData: resource,
          },
        });
        console.log(`✅ Suscripción ACTIVADA: ${subId}`);
      }
      break;
    }

    // ── Renovación / Pago Completado ───────────
    // Este evento se dispara en cada cobro: primer pago Y renovaciones automáticas mensuales/anuales
    case 'PAYMENT.SALE.COMPLETED': {
      const saleId: string = resource.id;
      const paypalSubId: string = resource.billing_agreement_id;
      const amount: number = parseFloat(resource.amount?.total ?? '0');
      const currency: string = resource.amount?.currency ?? 'USD';

      if (!paypalSubId) {
        console.log('PAYMENT.SALE.COMPLETED sin billing_agreement_id. Ignorando.');
        break;
      }

      // Buscar la suscripción en la BD
      const subscription = await prisma.subscription.findUnique({
        where: { paypalSubscriptionId: paypalSubId },
      });

      // Registrar el pago en payment_logs (historial de renovaciones)
      await prisma.paymentLog.create({
        data: {
          subscriptionId: subscription?.id ?? null,
          paypalSaleId: saleId,
          amount,
          currency,
          status: 'COMPLETED',
          eventType,
          paidAt: resource.create_time ? new Date(resource.create_time) : new Date(),
          payload: event,
        },
      });

      // Actualizar estado a ACTIVE si no lo estaba
      if (subscription) {
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: { status: 'ACTIVE' },
        });
      }

      console.log(`💰 Renovación / Pago registrado: ${saleId} - $${amount} ${currency}`);
      break;
    }

    // ── Suscripción Cancelada ──────────────────
    case 'BILLING.SUBSCRIPTION.CANCELLED': {
      const subId: string = resource.id;
      if (subId) {
        await prisma.subscription.updateMany({
          where: { paypalSubscriptionId: subId },
          data: {
            status: 'CANCELLED',
            canceledAt: new Date(),
          },
        });
        console.log(`🚫 Suscripción CANCELADA: ${subId}`);
      }
      break;
    }

    // ── Suscripción Suspendida ─────────────────
    case 'BILLING.SUBSCRIPTION.SUSPENDED': {
      const subId: string = resource.id;
      if (subId) {
        await prisma.subscription.updateMany({
          where: { paypalSubscriptionId: subId },
          data: { status: 'SUSPENDED' },
        });
      }
      break;
    }

    // ── Suscripción Expirada ───────────────────
    case 'BILLING.SUBSCRIPTION.EXPIRED': {
      const subId: string = resource.id;
      if (subId) {
        await prisma.subscription.updateMany({
          where: { paypalSubscriptionId: subId },
          data: { status: 'EXPIRED' },
        });
      }
      break;
    }

    default:
      console.log(`ℹ️ Evento no manejado explícitamente: ${eventType}`);
  }

  // Marcar el webhook como procesado
  await prisma.webhookEvent.updateMany({
    where: { paypalEventId },
    data: { processedAt: new Date() },
  });

  return NextResponse.json({ received: true, event_type: eventType });
}
