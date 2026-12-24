import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/security';
import { normalizeStatus } from '@/lib/order-status';

export async function GET() {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  try {
    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      select: {
        id: true, status: true, paymentStatus: true, paymentMethod: true, amountDue: true, cashCollectedAt: true, deliveryMethod: true, total: true,
        courier: true, trackingNumber: true, trackingUrl: true, deliveryNote: true,
        estimatedDelivery: true, deliveredAt: true, statusHistory: true,
        feedbackRating: true, feedbackComment: true, feedbackAt: true, createdAt: true,
        items: { select: { id: true, quantity: true, price: true, size: true, product: { select: { name: true, image: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return NextResponse.json(orders.map((o) => ({ ...o, status: normalizeStatus(o.status) })));
  } catch {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}
