#!/usr/bin/env node
/**
 * scripts/ngrok-webhook.mjs
 *
 * Script que:
 * 1. Inicia un túnel Ngrok usando tu AuthToken
 * 2. Obtiene la URL pública generada
 * 3. Registra automáticamente el Webhook en PayPal REST API
 * 4. Escribe el PAYPAL_WEBHOOK_ID en tu .env.local
 *
 * Uso: npm run dev:ngrok
 */

import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ENV_PATH = join(ROOT, '.env.local');

// ─── Leer variables de entorno desde .env.local ────────────────────────────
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

// ─── Escribir/actualizar una variable en .env.local ───────────────────────
function updateEnvVar(key, value) {
  let content = readFileSync(ENV_PATH, 'utf-8');
  const regex = new RegExp(`^(${key}=).*$`, 'm');
  if (regex.test(content)) {
    content = content.replace(regex, `${key}=${value}`);
  } else {
    content += `\n${key}=${value}\n`;
  }
  writeFileSync(ENV_PATH, content, 'utf-8');
  console.log(`✅ .env.local actualizado: ${key}=${value}`);
}

// ─── Obtener Token OAuth2 de PayPal ───────────────────────────────────────
async function getPayPalToken(env) {
  const mode = env.PAYPAL_MODE || 'sandbox';
  const base = mode === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
  const clientId = env.PAYPAL_CLIENT_ID || '';
  const secret = env.PAYPAL_SECRET || '';
  const auth = Buffer.from(`${clientId}:${secret}`).toString('base64');

  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  const data = await res.json();
  if (!data.access_token) throw new Error('No se pudo obtener token de PayPal. Verifica tus credenciales en .env.local');
  return { token: data.access_token, base };
}

// ─── Registrar el Webhook en PayPal ───────────────────────────────────────
async function registerWebhook(token, base, webhookUrl) {
  const events = [
    'BILLING.SUBSCRIPTION.CREATED',
    'BILLING.SUBSCRIPTION.ACTIVATED',
    'BILLING.SUBSCRIPTION.CANCELLED',
    'BILLING.SUBSCRIPTION.SUSPENDED',
    'BILLING.SUBSCRIPTION.EXPIRED',
    'PAYMENT.SALE.COMPLETED',
  ];

  // Listar webhooks existentes para evitar duplicados
  const listRes = await fetch(`${base}/v1/notifications/webhooks`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const { webhooks = [] } = await listRes.json();
  const existing = webhooks.find((w) => w.url === webhookUrl);

  if (existing) {
    console.log(`ℹ️  Webhook ya registrado con esta URL.\n    ID: ${existing.id}`);
    return existing.id;
  }

  // Crear nuevo webhook
  const res = await fetch(`${base}/v1/notifications/webhooks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url: webhookUrl,
      event_types: events.map((name) => ({ name })),
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error registrando Webhook en PayPal: ${err}`);
  }

  const webhook = await res.json();
  return webhook.id;
}

// ─── Obtener URL pública de Ngrok desde su API local ──────────────────────
async function getNgrokPublicUrl(maxRetries = 10) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const res = await fetch('http://localhost:4040/api/tunnels');
      const data = await res.json();
      const tunnel = data.tunnels?.find((t) => t.proto === 'https');
      if (tunnel?.public_url) return tunnel.public_url;
    } catch {
      // Ngrok aún no está listo
    }
    console.log(`⏳ Esperando que Ngrok inicie... (intento ${i + 1}/${maxRetries})`);
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error('No se pudo conectar con Ngrok en localhost:4040. ¿Está corriendo?');
}

// ─── Iniciar Ngrok con el SDK oficial ────────────────────────────────────
async function startNgrok(env) {
  const authToken = env.NGROK_AUTH_TOKEN;
  const domain = env.NGROK_DOMAIN;

  if (!authToken || authToken === 'tu_ngrok_authtoken_aqui') {
    console.log('⚠️  NGROK_AUTH_TOKEN no configurado en .env.local');
    console.log('   Intentando conectar a una instancia de Ngrok ya en ejecución...\n');
    return null;
  }

  try {
    // Intentar iniciar con el SDK de Ngrok si está instalado
    const ngrok = await import('@ngrok/ngrok').catch(() => null);
    if (!ngrok) {
      console.log('ℹ️  SDK @ngrok/ngrok no instalado. Usando Ngrok CLI externo.');
      console.log('   Asegúrate de haber corrido: ngrok http 3000\n');
      return null;
    }

    console.log('🚀 Iniciando Ngrok con SDK...');
    const listener = await ngrok.default.connect({
      addr: 3000,
      authtoken: authToken,
      domain: domain && domain !== 'tu-dominio.ngrok-free.app' ? domain : undefined,
    });

    const url = listener.url();
    console.log(`✅ Ngrok activo en: ${url}\n`);
    return url;
  } catch (err) {
    console.log(`⚠️  No se pudo iniciar Ngrok por SDK: ${err.message}`);
    console.log('   Leyendo URL desde instancia externa de Ngrok...\n');
    return null;
  }
}

// ─── MAIN ──────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n🔧 PayPal Webhook Auto-Register Script\n');

  const env = loadEnv();

  // 1. Intentar iniciar Ngrok o leer su URL local
  let publicUrl = await startNgrok(env);

  if (!publicUrl) {
    publicUrl = await getNgrokPublicUrl();
  }

  const webhookUrl = `${publicUrl}/api/billing/paypal/webhook`;
  console.log(`🌐 URL pública del Webhook: ${webhookUrl}\n`);

  // 2. Obtener token de PayPal
  console.log('🔑 Obteniendo token OAuth2 de PayPal...');
  const { token, base } = await getPayPalToken(env);

  // 3. Registrar Webhook en PayPal
  console.log('📋 Registrando Webhook en PayPal API...');
  const webhookId = await registerWebhook(token, base, webhookUrl);

  // 4. Guardar PAYPAL_WEBHOOK_ID en .env.local automáticamente
  updateEnvVar('PAYPAL_WEBHOOK_ID', webhookId);

  console.log('\n✨ Todo listo! Resumen:');
  console.log(`   Webhook URL : ${webhookUrl}`);
  console.log(`   Webhook ID  : ${webhookId}`);
  console.log('\n⚠️  Reinicia el servidor Next.js para que tome el nuevo PAYPAL_WEBHOOK_ID:');
  console.log('   Ctrl+C → npm run dev\n');
}

main().catch((err) => {
  console.error('\n❌ Error:', err.message);
  process.exit(1);
});
