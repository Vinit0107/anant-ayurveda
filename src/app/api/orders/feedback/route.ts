import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkOrigin, requireUser } from '@/lib/security';
import { normalizeStatus } from '@/lib/order-status';

export async function POST(req: Request) {
  const originError = checkOrigin(req);
  if (originError) return originError;
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  try {
    const body = (await req.json().catch(() => null)) as { orderId?: unknown; rating?: unknown; comment?: unknown } | null;
    const orderId = typeof body?.orderId === 'string' ? body.orderId : '';
    const rating = typeof body?.rating === 'number' ? body.rating : 0;
    const comment = typeof body?.comment === 'string' ? body.comment.trim().slice(0, 1000) : '';
    if (!orderId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Please choose a rating from 1 to 5.' }, { status: 400 });
    }
    const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id } });
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (normalizeStatus(order.status) !== 'DELIVERED') {
      return NextResponse.json({ error: 'Feedback is available after delivery.' }, { status: 400 });
    }
    const updated = await prisma.order.update({
      where: { id: order.id },
      data: { feedbackRating: rating, feedbackComment: comment || null, feedbackAt: new Date() },
      select: { id: true, feedbackRating: true, feedbackComment: true, feedbackAt: true },
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Failed to save feedback.' }, { status: 500 });
  }
}
