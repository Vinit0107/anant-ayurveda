import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkOrigin, requireUser } from '@/lib/security';
import { appendHistory } from '@/lib/order-status';

export async function POST(req: Request) {
  const originError = checkOrigin(req);
  if (originError) return originError;
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  try {
    const body = (await req.json().catch(() => null)) as { orderId?: unknown } | null;
    const orderId = typeof body?.orderId === 'string' ? body.orderId : '';
    const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id } });
    if (order && order.status === 'PAYMENT_PENDING') {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: 'PAYMENT_FAILED', paymentStatus: 'FAILED', statusHistory: appendHistory(order.statusHistory, 'PAYMENT_FAILED') },
      });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}
