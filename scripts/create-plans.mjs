#!/usr/bin/env node
/**
 * scripts/create-plans.mjs
 * 
 * Script para crear automáticamente Productos y Planes en PayPal REST API (Sandbox o Live)
 * e imprimir los Plan IDs para colocarlos en tu .env.local / Vercel.
 * 
 * Uso: node scripts/create-plans.mjs
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ENV_PATH = join(__dirname, '..', '.env.local');

function loadEnv() {
  try {
    const content = readFileSync(ENV_PATH, 'utf-8');
    const env = {};
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
      env[key] = value;
    }
    return env;
  } catch {
    return {};
  }
}

async function getAccessToken(baseUrl, clientId, secret) {
  const auth = Buffer.from(`${clientId}:${secret}`).toString('base64');
  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  const data = await res.json();
  if (!data.access_token) {
    throw new Error('Falló la autenticación con PayPal: ' + JSON.stringify(data));
  }
  return data.access_token;
}

async function createProduct(baseUrl, token, name, description) {
  const res = await fetch(`${baseUrl}/v1/catalogs/products`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      description,
      type: 'SERVICE',
      category: 'SOFTWARE',
    }),
  });
  const data = await res.json();
  if (!data.id) throw new Error('Error creando producto: ' + JSON.stringify(data));
  return data.id;
}

async function createBillingPlan(baseUrl, token, productId, name, price, interval = 'MONTH') {
  const res = await fetch(`${baseUrl}/v1/billing/plans`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      product_id: productId,
      name,
      status: 'ACTIVE',
      billing_cycles: [
        {
          frequency: {
            interval_unit: interval,
            interval_count: 1,
          },
          tenure_type: 'REGULAR',
          sequence: 1,
          total_cycles: 0, // Infinito hasta cancelar
          pricing_scheme: {
            fixed_price: {
              value: Number(price).toFixed(2),
              currency_code: 'USD',
            },
          },
        },
      ],
      payment_preferences: {
        auto_bill_outstanding: true,
        payment_failure_threshold: 3,
      },
    }),
  });
  const data = await res.json();
  if (!data.id) throw new Error('Error creando plan: ' + JSON.stringify(data));
  return data.id;
}

async function main() {
  console.log('\n💳 Creador de Planes PayPal API...\n');
  const env = loadEnv();

  const mode = env.PAYPAL_MODE || 'sandbox';
  const baseUrl = mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
  const clientId = env.PAYPAL_CLIENT_ID || env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const secret = env.PAYPAL_SECRET;

  if (!clientId || !secret || clientId.includes('tu_')) {
    console.error('❌ Requieres configurar PAYPAL_CLIENT_ID y PAYPAL_SECRET reales en tu .env.local');
    process.exit(1);
  }

  console.log(`🔌 Conectando a PayPal (${mode.toUpperCase()})...`);
  const token = await getAccessToken(baseUrl, clientId, secret);

  console.log('📦 Creando producto "SaaS Subscriptions"...');
  const productId = await createProduct(baseUrl, token, 'SaaS Subscriptions', 'Servicio de Suscripción Recurrente');

  console.log('📝 Creando Plan Básico ($12.00/mes)...');
  const planBasicId = await createBillingPlan(baseUrl, token, productId, 'Plan Básico', 12.00, 'MONTH');

  console.log('📝 Creando Plan Pro ($29.00/mes)...');
  const planProId = await createBillingPlan(baseUrl, token, productId, 'Plan Pro', 29.00, 'MONTH');

  console.log('📝 Creando Plan Empresarial ($240.00/año)...');
  const planEntId = await createBillingPlan(baseUrl, token, productId, 'Plan Empresarial Anual', 240.00, 'YEAR');

  console.log('\n🎉 Planes creados exitosamente en PayPal!\n');
  console.log('Copia estos valores en tu .env.local / Vercel:\n');
  console.log(`PAYPAL_PLAN_ID_BASIC=${planBasicId}`);
  console.log(`PAYPAL_PLAN_ID_PRO=${planProId}`);
  console.log(`PAYPAL_PLAN_ID_ENT=${planEntId}\n`);
}

main().catch(err => {
  console.error('❌ Error:', err.message);
});
