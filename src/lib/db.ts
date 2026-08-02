import { PrismaClient } from '@prisma/client';

// Evitar múltiples instancias de PrismaClient en desarrollo con hot-reload de Next.js
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;

export type {
  Plan,
  Subscription,
  PaymentLog,
  WebhookEvent,
  User,
} from '@prisma/client';

