'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Package, Truck, CheckCircle, Clock } from 'lucide-react';
import Image from 'next/image';

type OrderItem = { id: string; quantity: number; price: number; size?: string | null; product: { name: string; image: string } };
type StatusEvent = { status: string; at: string; note?: string };
type CustomerOrder = {
  id: string;
  status: string;
  paymentStatus?: string;
  paymentMethod?: string;
  amountDue?: number;
  cashCollectedAt?: string | null;
  deliveryMethod?: string;
  createdAt: string;
  total: number;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  courier?: string | null;
  deliveryNote?: string | null;
  estimatedDelivery?: string | null;
  statusHistory?: StatusEvent[];
  feedbackRating?: number | null;
  feedbackComment?: string | null;
  items: OrderItem[];
};
const STEPS = ['ORDER_PLACED', 'READY_TO_SHIP', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const STEP_LABELS: Record<string, string> = { ORDER_PLACED: 'Order placed', READY_TO_SHIP: 'Ready to ship', SHIPPED: 'Shipped', OUT_FOR_DELIVERY: 'Out for delivery', DELIVERED: 'Delivered', PAYMENT_PENDING: 'Payment pending', PAYMENT_FAILED: 'Payment failed', CANCELLED: 'Cancelled', RETURNED: 'Returned', REFUNDED: 'Refunded' };

export default function MyOrdersPage() {
  const { status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const fetchOrders = useCallback(async (): Promise<CustomerOrder[]> => {
    const res = await fetch('/api/orders/me');
    if (!res.ok) throw new Error('Failed to fetch orders');
    return await res.json() as CustomerOrder[];
  }, []);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/');
    else if (status === 'authenticated') {
      void fetchOrders()
        .then(setOrders)
        .catch(() => setFetchError('Unable to load your orders. Please try again later.'))
        .finally(() => setIsLoading(false));
    }
  }, [status, router, fetchOrders]);

  const stepIndex = (status: string) => STEPS.indexOf(status);
  const [feedback, setFeedback] = useState<Record<string, { rating: number; comment: string; done?: boolean; error?: string }>>({});
  const submitFeedback = async (orderId: string) => {
    const f = feedback[orderId];
    if (!f?.rating) { setFeedback((s) => ({ ...s, [orderId]: { rating: 0, comment: f?.comment || '', error: 'Please choose a rating.' } })); return; }
    const res = await fetch('/api/orders/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, rating: f.rating, comment: f.comment }) });
    if (res.ok) {
      setFeedback((s) => ({ ...s, [orderId]: { ...f, done: true } }));
      setOrders(await fetchOrders());
    } else {
      const d = await res.json().catch(() => ({})) as { error?: string };
      setFeedback((s) => ({ ...s, [orderId]: { ...f, error: d.error || 'Failed to save feedback.' } }));
    }
  };

  if (isLoading) return <div className="min-h-screen bg-[#0C0C0C] text-white p-12 text-center mt-24">Loading Orders...</div>;

  return (
    <main className="min-h-screen bg-[#0C0C0C] text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => router.push('/')} className="text-gray-400 hover:text-white mb-8">&larr; Back to Store</button>
        
        <h1 className="text-3xl md:text-4xl font-playfair font-bold text-[#1B7A53] mb-2">My Orders</h1>
        <p className="text-gray-400 mb-12">Track your recent purchases and delivery status</p>

        {fetchError ? (
          <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-300">{fetchError}</p>
        ) : orders.length === 0 ? (
          <div className="bg-[#111111] p-12 rounded-2xl border border-white/5 text-center flex flex-col items-center">
            <Package size={48} className="text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No orders found</h3>
            <p className="text-gray-500 mb-6">Looks like you haven&apos;t made any purchases yet.</p>
            <button onClick={() => router.push('/')} className="bg-[#1B7A53] text-white px-6 py-3 rounded-xl uppercase tracking-wider font-semibold hover:bg-[#166040] transition-colors">Start Shopping</button>
          </div>
        ) : (
          <div className="space-y-12">
            {orders.map((order) => (
              <motion.div 
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#111111] rounded-2xl border border-white/5 shadow-xl overflow-hidden"
              >
                {/* Header */}
                <div className="bg-[#1A1A1A] p-6 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <p className="text-xs text-gray-500 font-mono">ORDER ID: #{order.id.slice(-8)}</p>
                    <p className="text-sm text-gray-300 mt-1">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-gray-500 uppercase">Total Amount</p>
                    <p className="text-lg font-bold text-white">₹{order.total}</p>
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-10">
                  
                  {/* Status Tracker */}
                  {['PAYMENT_PENDING', 'PAYMENT_FAILED', 'CANCELLED', 'RETURNED', 'REFUNDED'].includes(order.status) ? (
                    <p className="rounded-xl border border-white/10 bg-[#1A1A1A] p-4 text-sm">{STEP_LABELS[order.status] || order.status}{order.status === 'PAYMENT_PENDING' ? ' — complete payment to confirm your order.' : ''}</p>
                  ) : (
                    <ol className="space-y-3">
                      {STEPS.map((step, i) => {
                        const done = i <= stepIndex(order.status);
                        const event = (order.statusHistory || []).filter((e) => e.status === step).pop();
                        return (
                          <li key={step} className="flex items-center gap-3">
                            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${done ? 'bg-[#1B7A53] text-white' : 'bg-gray-800 text-gray-500'}`}>{done ? '✓' : i + 1}</span>
                            <span className={done ? 'text-white font-medium' : 'text-gray-500'}>{STEP_LABELS[step]}</span>
                            {event && <span className="text-xs text-gray-500">{new Date(event.at).toLocaleString('en-IN')}</span>}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                  {order.paymentMethod === 'COD' && (
                    order.paymentStatus === 'COD_PENDING' ? (
                      <p className={`rounded-xl border p-4 text-sm ${order.status === 'DELIVERED' ? 'border-red-500/40 bg-red-500/10 text-red-200' : 'border-[#1B7A53]/30 bg-[#1B7A53]/10 text-gray-200'}`}>
                        Cash on delivery: <strong>₹{order.amountDue ?? order.total} to pay</strong>{order.status === 'DELIVERED' ? ' — payment still pending, please contact us.' : ' when your order is delivered.'}
                      </p>
                    ) : order.paymentStatus === 'PAID' ? (
                      <p className="rounded-xl border border-white/10 bg-[#1A1A1A] p-4 text-sm text-gray-300">Cash on delivery: <strong>₹{order.total} paid</strong>{order.cashCollectedAt ? ` on ${new Date(order.cashCollectedAt).toLocaleDateString('en-IN')}` : ''}. Thank you!</p>
                    ) : null
                  )}
                  {order.estimatedDelivery && order.status !== 'DELIVERED' && (
                    <p className="text-sm text-gray-400">Estimated delivery: {new Date(order.estimatedDelivery).toLocaleDateString('en-IN')}</p>
                  )}
                  {order.deliveryNote && <p className="text-sm text-gray-400">Delivery note: {order.deliveryNote}</p>}

                  {/* Tracking Details Alert */}
                  {order.trackingNumber && (
                    <div className="bg-[#1B7A53]/10 border border-[#1B7A53]/30 rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center mt-12">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#1B7A53]/20 flex items-center justify-center text-[#1B7A53]">
                          <Truck size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">Shipped via {order.courier || 'Courier'}</p>
                          <p className="text-xs text-gray-400">Your package is on its way!</p>
                        </div>
                      </div>
                      <div className="text-center sm:text-right">
                        <p className="text-xs text-gray-500 uppercase mb-1">Tracking Number</p>
                        <p className="font-mono text-lg font-bold text-[#1B7A53] bg-black/30 px-3 py-1 rounded">{order.trackingNumber}</p>
                        {order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-[#1B7A53] underline">Track parcel</a>}
                      </div>
                    </div>
                  )}

                  {/* Order Items */}
                  <div className="mt-8">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4">Items in this order</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex gap-4 items-center bg-[#1A1A1A] p-3 rounded-xl border border-white/5">
                          <div className="relative w-16 h-16 bg-white/5 rounded-lg overflow-hidden flex-shrink-0">
                            <Image src={item.product.image} alt={item.product.name} fill className="object-contain p-2" />
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-white line-clamp-1">{item.product.name}</h4>
                            <p className="text-xs text-gray-400 mt-1">{item.size ? `Size: ${item.size} · ` : ''}Qty: {item.quantity} × ₹{item.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.status === 'DELIVERED' && (
                    <div className="mt-8 rounded-xl border border-white/10 bg-[#1A1A1A] p-5">
                      <h4 className="font-semibold mb-2">How was your order?</h4>
                      {order.feedbackRating ? (
                        <p className="text-sm text-gray-300">Your rating: {'★'.repeat(order.feedbackRating)}{'☆'.repeat(5 - order.feedbackRating)}{order.feedbackComment ? ` — ${order.feedbackComment}` : ''}</p>
                      ) : feedback[order.id]?.done ? (
                        <p className="text-sm text-[#1B7A53]">Thank you for your feedback.</p>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                            {[1, 2, 3, 4, 5].map((r) => (
                              <button key={r} type="button" aria-label={`${r} stars`} onClick={() => setFeedback((s) => ({ ...s, [order.id]: { rating: r, comment: s[order.id]?.comment || '' } }))} className={`text-2xl ${(feedback[order.id]?.rating || 0) >= r ? 'text-yellow-400' : 'text-gray-600'}`}>★</button>
                            ))}
                          </div>
                          <textarea value={feedback[order.id]?.comment || ''} onChange={(e) => setFeedback((s) => ({ ...s, [order.id]: { rating: s[order.id]?.rating || 0, comment: e.target.value } }))} placeholder="Tell us about the product and delivery (optional)" className="w-full bg-[#111111] border border-white/10 rounded-lg p-3 text-sm" rows={3} maxLength={1000} />
                          {feedback[order.id]?.error && <p role="alert" className="text-sm text-red-300">{feedback[order.id]?.error}</p>}
                          <button type="button" onClick={() => void submitFeedback(order.id)} className="bg-[#1B7A53] px-5 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider">Submit feedback</button>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
