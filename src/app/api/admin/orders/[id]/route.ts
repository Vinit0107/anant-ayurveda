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
    if (body.deliveryMethod === 'LOCAL' || body.deliveryMethod === 'COURIER') {
      if (order.paymentMethod === 'COD' && body.deliveryMethod === 'COURIER') {
        return NextResponse.json({ error: 'COD orders are local-delivery only and cannot be switched to courier.' }, { status: 400 });
      }
      data.deliveryMethod = body.deliveryMethod;
    }
    const markCashCollected = body.markCashCollected === true;
    const isCodPending = order.paymentMethod === 'COD' && order.paymentStatus === 'COD_PENDING';
    if (markCashCollected && !isCodPending) {
      return NextResponse.json({ error: 'Cash collection applies only to unpaid COD orders.' }, { status: 400 });
    }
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
      if (next === 'DELIVERED') {
        // A COD order must not end up delivered-but-silently-unpaid: cash
        // collection must be confirmed in the same save (or already done).
        if (isCodPending && !markCashCollected) {
          return NextResponse.json({ error: 'This COD order still has cash to collect. Tick "Cash collected" to mark it delivered, or use Returned if payment was refused.' }, { status: 400 });
        }
        data.deliveredAt = new Date();
      }
      if (next === 'REFUNDED') { data.paymentStatus = 'REFUNDED'; data.amountDue = 0; }
      if ((next === 'CANCELLED' || next === 'RETURNED') && isCodPending) {
        data.paymentStatus = 'COD_VOID'; data.amountDue = 0;
      }
      if (next === 'ORDER_PLACED' && order.paymentStatus === 'PENDING') data.paymentStatus = 'PAID';
      statusChange = `${normalizeStatus(order.status)} -> ${next}`;
    }

    let cashCollected = false;
    if (markCashCollected) {
      const resultingStatus = typeof data.status === 'string' ? data.status : normalizeStatus(order.status);
      if (resultingStatus !== 'DELIVERED') {
        return NextResponse.json({ error: 'Cash can be marked collected only when the order is delivered.' }, { status: 400 });
      }
      data.paymentStatus = 'PAID';
      data.amountDue = 0;
      data.cashCollectedAt = new Date();
      cashCollected = true;
    }

    const updated = await prisma.order.update({ where: { id }, data });
    await audit(admin.id, cashCollected ? 'COD_CASH_COLLECTED' : statusChange ? 'ORDER_STATUS_CHANGE' : 'ORDER_TRACKING_UPDATE', id, cashCollected ? `Cash collected ₹${order.total}${statusChange ? `; ${statusChange}` : ''}` : statusChange);
    return NextResponse.json({ ...updated, status: normalizeStatus(updated.status) });
  } catch {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
