import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkOrigin, requireUser } from '@/lib/security';
import { priceCart } from '@/lib/pricing';
import { appendHistory } from '@/lib/order-status';

type Shipping = { address?: unknown; city?: unknown; state?: unknown; zipCode?: unknown; phone?: unknown };

function clean(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

/** Create an order with server-side pricing. Razorpay orders start PAYMENT_PENDING;
 * COD is allowed for LOCAL delivery only and starts ORDER_PLACED / COD_PENDING. */
export async function POST(req: Request) {
  const originError = checkOrigin(req);
  if (originError) return originError;
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  try {
    const body = (await req.json().catch(() => null)) as {
      items?: unknown; shippingAddress?: Shipping; deliveryMethod?: unknown; paymentMethod?: unknown;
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
    const paymentMethod = body.paymentMethod === 'COD' ? 'COD' : 'RAZORPAY';
    if (paymentMethod === 'COD' && deliveryMethod !== 'LOCAL') {
      return NextResponse.json({ error: 'Cash on delivery is available for local delivery only. Please pay online for courier delivery.' }, { status: 400 });
    }
    const isCod = paymentMethod === 'COD';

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
        status: isCod ? 'ORDER_PLACED' : 'PAYMENT_PENDING',
        paymentStatus: isCod ? 'COD_PENDING' : 'PENDING',
        paymentMethod,
        amountDue: isCod ? priced.total : 0,
        deliveryMethod,
        address, city, state, zipCode, phone,
        statusHistory: appendHistory([], isCod ? 'ORDER_PLACED' : 'PAYMENT_PENDING', isCod ? `Cash on delivery: ₹${priced.total} to pay on delivery.` : undefined),
        items: { create: priced.items.map((i) => ({ productId: i.productId, quantity: i.quantity, price: i.price, size: i.size })) },
      },
    });
    return NextResponse.json({ orderId: order.id, total: order.total, paymentMethod: order.paymentMethod, status: order.status, amountDue: order.amountDue }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Checkout failed. Please try again.' }, { status: 500 });
  }
}
