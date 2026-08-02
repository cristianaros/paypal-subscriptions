#!/usr/bin/env node
/**
 * scripts/vercel-env.mjs
 *
 * Script que lee tu .env.local y sube automáticamente todas las variables
 * de entorno a tu proyecto en Vercel usando la Vercel CLI.
 *
 * Requisito: tener la Vercel CLI instalada: npm i -g vercel
 *
 * Uso: npm run vercel:env
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ENV_PATH = join(__dirname, '..', '.env.local');

// Variables que NO deben subirse a Vercel (solo son para desarrollo local)
const SKIP_KEYS = new Set([
  'NGROK_AUTH_TOKEN',
  'NGROK_API_KEY',
  'NGROK_DOMAIN',
]);

// Variables que deben tener valores de PRODUCCIÓN (no sandbox) en Vercel
const PROD_OVERRIDES = {
  'PAYPAL_MODE': 'live',
  'DATABASE_URL': '⚠️  REEMPLAZAR con URL de PostgreSQL (Vercel Postgres / Railway)',
  'NEXT_PUBLIC_APP_URL': '⚠️  REEMPLAZAR con tu dominio de Vercel',
  'APP_URL': '⚠️  REEMPLAZAR con tu dominio de Vercel',
};

function loadEnv() {
  const content = readFileSync(ENV_PATH, 'utf-8');
  const env = [];
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (key && value) env.push({ key, value });
  }
  return env;
}

function main() {
  console.log('\n☁️  Vercel Environment Variables Setup\n');

  const vars = loadEnv();
  const toUpload = vars.filter(({ key }) => !SKIP_KEYS.has(key));

  console.log('📋 Variables que se subirán a Vercel:\n');

  toUpload.forEach(({ key, value }) => {
    const override = PROD_OVERRIDES[key];
    const displayValue = override ? `${value} → (${override})` : value;
    const icon = override && override.startsWith('⚠️') ? '⚠️ ' : '✅';
    console.log(`  ${icon} ${key}=${displayValue}`);
  });

  console.log('\n─────────────────────────────────────────────\n');
  console.log('📌 Para subir manualmente cada variable a Vercel:\n');

  toUpload.forEach(({ key, value }) => {
    const finalValue = PROD_OVERRIDES[key] && !PROD_OVERRIDES[key].startsWith('⚠️')
      ? PROD_OVERRIDES[key]
      : value;

    if (finalValue && !finalValue.startsWith('⚠️') && !finalValue.includes('REPLACE')) {
      console.log(`vercel env add ${key} production`);
    }
  });

  console.log('\n─────────────────────────────────────────────\n');
  console.log('💡 O cópialas directamente desde el Dashboard de Vercel:');
  console.log('   https://vercel.com/tu-proyecto/settings/environment-variables\n');
  console.log('⚠️  Recuerda actualizar manualmente en Vercel:');
  console.log('   - DATABASE_URL → URL de Vercel Postgres o Supabase');
  console.log('   - NEXT_PUBLIC_APP_URL → https://tu-app.vercel.app');
  console.log('   - PAYPAL_CLIENT_ID → Tu Live Client ID de PayPal');
  console.log('   - PAYPAL_SECRET → Tu Live Secret de PayPal');
  console.log('   - PAYPAL_WEBHOOK_ID → ID del Webhook registrado en PayPal Live\n');
}

main();
