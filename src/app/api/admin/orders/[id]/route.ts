import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { audit, checkOrigin, requireAdmin } from '@/lib/security';
import { appendHistory, canTransition, normalizeStatus, ORDER_STATUSES, type OrderStatus } from '@/lib/order-status';

function clean(v: unknown, max: number): string | undefined {
  return typeof v === 'string' ? v.trim().slice(0, max) : undefined;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const originError = checkOrigin(req);
  if (originError) return originError;
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  try {
    const { id } = await params;
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    const data: Record<string, unknown> = {};
    const courier = clean(body.courier, 60);
    const trackingNumber = clean(body.trackingNumber, 80);
    const trackingUrl = clean(body.trackingUrl, 300);
    const deliveryNote = clean(body.deliveryNote, 300);
    if (courier !== undefined) data.courier = courier || null;
    if (trackingNumber !== undefined) data.trackingNumber = trackingNumber || null;
    if (trackingUrl !== undefined) {
      if (trackingUrl && !/^https:\/\//.test(trackingUrl)) {
        return NextResponse.json({ error: 'Tracking URL must start with https://' }, { status: 400 });
      }
      data.trackingUrl = trackingUrl || null;
    }
    if (deliveryNote !== undefined) data.deliveryNote = deliveryNote || null;
    if (body.deliveryMethod === 'LOCAL' || body.deliveryMethod === 'COURIER') data.deliveryMethod = body.deliveryMethod;
    if (typeof body.estimatedDelivery === 'string' && body.estimatedDelivery) {
      const d = new Date(body.estimatedDelivery);
      if (!Number.isNaN(d.getTime())) data.estimatedDelivery = d;
    }

    let statusChange: string | undefined;
    if (typeof body.status === 'string' && body.status !== normalizeStatus(order.status)) {
      if (!(ORDER_STATUSES as readonly string[]).includes(body.status) || !canTransition(order.status, body.status)) {
        return NextResponse.json({ error: `Cannot move order from ${normalizeStatus(order.status)} to ${body.status}.` }, { status: 400 });
      }
      const next = body.status as OrderStatus;
      data.status = next;
      data.statusHistory = appendHistory(order.statusHistory, next, deliveryNote || undefined);
      if (next === 'DELIVERED') data.deliveredAt = new Date();
      if (next === 'REFUNDED') data.paymentStatus = 'REFUNDED';
      if (next === 'ORDER_PLACED' && order.paymentStatus === 'PENDING') data.paymentStatus = 'PAID';
      statusChange = `${normalizeStatus(order.status)} -> ${next}`;
    }

    const updated = await prisma.order.update({ where: { id }, data });
    await audit(admin.id, statusChange ? 'ORDER_STATUS_CHANGE' : 'ORDER_TRACKING_UPDATE', id, statusChange);
    return NextResponse.json({ ...updated, status: normalizeStatus(updated.status) });
  } catch {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
