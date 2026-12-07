import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Header } from '../../../components/common/Header';
import CravFooter from '../../../components/visual/CravFooter';
import FoodRatingModal from '../components/FoodRatingModal';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { translateProductName } from '../../../i18n/foodTranslations';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { ShoppingBag, ArrowRight, CheckCircle2, Package, Heart, Flame, Bike, Clock, MapPin, Star } from 'lucide-react';

const getLiveTracker = (order, nowMs, t) => {
  const start = new Date(order.date).getTime();
  const totalMs = 30 * 60 * 1000;
  const elapsedMs = Math.max(0, nowMs - start);
  const remainingMs = Math.max(0, totalMs - elapsedMs);
  const mins = Math.floor(remainingMs / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000);
  const timerStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const rawStage = order.deliveryStage || 'COOKING';
  const stage = remainingMs <= 0 ? 'DELIVERED' : rawStage;

  if (stage === 'DELIVERED') return { stage: 'DELIVERED', label: t('stepDelivered'), timer: '00:00', pct: 100 };
  if (stage === 'OUT_FOR_DELIVERY') return { stage: 'OUT_FOR_DELIVERY', label: t('stepOutForDelivery'), timer: timerStr, pct: 85 };
  if (stage === 'READY') return { stage: 'READY', label: 'Food Ready in Kitchen!', timer: timerStr, pct: 55 };
  return { stage: 'COOKING', label: t('stepCooking'), timer: timerStr, pct: Math.min(40, Math.max(12, (elapsedMs / 60000 / 30) * 100)) };
};

export const OrdersPage = () => {
  const { orderId: trackedId } = useParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(Date.now());
  const [ratingSummary, setRatingSummary] = useState({});
  const [ratingProduct, setRatingProduct] = useState(null);
  const { cartCount } = useCart();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const fetchRatingSummary = () => {
    api.get('/api/ratings/summary')
      .then((res) => { if (res.data?.success) setRatingSummary(res.data.data || {}); })
      .catch(() => {});
  };

  useEffect(() => {
    const fetchOrders = async (initial = false) => {
      try {
        const res = await api.get('/api/legacy/orders');
        if (res.data?.success) setOrders(res.data.data || []);
      } catch {
        if (initial) toast.error('Failed to load your orders');
      } finally {
        if (initial) setLoading(false);
      }
    };
    fetchOrders(true);
    fetchRatingSummary();
    const pollId = setInterval(() => fetchOrders(false), 5000);
    return () => clearInterval(pollId);
  }, []);

  const firstName = user?.fullName?.split(' ')[0] || user?.username || 'Friend';
  const spotlightOrder = trackedId
    ? orders.find((o) => String(o.orderId) === String(trackedId)) || orders[0]
    : orders[0];
  const spotlightLive = spotlightOrder ? getLiveTracker(spotlightOrder, nowMs, t) : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5E3CD] dark:bg-[#140806] text-[#1a0a06] dark:text-[#F5E3CD] transition-colors">
      <Header cartCount={cartCount} />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Live Spotlight Tracker */}
        {spotlightOrder && spotlightLive && (
          <div className="rounded-3xl bg-[#1a0a06] dark:bg-[#24100c] text-[#F5E3CD] p-6 sm:p-8 mb-8 border-4 border-white dark:border-white/15 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFD750] text-[#1a0a06] text-xs font-black uppercase tracking-wider mb-2">
                  <Clock size={13} /> {t('liveTracker')} &bull; #{spotlightOrder.orderId}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {spotlightLive.stage === 'DELIVERED' ? t('orderDelivered')
                    : spotlightLive.stage === 'OUT_FOR_DELIVERY' ? t('riderOnWay')
                    : spotlightLive.stage === 'READY' ? 'YOUR FOOD IS READY FOR DISPATCH!'
                    : t('chefCooking')}
                </h2>
                {spotlightOrder.houseNumber && (
                  <p className="text-xs text-[#F5E3CD]/80 flex items-center gap-1 mt-1">
                    <MapPin size={13} className="text-[#FFD750]" /> {spotlightOrder.houseNumber}, {spotlightOrder.city}, {spotlightOrder.state} - {spotlightOrder.pincode}
                  </p>
                )}
              </div>
              <div className="text-center bg-[#F91914] px-6 py-4 rounded-2xl border-2 border-white/20">
                <span className="text-[11px] uppercase tracking-widest block text-[#F5E3CD]/85">
                  {spotlightLive.stage === 'DELIVERED' ? t('status') : t('arrivingIn')}
                </span>
                <span className="text-3xl sm:text-4xl font-mono font-black text-[#FFD750]">
                  {spotlightLive.stage === 'DELIVERED' ? t('done') : spotlightLive.timer}
                </span>
              </div>
            </div>
            <div className="flex justify-between text-xs font-bold text-[#F5E3CD]/80 mb-1.5">
              <span className={spotlightLive.stage === 'COOKING' ? 'text-[#FFD750]' : ''}>{t('stepCooking')}</span>
              <span className={spotlightLive.stage === 'OUT_FOR_DELIVERY' ? 'text-[#FFD750]' : ''}>{t('stepOutForDelivery')}</span>
              <span className={spotlightLive.stage === 'DELIVERED' ? 'text-emerald-400' : ''}>{t('stepDelivered')}</span>
            </div>
            <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#FFD750] to-emerald-400 transition-all duration-500" style={{ width: `${spotlightLive.pct}%` }} />
            </div>
          </div>
        )}

        {/* Heartfelt Thank-You Card */}
        <div className="rounded-3xl bg-[#F91914] text-[#F5E3CD] p-6 sm:p-8 mb-8 border-4 border-white dark:border-white/15 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFD750] text-[#1a0a06] text-xs font-black uppercase tracking-wider mb-3">
              <Heart size={13} className="fill-[#F91914] text-[#F91914]" /> {t('withGratitude')}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-2">
              {t('thankYou', { name: firstName.toUpperCase() })}
            </h1>
            <p className="text-sm sm:text-base text-[#F5E3CD]/95 leading-relaxed">
              {t('thankYouMsg')}
            </p>
          </div>
          <Link to="/customerhome" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FFD750] hover:bg-white text-[#1a0a06] font-extrabold text-sm shadow-lg transition-transform hover:scale-105 flex-shrink-0">
            <span>{t('orderAgain')}</span><ArrowRight size={16} />
          </Link>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <Package size={26} className="text-[#F91914]" />
          <h2 className="text-2xl font-extrabold text-[#1a0a06] dark:text-[#F5E3CD] tracking-tight">
            {t('yourOrderHistory')}
          </h2>
        </div>

        {loading ? (
          <div className="space-y-4">{[1, 2].map((n) => <div key={n} className="h-44 rounded-3xl bg-white/70 dark:bg-[#24100c] border-2 border-white dark:border-white/10 animate-pulse" />)}</div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-lg p-12 text-center max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#F91914]/10 flex items-center justify-center mx-auto mb-4 text-[#F91914]"><ShoppingBag size={32} /></div>
            <h2 className="text-xl font-bold text-[#1a0a06] dark:text-[#F5E3CD] mb-2">{t('noOrdersYet')}</h2>
            <p className="text-sm text-[#6b4c3b] dark:text-[#F5E3CD]/70 mb-6">{t('noOrdersSub')}</p>
            <Link to="/customerhome" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F91914] text-[#F5E3CD] font-bold text-sm shadow-lg">{t('startShopping')} <ArrowRight size={16} /></Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const live = getLiveTracker(order, nowMs, t);
              const isTracked = trackedId && String(order.orderId) === String(trackedId);
              return (
                <div key={order.orderId} className={`rounded-3xl bg-white dark:bg-[#24100c] border-2 shadow-md p-6 ${isTracked ? 'border-[#F91914] ring-4 ring-[#F91914]/15' : 'border-white dark:border-white/10'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-4 mb-4">
                    <div>
                      <span className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/65 font-semibold">{t('orderLabel', { id: order.orderId })} &bull; {order.paymentMethod || 'RAZORPAY'}</span>
                      <p className="text-sm font-bold text-[#1a0a06] dark:text-[#F5E3CD] mt-0.5">
                        {new Date(order.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {order.houseNumber && (
                        <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/65 flex items-center gap-1 mt-1">
                          <MapPin size={12} className="text-[#F91914]" /> {order.houseNumber}, {order.city}, {order.state} - {order.pincode}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                        live.stage === 'DELIVERED' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-600/30'
                        : live.stage === 'OUT_FOR_DELIVERY' ? 'bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-600/30'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-600/30'
                      }`}>
                        {live.stage === 'DELIVERED' ? <CheckCircle2 size={13} /> : live.stage === 'OUT_FOR_DELIVERY' ? <Bike size={13} /> : <Flame size={13} />}
                        {live.label}
                      </span>
                      {live.stage !== 'DELIVERED' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#1a0a06] text-[#FFD750] text-xs font-mono font-bold">
                          <Clock size={12} /> {live.timer}
                        </span>
                      )}
                      <span className="text-xl font-black text-[#F91914] dark:text-[#FFD750]">&#8377;{Number(order.total).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {order.items.map((item, idx) => {
                      const displayName = translateProductName(item.name, i18n.language);
                      const sum = ratingSummary[item.productId] || ratingSummary[String(item.productId)];
                      return (
                        <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-sm py-1.5">
                          <div className="flex items-center gap-3">
                            <img src={item.imageUrl || '/images/food-placeholder.svg'} alt={displayName} onError={(e) => { e.currentTarget.src = '/images/food-placeholder.svg'; }} className="w-12 h-12 rounded-xl object-cover bg-[#F5E3CD] dark:bg-black/40" />
                            <div>
                              <p className="font-bold text-[#1a0a06] dark:text-[#F5E3CD]">{displayName}</p>
                              <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/65">{t('qty')}: {item.quantity} &times; &#8377;{Number(item.unitPrice).toFixed(2)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {item.productId && (
                              <button
                                type="button"
                                onClick={() => setRatingProduct({
                                  id: item.productId,
                                  name: item.name,
                                  averageRating: sum?.avg || 0,
                                  ratingCount: sum?.count || 0,
                                })}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-[#FFD750] text-xs font-bold transition-colors"
                              >
                                <Star size={12} className="fill-[#FFD750] text-[#FFD750]" />
                                {sum?.count > 0 ? `${Number(sum.avg).toFixed(1)} (${sum.count}) · Rate` : 'Rate Dish'}
                              </button>
                            )}
                            <span className="font-extrabold text-[#1a0a06] dark:text-[#F5E3CD]">&#8377;{Number(item.lineTotal).toFixed(2)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <FoodRatingModal
        product={ratingProduct}
        onClose={() => setRatingProduct(null)}
        onRated={fetchRatingSummary}
      />
      <CravFooter />
    </div>
  );
};

export default OrdersPage;
