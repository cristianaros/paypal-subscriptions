-- Migración inicial: Sistema de Suscripciones PayPal
-- Generado para PostgreSQL (Vercel Postgres / Supabase / Railway)

-- Tabla: users
CREATE TABLE IF NOT EXISTS "users" (
    "id"         TEXT NOT NULL,
    "email"      TEXT NOT NULL,
    "name"       TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

-- Tabla: plans
CREATE TABLE IF NOT EXISTS "plans" (
    "id"                TEXT NOT NULL,
    "name"              TEXT NOT NULL,
    "slug"              TEXT NOT NULL,
    "description"       TEXT,
    "paypal_product_id" TEXT,
    "paypal_plan_id"    TEXT NOT NULL,
    "price"             DOUBLE PRECISION NOT NULL,
    "currency"          TEXT NOT NULL DEFAULT 'USD',
    "interval"          TEXT NOT NULL DEFAULT 'MONTH',
    "features"          TEXT,
    "is_active"         BOOLEAN NOT NULL DEFAULT true,
    "created_at"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"        TIMESTAMP(3) NOT NULL,
    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "plans_slug_key"          ON "plans"("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "plans_paypal_plan_id_key" ON "plans"("paypal_plan_id");

-- Tabla: subscriptions
CREATE TABLE IF NOT EXISTS "subscriptions" (
    "id"                      TEXT NOT NULL,
    "user_id"                 TEXT NOT NULL,
    "plan_id"                 TEXT,
    "paypal_subscription_id"  TEXT NOT NULL,
    "status"                  TEXT NOT NULL DEFAULT 'APPROVAL_PENDING',
    "subscriber_email"        TEXT,
    "subscriber_name"         TEXT,
    "current_period_start"    TIMESTAMP(3),
    "current_period_end"      TIMESTAMP(3),
    "next_billing_time"       TIMESTAMP(3),
    "canceled_at"             TIMESTAMP(3),
    "cancellation_reason"     TEXT,
    "raw_paypal_data"         TEXT,
    "created_at"              TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"              TIMESTAMP(3) NOT NULL,
    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_paypal_subscription_id_key" ON "subscriptions"("paypal_subscription_id");
CREATE INDEX IF NOT EXISTS "subscriptions_user_id_idx"                ON "subscriptions"("user_id");
CREATE INDEX IF NOT EXISTS "subscriptions_paypal_subscription_id_idx" ON "subscriptions"("paypal_subscription_id");
CREATE INDEX IF NOT EXISTS "subscriptions_status_idx"                 ON "subscriptions"("status");

ALTER TABLE "subscriptions"
    ADD CONSTRAINT "subscriptions_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "subscriptions"
    ADD CONSTRAINT "subscriptions_plan_id_fkey"
    FOREIGN KEY ("plan_id") REFERENCES "plans"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

-- Tabla: payment_logs
CREATE TABLE IF NOT EXISTS "payment_logs" (
    "id"              TEXT NOT NULL,
    "subscription_id" TEXT,
    "paypal_sale_id"  TEXT,
    "amount"          DOUBLE PRECISION NOT NULL,
    "currency"        TEXT NOT NULL DEFAULT 'USD',
    "status"          TEXT NOT NULL DEFAULT 'COMPLETED',
    "event_type"      TEXT,
    "payload"         TEXT,
    "paid_at"         TIMESTAMP(3),
    "created_at"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "payment_logs_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "payment_logs_subscription_id_idx" ON "payment_logs"("subscription_id");
CREATE INDEX IF NOT EXISTS "payment_logs_paypal_sale_id_idx"  ON "payment_logs"("paypal_sale_id");

ALTER TABLE "payment_logs"
    ADD CONSTRAINT "payment_logs_subscription_id_fkey"
    FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- Tabla: webhook_events
CREATE TABLE IF NOT EXISTS "webhook_events" (
    "id"              TEXT NOT NULL,
    "paypal_event_id" TEXT,
    "event_type"      TEXT NOT NULL,
    "resource_type"   TEXT,
    "summary"         TEXT,
    "payload"         TEXT NOT NULL,
    "verified"        BOOLEAN NOT NULL DEFAULT false,
    "processed_at"    TIMESTAMP(3),
    "created_at"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "webhook_events_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "webhook_events_paypal_event_id_key" ON "webhook_events"("paypal_event_id");
CREATE INDEX IF NOT EXISTS "webhook_events_event_type_idx"      ON "webhook_events"("event_type");
CREATE INDEX IF NOT EXISTS "webhook_events_paypal_event_id_idx" ON "webhook_events"("paypal_event_id");
