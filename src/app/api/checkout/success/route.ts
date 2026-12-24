import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { checkOrigin, requireUser } from '@/lib/security';
import { appendHistory } from '@/lib/order-status';

export async function POST(req: Request) {
  const originError = checkOrigin(req);
  if (originError) return originError;
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  try {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) return NextResponse.json({ error: 'Payment verification unavailable.' }, { status: 503 });
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const paymentId = typeof body?.razorpay_payment_id === 'string' ? body.razorpay_payment_id : '';
    const rzpOrderId = typeof body?.razorpay_order_id === 'string' ? body.razorpay_order_id : '';
    const signature = typeof body?.razorpay_signature === 'string' ? body.razorpay_signature : '';
    if (!paymentId || !rzpOrderId || !signature) {
      return NextResponse.json({ error: 'Invalid payment response.' }, { status: 400 });
    }
    const expected = crypto.createHmac('sha256', secret).update(`${rzpOrderId}|${paymentId}`).digest('hex');
    const ok = expected.length === signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
    if (!ok) return NextResponse.json({ error: 'Invalid payment signature.' }, { status: 400 });

    const order = await prisma.order.findFirst({ where: { razorpayOrderId: rzpOrderId, userId: user.id } });
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (order.status !== 'PAYMENT_PENDING') {
      return NextResponse.json({ success: true, orderId: order.id, alreadyProcessed: true });
    }
    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'ORDER_PLACED',
        paymentStatus: 'PAID',
        razorpayPaymentId: paymentId,
        statusHistory: appendHistory(order.statusHistory, 'ORDER_PLACED'),
      },
    });
    return NextResponse.json({ success: true, orderId: updated.id });
  } catch {
    return NextResponse.json({ error: 'Failed to save order. Please contact support with your payment ID.' }, { status: 500 });
  }
}
