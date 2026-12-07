import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import ReservationsManagerPanel from '../../../components/common/ReservationsManagerPanel';
import {
  ChefHat, Flame, CheckCircle2, Bike, PackageCheck,
  Clock, MapPin, LogOut, RefreshCw, Sun, Moon
} from 'lucide-react';

const STAGES = [
  { key: 'ALL', label: 'All Orders' },
  { key: 'COOKING', label: 'Cooking' },
  { key: 'READY', label: 'Food Ready' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

export const CookDashboardPage = () => {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  const fetchOrders = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await api.get('/api/cook/orders');
      if (res.data?.success) setOrders(res.data.data || []);
    } catch {
      toast.error('Failed to load kitchen orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(true);
    const id = setInterval(() => fetchOrders(false), 5000);
    return () => clearInterval(id);
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.put(`/api/cook/orders/${orderId}/status`, { kitchenStatus: newStatus });
      if (res.data?.success) {
        const extra = (newStatus === 'OUT_FOR_DELIVERY' || newStatus === 'DELIVERED')
          ? ' (Email notification sent!)' : '';
        toast.success(`Order #${orderId} → ${newStatus.replace(/_/g, ' ')}${extra}`);
        fetchOrders(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = filter === 'ALL'
    ? orders
    : orders.filter((o) => (o.kitchenStatus || 'COOKING') === filter);

  const counts = {
    COOKING: orders.filter((o) => (o.kitchenStatus || 'COOKING') === 'COOKING').length,
    READY: orders.filter((o) => o.kitchenStatus === 'READY').length,
    OUT_FOR_DELIVERY: orders.filter((o) => o.kitchenStatus === 'OUT_FOR_DELIVERY').length,
    DELIVERED: orders.filter((o) => o.kitchenStatus === 'DELIVERED').length,
  };

  return (
    <div className="min-h-screen bg-[#F5E3CD] dark:bg-[#140806] text-[#1a0a06] dark:text-[#F5E3CD] transition-colors">
      {/* Top Kitchen Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#24100c]/95 backdrop-blur-md border-b border-black/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F91914] text-[#F5E3CD] flex items-center justify-center shadow">
              <ChefHat size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight leading-none">Zaika Kitchen Display</h1>
              <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/65">
                Chef: {user?.fullName || user?.username} &bull; Live auto-refresh (5s)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => fetchOrders(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-bold hover:bg-black/10 dark:hover:bg-white/15"
            >
              <RefreshCw size={14} /> Refresh
            </button>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-[#1a0a06] dark:text-[#FFD750]"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F91914] text-white text-xs font-bold hover:opacity-90"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Live Stage Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#24100c] border border-black/10 dark:border-white/10 shadow-sm">
            <span className="text-xs font-bold text-amber-600 dark:text-[#FFD750] flex items-center gap-1.5"><Flame size={14} /> Cooking</span>
            <p className="text-2xl font-black mt-1">{counts.COOKING}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#24100c] border border-black/10 dark:border-white/10 shadow-sm">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5"><CheckCircle2 size={14} /> Food Ready</span>
            <p className="text-2xl font-black mt-1">{counts.READY}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#24100c] border border-black/10 dark:border-white/10 shadow-sm">
            <span className="text-xs font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1.5"><Bike size={14} /> Out for Delivery</span>
            <p className="text-2xl font-black mt-1">{counts.OUT_FOR_DELIVERY}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#24100c] border border-black/10 dark:border-white/10 shadow-sm">
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1.5"><PackageCheck size={14} /> Delivered</span>
            <p className="text-2xl font-black mt-1">{counts.DELIVERED}</p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {STAGES.map((st) => (
            <button
              key={st.key}
              type="button"
              onClick={() => setFilter(st.key)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                filter === st.key
                  ? 'bg-[#F91914] text-white border-[#F91914] shadow'
                  : 'bg-white dark:bg-[#24100c] border-black/10 dark:border-white/15 hover:border-[#F91914]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* Order Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-52 rounded-3xl bg-white/70 dark:bg-[#24100c] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#24100c] p-12 text-center border border-black/10 dark:border-white/10">
            <p className="font-bold text-lg">No orders in this stage</p>
            <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/65 mt-1">New customer orders appear here automatically.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((order) => {
              const st = order.kitchenStatus || 'COOKING';
              const busy = updatingId === order.orderId;
              return (
                <div key={order.orderId} className="rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-md p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-3 mb-3">
                      <div>
                        <span className="text-xs font-black text-[#F91914] dark:text-[#FFD750]">
                          ORDER #{order.orderId} &bull; {order.paymentMethod}
                        </span>
                        <h3 className="text-base font-extrabold">{order.customerName}</h3>
                        <p className="text-[11px] text-[#6b4c3b] dark:text-[#F5E3CD]/65 flex items-center gap-1">
                          <Clock size={11} /> {new Date(order.date).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                        </p>
                        {order.houseNumber && (
                          <p className="text-[11px] text-[#6b4c3b] dark:text-[#F5E3CD]/65 flex items-center gap-1 mt-0.5">
                            <MapPin size={11} className="text-[#F91914]" /> {order.houseNumber}, {order.city} - {order.pincode}
                          </p>
                        )}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase ${
                        st === 'DELIVERED' ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300'
                        : st === 'OUT_FOR_DELIVERY' ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                        : st === 'READY' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-[#FFD750]'
                      }`}>
                        {st.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <ul className="space-y-1.5 text-sm">
                      {order.items.map((it, idx) => (
                        <li key={idx} className="flex items-center justify-between">
                          <span className="font-semibold">{it.quantity}&times; {it.name}</span>
                          <span className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/65">&#8377;{Number(it.unitPrice).toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Kitchen Action Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-black/10 dark:border-white/10">
                    <button
                      type="button"
                      disabled={busy || st === 'COOKING'}
                      onClick={() => handleStatusUpdate(order.orderId, 'COOKING')}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        st === 'COOKING'
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'border-black/10 dark:border-white/15 hover:border-amber-500 disabled:opacity-50'
                      }`}
                    >
                      🍳 Cooking
                    </button>
                    <button
                      type="button"
                      disabled={busy || st === 'READY'}
                      onClick={() => handleStatusUpdate(order.orderId, 'READY')}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        st === 'READY'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-black/10 dark:border-white/15 hover:border-emerald-600 disabled:opacity-50'
                      }`}
                    >
                      ✅ Ready
                    </button>
                    <button
                      type="button"
                      disabled={busy || st === 'OUT_FOR_DELIVERY'}
                      onClick={() => handleStatusUpdate(order.orderId, 'OUT_FOR_DELIVERY')}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        st === 'OUT_FOR_DELIVERY'
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'border-black/10 dark:border-white/15 hover:border-sky-600 disabled:opacity-50'
                      }`}
                    >
                      🛵 Out Delivery
                    </button>
                    <button
                      type="button"
                      disabled={busy || st === 'DELIVERED'}
                      onClick={() => handleStatusUpdate(order.orderId, 'DELIVERED')}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        st === 'DELIVERED'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'border-black/10 dark:border-white/15 hover:border-purple-600 disabled:opacity-50'
                      }`}
                    >
                      📦 Delivered
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <ReservationsManagerPanel />
      </main>
    </div>
  );
};

export default CookDashboardPage;
