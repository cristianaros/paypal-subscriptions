# 💳 Sistema de Suscripciones Recurrentes con PayPal

Sistema completo de gestión de suscripciones recurrentes integrado con la **API REST v1 de PayPal**, **Next.js 14 (App Router, TypeScript)**, **Prisma ORM (SQLite / PostgreSQL)** y **Tailwind CSS**.

---

## ✨ Características Principal

- 🎯 **Selección de Planes**: Planes Básico ($12/mes), Pro ($29/mes) y Empresarial ($240/año).
- 💳 **PayPal Checkout SDK**: Integración directa con `@paypal/react-paypal-js` en modo `intent: 'subscription'` y `vault: true`.
- 📊 **Dashboard del Suscriptor**: Consulta de estado (`ACTIVE`, `PENDING`, `CANCELLED`), próxima fecha de cobro y correo de PayPal.
- 🚫 **Cancelación Directa**: Permite cancelar suscripciones llamando a PayPal REST API e inmediatamente sincronizar la BD.
- 🔔 **Manejo de Webhooks**: Receptor y verificador de notificaciones criptográficas de PayPal para renovaciones mensuales (`PAYMENT.SALE.COMPLETED`), activaciones y cancelaciones.
- 🗄️ **Base de Datos Prisma**: Esquema preparado para SQLite en desarrollo local y PostgreSQL en producción (Vercel Postgres, Neon, Supabase, Railway).
- 🛠️ **Scripts Automatizados**: Creación de planes en PayPal API, inicio de túnel Ngrok y registro de Webhooks con un solo comando.

---

## 📁 Estructura del Proyecto

```
paypal-subscriptions/
├── prisma/
│   ├── schema.prisma       # Esquema ORM (User, Plan, Subscription, PaymentLog, WebhookEvent)
│   ├── seed.ts             # Sembrado de datos de prueba para desarrollo
│   └── migrations/         # Migraciones SQL para PostgreSQL
├── scripts/
│   ├── create-plans.mjs    # Genera planes en la API de PayPal
│   ├── ngrok-webhook.mjs   # Inicia túnel Ngrok y registra Webhook en PayPal automáticamente
│   └── vercel-env.mjs      # Ayudante de preparación de variables para Vercel
├── src/
│   ├── app/                # Next.js App Router (Páginas y API Routes)
│   ├── components/         # Componentes UI (Navbar, PricingPlans, SubscriptionCard, WebhookFeed, CancelModal)
│   └── lib/                # Definiciones TypeScript (types.ts) y cliente Prisma (db.ts)
├── .env.local              # Variables de entorno locales
├── vercel.json             # Configuración de despliegue en Vercel
└── package.json            # Scripts y dependencias del proyecto
```

---

## 🚀 Inicio Rápido (Desarrollo Local)

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar Variables de Entorno (`.env.local`)
Copia tu `Client ID` de PayPal Developer en `.env.local`:
```env
PAYPAL_MODE=sandbox
NEXT_PUBLIC_PAYPAL_CLIENT_ID=tu_sandbox_client_id
PAYPAL_CLIENT_ID=tu_sandbox_client_id
PAYPAL_SECRET=tu_sandbox_secret
DATABASE_URL="file:./prisma/dev.db"
```

### 3. Preparar la Base de Datos Local
```bash
# Crear la BD SQLite y generar los tipos de Prisma
npm run db:push

# Sembrar planes y usuario de prueba
npm run db:seed
```

### 4. Iniciar el Servidor
```bash
npm run dev
# Abre http://localhost:3000
```

---

## 🛠️ Comandos Disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo Next.js en `http://localhost:3000` |
| `npm run build` | Compila la aplicación para producción |
| `npm run db:push` | Sincroniza el esquema de Prisma con la BD local (SQLite) |
| `npm run db:seed` | Carga los datos iniciales de prueba en la BD |
| `npm run db:studio` | Abre la interfaz visual de Prisma en `http://localhost:5555` |
| `npm run webhook:register` | Inicia Ngrok y registra automáticamente la URL del Webhook en PayPal |
| `npm run plans:create` | Crea los productos y planes directamente en PayPal REST API |
| `npm run vercel:env` | Ayudante para preparar variables de entorno para Vercel |

---

## ☁️ Despliegue en la Nube (Vercel)

1. Subir el repositorio a GitHub: `https://github.com/cristianaros/paypal-subscriptions`
2. Importar el proyecto en [Vercel](https://vercel.com).
3. Crear una base de datos PostgreSQL gratuita (Vercel Postgres, Neon o Supabase) y asignar `DATABASE_URL`.
4. Asignar las credenciales Live de PayPal en las variables de Vercel.
5. Hacer Deploy. Las migraciones se ejecutarán automáticamente mediante `vercel.json`.
