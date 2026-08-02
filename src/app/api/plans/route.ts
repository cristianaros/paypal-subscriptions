import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

// Forzar renderizado dinámico: evita que Next.js intente pre-renderizar esta
// ruta en build-time cuando la BD SQLite no está disponible en el contexto de compilación.
export const dynamic = 'force-dynamic';

/**
 * GET /api/plans
 * Retorna todos los planes activos desde la BD (Prisma + PostgreSQL/SQLite)
 */
export async function GET() {
  try {
    const plans = await prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });

    // Si no hay planes en la BD aún, retornar datos mock mientras se ejecuta el seed
    if (plans.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
        note: 'No hay planes en la BD. Ejecuta: npx prisma db seed',
      });
    }

    return NextResponse.json({
      success: true,
      data: plans.map((plan) => ({
        id: plan.id,
        name: plan.name,
        slug: plan.slug,
        description: plan.description,
        paypal_plan_id: plan.paypalPlanId,
        price: Number(plan.price),
        currency: plan.currency,
        interval: plan.interval,
        features: plan.features,
        is_active: plan.isActive,
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error al obtener planes de la BD' },
      { status: 500 }
    );
  }
}
