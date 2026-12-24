import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { prisma } from '@/lib/prisma';
import { checkOrigin, requireUser } from '@/lib/security';

export async function POST(req: Request) {
  const originError = checkOrigin(req);
  if (originError) return originError;
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  try {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: 'Online payment is not configured yet. Please contact us on WhatsApp to complete your order.' }, { status: 503 });
    }
    const body = (await req.json().catch(() => null)) as { orderId?: unknown } | null;
    const orderId = typeof body?.orderId === 'string' ? body.orderId : '';
    const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id } });
    if (!order || order.status !== 'PAYMENT_PENDING' || order.paymentMethod !== 'RAZORPAY') {
      return NextResponse.json({ error: 'Order not found or already processed.' }, { status: 400 });
    }
    const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(order.total * 100),
      currency: 'INR',
      receipt: order.id,
      notes: { orderId: order.id },
    });
    await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: rzpOrder.id } });
    return NextResponse.json({ id: rzpOrder.id, currency: rzpOrder.currency, amount: rzpOrder.amount, orderId: order.id });
  } catch {
    return NextResponse.json({ error: 'Failed to create payment order.' }, { status: 500 });
  }
}
