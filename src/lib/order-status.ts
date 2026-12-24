export const ORDER_STATUSES = [
  'PAYMENT_PENDING',
  'PAYMENT_FAILED',
  'ORDER_PLACED',
  'READY_TO_SHIP',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
  'REFUNDED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const LEGACY: Record<string, OrderStatus> = {
  PAID: 'ORDER_PLACED',
  PROCESSING: 'READY_TO_SHIP',
  COMPLETED: 'ORDER_PLACED',
};

export function normalizeStatus(status: string): OrderStatus {
  if ((ORDER_STATUSES as readonly string[]).includes(status)) return status as OrderStatus;
  return LEGACY[status] ?? 'ORDER_PLACED';
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PAYMENT_PENDING: 'Payment pending',
  PAYMENT_FAILED: 'Payment failed',
  ORDER_PLACED: 'Order placed',
  READY_TO_SHIP: 'Ready to ship',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURNED: 'Returned',
  REFUNDED: 'Refunded',
};

/** Allowed admin transitions. Terminal states have no outgoing transitions. */
export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PAYMENT_PENDING: ['ORDER_PLACED', 'PAYMENT_FAILED', 'CANCELLED'],
  PAYMENT_FAILED: ['CANCELLED'],
  ORDER_PLACED: ['READY_TO_SHIP', 'CANCELLED'],
  READY_TO_SHIP: ['SHIPPED', 'OUT_FOR_DELIVERY', 'CANCELLED'],
  SHIPPED: ['OUT_FOR_DELIVERY', 'DELIVERED', 'RETURNED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'RETURNED'],
  DELIVERED: ['RETURNED'],
  CANCELLED: ['REFUNDED'],
  RETURNED: ['REFUNDED'],
  REFUNDED: [],
};

export function canTransition(from: string, to: string): boolean {
  const f = normalizeStatus(from);
  if (!(ORDER_STATUSES as readonly string[]).includes(to)) return false;
  return TRANSITIONS[f].includes(to as OrderStatus);
}

export type StatusEvent = { status: OrderStatus; at: string; note?: string };

export function appendHistory(history: unknown, status: OrderStatus, note?: string): StatusEvent[] {
  const list: StatusEvent[] = Array.isArray(history)
    ? (history as StatusEvent[]).filter((e) => e && typeof e.status === 'string')
    : [];
  list.push({ status, at: new Date().toISOString(), ...(note ? { note } : {}) });
  return list;
}
