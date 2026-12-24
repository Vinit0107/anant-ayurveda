import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkOrigin, requireUser } from '@/lib/security';
import { priceCart } from '@/lib/pricing';
import { appendHistory } from '@/lib/order-status';

type Shipping = { address?: unknown; city?: unknown; state?: unknown; zipCode?: unknown; phone?: unknown };

function clean(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

/** Create a PAYMENT_PENDING order with server-side pricing. Payment is taken next via Razorpay. */
export async function POST(req: Request) {
  const originError = checkOrigin(req);
  if (originError) return originError;
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  try {
    const body = (await req.json().catch(() => null)) as {
      items?: unknown; shippingAddress?: Shipping; deliveryMethod?: unknown;
    } | null;
    if (!body) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    const priced = priceCart(body.items);
    if ('error' in priced) return NextResponse.json({ error: priced.error }, { status: 400 });

    const s = body.shippingAddress ?? {};
    const address = clean(s.address, 300), city = clean(s.city, 80), state = clean(s.state, 80);
    const zipCode = clean(s.zipCode, 12), phone = clean(s.phone, 20);
    if (!address || !city || !state || !/^[0-9]{6}$/.test(zipCode) || phone.replace(/\D/g, '').length < 10) {
      return NextResponse.json({ error: 'Enter a complete delivery address, 6-digit PIN code and phone number.' }, { status: 400 });
    }
    const deliveryMethod = body.deliveryMethod === 'LOCAL' ? 'LOCAL' : 'COURIER';

    // Ensure catalog products exist for the OrderItem relation.
    for (const item of priced.items) {
      await prisma.product.upsert({
        where: { id: item.productId },
        update: {},
        create: { id: item.productId, name: item.name, description: item.name, price: item.price, image: '', badge: '', badgeColor: '' },
      });
    }
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        total: priced.total,
        status: 'PAYMENT_PENDING',
        paymentStatus: 'PENDING',
        paymentMethod: 'RAZORPAY',
        deliveryMethod,
        address, city, state, zipCode, phone,
        statusHistory: appendHistory([], 'PAYMENT_PENDING'),
        items: { create: priced.items.map((i) => ({ productId: i.productId, quantity: i.quantity, price: i.price, size: i.size })) },
      },
    });
    return NextResponse.json({ orderId: order.id, total: order.total }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Checkout failed. Please try again.' }, { status: 500 });
  }
}
