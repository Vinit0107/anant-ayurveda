'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Truck, CheckCircle, RefreshCcw } from 'lucide-react';

type AdminOrderItem = { id: string; quantity: number; price: number; size?: string | null; product: { name: string } };
type AdminOrder = {
  id: string;
  createdAt: string;
  status: string;
  user: { name: string; email: string };
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  items: AdminOrderItem[];
  total: number;
  courier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  deliveryNote?: string | null;
  deliveryMethod?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  amountDue?: number;
  cashCollectedAt?: string | null;
  estimatedDelivery?: string | null;
  feedbackRating?: number | null;
  feedbackComment?: string | null;
};
const STATUSES = ['PAYMENT_PENDING', 'PAYMENT_FAILED', 'ORDER_PLACED', 'READY_TO_SHIP', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED'];

export default function AdminOrdersPage() {
  const { status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const fetchOrders = useCallback(async (): Promise<AdminOrder[]> => {
    const res = await fetch('/api/admin/orders');
    if (res.status === 403) {
      router.push('/');
      throw new Error('Not authorized');
    }
    if (!res.ok) throw new Error('Failed to fetch orders');
    return await res.json() as AdminOrder[];
  }, [router]);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/');
    else if (status === 'authenticated') {
      void fetchOrders()
        .then(setOrders)
        .catch((error: unknown) => setFetchError(error instanceof Error && error.message === 'Not authorized'
          ? 'You are not authorized to view this page.'
          : 'Unable to load orders. Please try again later.'))
        .finally(() => setIsLoading(false));
    }
  }, [status, router, fetchOrders]);

  const handleUpdate = async (orderId: string) => {
    setIsUpdating(orderId);
    try {
      const form = document.getElementById(`form-${orderId}`) as HTMLFormElement;
      const formData = new FormData(form);
      const status = formData.get('status');
      const courier = formData.get('courier');
      const trackingNumber = formData.get('trackingNumber');
      const trackingUrl = formData.get('trackingUrl');
      const deliveryNote = formData.get('deliveryNote');
      const deliveryMethod = formData.get('deliveryMethod');
      const estimatedDelivery = formData.get('estimatedDelivery');
      const markCashCollected = formData.get('markCashCollected') === 'on';

      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, courier, trackingNumber, trackingUrl, deliveryNote, deliveryMethod, estimatedDelivery, markCashCollected }),
      });

      if (res.ok) {
        setOrders(await fetchOrders());
      } else {
        const d = await res.json().catch(() => ({})) as { error?: string };
        alert(d.error || 'Failed to update order');
      }
    } catch (error) {
      console.error('Update failed:', error);
      alert('Update failed');
    } finally {
      setIsUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => (
    <span className="bg-[#1B7A53]/20 text-[#2ECC71] px-2 py-1 rounded text-xs font-bold">{status.replaceAll('_', ' ')}</span>
  );

  if (isLoading) return <div className="min-h-screen bg-[#0C0C0C] text-white p-12 text-center mt-24 flex items-center justify-center"><RefreshCcw className="animate-spin text-[#1B7A53] mr-2" /> Loading Orders...</div>;

  return (
    <main className="min-h-screen bg-[#0C0C0C] text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-playfair font-bold text-[#1B7A53] mb-2">Admin Dashboard</h1>
        <p className="text-gray-400 mb-12">Manage and track customer orders</p>

        {fetchError ? (
          <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-300">{fetchError}</p>
        ) : orders.length === 0 ? (
          <div className="bg-[#111111] p-12 rounded-2xl border border-white/5 text-center text-gray-500">
            No orders have been placed yet.
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <motion.div 
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#111111] p-6 rounded-2xl border border-white/5 shadow-xl flex flex-col lg:flex-row gap-8"
              >
                
                {/* Left: Order Info */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-500 font-mono">#{order.id.slice(-8)}</span>
                    {getStatusBadge(order.status)}
                    <span className="text-sm text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-lg">{order.user.name}</h3>
                    <p className="text-sm text-gray-400">{order.user.email} • {order.phone}</p>
                    <p className="text-sm text-gray-400 mt-2">
                      {order.address}, {order.city}, {order.state} {order.zipCode}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <p className="text-sm font-semibold mb-2">Order Items:</p>
                    <ul className="space-y-1">
                      {order.items.map((item) => (
                        <li key={item.id} className="text-sm text-gray-400">
                          {item.quantity}x {item.product.name}{item.size ? ` (${item.size})` : ''} - ₹{item.price * item.quantity}
                        </li>
                      ))}
                    </ul>
                    <p className="font-bold text-[#1B7A53] mt-3">Total: ₹{order.total}</p>
                    {order.paymentMethod === 'COD' ? (
                      order.paymentStatus === 'COD_PENDING' ? (
                        <p className={`mt-2 rounded-lg border p-3 text-sm font-semibold ${order.status === 'DELIVERED' ? 'border-red-500/50 bg-red-500/10 text-red-200' : 'border-amber-500/40 bg-amber-500/10 text-amber-200'}`}>
                          COD — ₹{order.amountDue ?? order.total} cash to collect{order.status === 'DELIVERED' ? ' (DELIVERED BUT UNPAID)' : ' on delivery'}
                        </p>
                      ) : order.paymentStatus === 'PAID' ? (
                        <p className="mt-2 text-sm text-gray-300">COD — cash collected{order.cashCollectedAt ? ` on ${new Date(order.cashCollectedAt).toLocaleDateString('en-IN')}` : ''} ✓</p>
                      ) : (
                        <p className="mt-2 text-sm text-gray-400">COD — {order.paymentStatus}</p>
                      )
                    ) : (
                      <p className="mt-2 text-sm text-gray-400">Online payment (Razorpay): {order.paymentStatus}</p>
                    )}
                  </div>
                </div>

                {/* Right: Management Form */}
                <div className="flex-1 bg-[#1A1A1A] p-6 rounded-xl border border-white/5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300 mb-4 flex items-center gap-2">
                    <Truck size={16} /> Manage Fulfillment
                  </h3>
                  
                  <form id={`form-${order.id}`} className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleUpdate(order.id); }}>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Update Status</label>
                      <select name="status" defaultValue={order.status} className="w-full bg-[#111111] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#1B7A53]">
                        {STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>)}
                      </select>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Courier Name</label>
                        <input type="text" name="courier" defaultValue={order.courier || ''} placeholder="e.g. BlueDart" className="w-full bg-[#111111] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#1B7A53]" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Tracking Number</label>
                        <input type="text" name="trackingNumber" defaultValue={order.trackingNumber || ''} placeholder="AWB123456789" className="w-full bg-[#111111] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#1B7A53]" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Delivery Method</label>
                        <select name="deliveryMethod" defaultValue={order.deliveryMethod || 'COURIER'} className="w-full bg-[#111111] border border-white/10 rounded-lg p-2.5 text-sm text-white">
                          <option value="LOCAL">Local (own delivery)</option>
                          <option value="COURIER">Courier (manual parcel)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Estimated Delivery</label>
                        <input type="date" name="estimatedDelivery" defaultValue={order.estimatedDelivery ? order.estimatedDelivery.slice(0, 10) : ''} className="w-full bg-[#111111] border border-white/10 rounded-lg p-2.5 text-sm text-white" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Tracking URL (optional, https)</label>
                      <input type="url" name="trackingUrl" defaultValue={order.trackingUrl || ''} placeholder="https://…" className="w-full bg-[#111111] border border-white/10 rounded-lg p-2.5 text-sm text-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Delivery Note for Customer (optional)</label>
                      <input type="text" name="deliveryNote" defaultValue={order.deliveryNote || ''} placeholder="e.g. Out for delivery today evening" maxLength={300} className="w-full bg-[#111111] border border-white/10 rounded-lg p-2.5 text-sm text-white" />
                    </div>
                    {order.paymentMethod === 'COD' && order.paymentStatus === 'COD_PENDING' && (
                      <label className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-100">
                        <input type="checkbox" name="markCashCollected" className="mt-0.5 h-4 w-4 accent-[#1B7A53]" />
                        <span><strong>Cash collected (₹{order.amountDue ?? order.total})</strong><br />Required to mark this COD order Delivered. Audit-logged.</span>
                      </label>
                    )}
                    {order.feedbackRating && (
                      <p className="text-sm text-gray-300">Customer feedback: {'★'.repeat(order.feedbackRating)}{order.feedbackComment ? ` — ${order.feedbackComment}` : ''}</p>
                    )}
                    <button
                      type="submit" 
                      disabled={isUpdating === order.id}
                      className="w-full mt-4 bg-[#1B7A53] hover:bg-[#166040] text-white py-2.5 rounded-lg text-sm font-bold uppercase tracking-widest transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                    >
                      {isUpdating === order.id ? <RefreshCcw className="animate-spin" size={16} /> : <CheckCircle size={16} />}
                      {isUpdating === order.id ? 'Updating...' : 'Save Changes'}
                    </button>
                  </form>
                </div>

              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
