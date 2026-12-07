import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, Package } from 'lucide-react';
import api from '../../services/api';
import { formatINR } from '../../utils/formatPrice';
import Navbar from '../../components/zaika/Navbar';

const STATUS_STEPS = ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

export const OrdersHistoryPage = () => {
  const { orderNumber } = useParams();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['user-orders'],
    queryFn: async () => (await api.get('/api/orders')).data?.data || [],
  });

  const activeOrder = orderNumber ? orders.find((o) => o.orderNumber === orderNumber) : null;

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-28 pb-20 text-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-5 sm:px-8">
        <h1 className="font-display text-4xl font-bold">
          {activeOrder ? `Order ${activeOrder.orderNumber}` : 'Your orders'}
        </h1>

        {isLoading ? (
          <div className="zaika-card mt-8 h-48 animate-pulse" />
        ) : activeOrder ? (
          <div className="zaika-card mt-8 p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <div className="font-body text-xs text-[#A1A1A1]">Payment: {activeOrder.paymentMethod} ({activeOrder.paymentStatus})</div>
                <div className="mt-1 font-body text-xs text-[#A1A1A1]">{activeOrder.addressSnapshot}</div>
              </div>
              <div className="tabular-nums font-display text-2xl font-bold text-[#F26B0F]">
                {formatINR(activeOrder.pricing?.totalAmount)}
              </div>
            </div>

            {/* Order Status Timeline */}
            <div className="grid grid-cols-5 gap-2">
              {STATUS_STEPS.map((step, idx) => {
                const currentIdx = Math.max(0, STATUS_STEPS.indexOf(activeOrder.status));
                const done = idx <= currentIdx;
                return (
                  <div key={step} className="text-center">
                    <div className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full border ${done ? 'border-[#F26B0F] bg-[#F26B0F] text-black' : 'border-white/[0.08] text-[#A1A1A1]'}`}>
                      {done ? <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} /> : <Clock className="h-4 w-4" strokeWidth={1.5} />}
                    </div>
                    <div className="mt-1.5 font-body text-[10px] text-[#A1A1A1]">{step.replaceAll('_', ' ')}</div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-white/[0.08] pt-4">
              {activeOrder.items?.map((it, idx) => (
                <div key={idx} className="flex justify-between font-body text-xs">
                  <span>{it.quantity}× {it.productName} {it.variantName ? `(${it.variantName})` : ''}</span>
                  <span className="tabular-nums">{formatINR(it.lineTotal)}</span>
                </div>
              ))}
            </div>
            <Link to="/orders" className="inline-block font-body text-xs text-[#F26B0F]">← All orders</Link>
          </div>
        ) : orders.length === 0 ? (
          <div className="zaika-card mt-8 p-12 text-center">
            <Package className="mx-auto h-8 w-8 text-[#F26B0F]" strokeWidth={1.5} />
            <h2 className="mt-3 font-display text-2xl font-bold">No orders yet</h2>
            <Link to="/menu" className="mt-4 inline-block font-body text-xs text-[#F26B0F]">Browse menu →</Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {orders.map((order) => (
              <Link key={order.id} to={`/orders/${order.orderNumber}`} className="zaika-card block p-5 hover:border-[#F26B0F]/60">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-display text-lg font-bold">{order.orderNumber}</div>
                    <div className="font-body text-xs text-[#A1A1A1]">{order.status} · {order.items?.length || 0} items</div>
                  </div>
                  <div className="tabular-nums font-display text-xl font-bold text-[#F26B0F]">
                    {formatINR(order.pricing?.totalAmount)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default OrdersHistoryPage;
