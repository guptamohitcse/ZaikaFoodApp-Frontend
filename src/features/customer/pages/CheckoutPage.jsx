import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../../../components/common/Header';
import CravFooter from '../../../components/visual/CravFooter';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { ArrowRight, CreditCard, ShieldCheck, Loader2, MapPin, Banknote, Smartphone, Tag, Check, X } from 'lucide-react';

const COUPON_OPTIONS = [
  { code: 'ZAIKA10', label: '10% OFF' },
  { code: 'ZAIKA25', label: '25% OFF' },
  { code: 'ZAIKA50', label: '50% OFF' },
];

export const CheckoutPage = () => {
  const { cart, fetchCart, cartCount } = useCart();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [processing, setProcessing] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  const [upiId, setUpiId] = useState('');
  const [couponInput, setCouponInput] = useState(() => localStorage.getItem('zaika_coupon') || '');
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discount }
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [address, setAddress] = useState(() => {
    let savedLoc = null;
    try {
      savedLoc = JSON.parse(localStorage.getItem('zaika_location_obj') || 'null');
    } catch {
      savedLoc = null;
    }
    return {
      houseNumber: user?.houseNumber || savedLoc?.area || '',
      city: user?.city || savedLoc?.city || '',
      state: user?.state || savedLoc?.state || '',
      pincode: user?.pincode || savedLoc?.pincode || '',
    };
  });

  useEffect(() => { fetchCart(); }, [fetchCart]);

  useEffect(() => {
    api.get('/api/user/addresses')
      .then((res) => { if (res.data?.success) setSavedAddresses(res.data.data || []); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        houseNumber: prev.houseNumber || user.houseNumber || '',
        city: prev.city || user.city || '',
        state: prev.state || user.state || '',
        pincode: prev.pincode || user.pincode || '',
      }));
    }
  }, [user]);

  const applyCoupon = async (codeToApply) => {
    const code = (codeToApply ?? couponInput).trim().toUpperCase();
    if (!code || !cart?.subtotal) return;
    setValidatingCoupon(true);
    try {
      const res = await api.post('/api/coupons/validate', {
        code,
        subtotal: cart.subtotal,
      });
      const d = res.data?.data;
      if (d?.valid) {
        setAppliedCoupon({ code: d.code, discount: Number(d.discount) });
        setCouponInput(d.code);
        localStorage.setItem('zaika_coupon', d.code);
        toast.success(d.message || `Coupon ${d.code} applied!`);
      } else {
        setAppliedCoupon(null);
        toast.error(d?.message || 'Invalid coupon');
      }
    } catch {
      toast.error('Failed to validate coupon');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    localStorage.removeItem('zaika_coupon');
  };

  useEffect(() => {
    if (cart?.subtotal && couponInput && !appliedCoupon) {
      applyCoupon(couponInput);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart?.subtotal]);

  const payableAmount = Math.max(
    1,
    Number(cart?.total || 0) - Number(appliedCoupon?.discount || 0)
  );

  const verifyOrder = async (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
    const verifyRes = await api.post('/api/payment/verify', {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });
    if (verifyRes.data?.success) {
      toast.success('Order confirmed! Invoice sent to your email.');
      await Promise.all([fetchCart(), refreshUser()]);
      navigate('/orders');
    } else {
      toast.error('Payment verification failed');
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) return;
    if (!address.houseNumber.trim() || !address.city.trim() || !address.state.trim() || !address.pincode.trim()) {
      toast.error('Please fill in your complete delivery address');
      return;
    }
    if (paymentMethod === 'UPI' && !upiId.includes('@')) {
      toast.error('Please enter a valid UPI ID (e.g. name@upi)');
      return;
    }

    setProcessing(true);
    try {
      const orderRes = await api.post('/api/payment/create-order', {
        ...address,
        paymentMethod,
        upiId: paymentMethod === 'UPI' ? upiId : null,
        couponCode: appliedCoupon?.code || null,
      });
      if (!orderRes.data?.success) throw new Error('Could not create order');
      const { razorpayOrderId, amount, currency, keyId } = orderRes.data.data;

      if (paymentMethod === 'COD') {
        toast.success('COD Order placed! Invoice sent to your email.');
        await Promise.all([fetchCart(), refreshUser()]);
        navigate('/orders');
        return;
      }

      if (window.Razorpay && razorpayOrderId && !razorpayOrderId.startsWith('order_sim_')) {
        const options = {
          key: keyId,
          amount: Math.round(Number(amount) * 100),
          currency: currency || 'INR',
          name: 'Zaika',
          description: paymentMethod === 'UPI' ? `UPay (${upiId})` : 'Fresh Food Order Payment',
          order_id: razorpayOrderId,
          prefill: { name: user?.fullName || user?.username || '', email: user?.email || '' },
          theme: { color: '#F91914' },
          handler: async (resp) => {
            try {
              await verifyOrder(resp.razorpay_order_id, resp.razorpay_payment_id, resp.razorpay_signature);
            } catch (err) {
              toast.error(err.response?.data?.message || 'Verification failed');
            } finally {
              setProcessing(false);
            }
          },
          modal: { ondismiss: () => { setProcessing(false); toast('Payment cancelled'); } },
        };
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (resp) => {
          toast.error(resp.error?.description || 'Payment failed');
          setProcessing(false);
        });
        rzp.open();
        return;
      }

      await verifyOrder(razorpayOrderId, paymentMethod === 'UPI' ? `upi_${upiId}` : 'pay_test_zaika', 'test_signature_valid');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5E3CD] dark:bg-[#140806] text-[#1a0a06] dark:text-[#F5E3CD] transition-colors">
        <Header cartCount={cartCount} />
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <p className="text-[#6b4c3b] dark:text-[#F5E3CD]/70 mb-4 font-semibold">{t('noItemsCheckout')}</p>
          <button onClick={() => navigate('/customerhome')} className="px-6 py-2.5 rounded-full bg-[#F91914] text-[#F5E3CD] font-bold text-sm">{t('goToMenu')}</button>
        </div>
        <CravFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5E3CD] dark:bg-[#140806] text-[#1a0a06] dark:text-[#F5E3CD] transition-colors">
      <Header cartCount={cartCount} />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F91914] dark:text-[#FFD750] tracking-tight mb-8">
          {t('checkoutDelivery')}
        </h1>
        <form onSubmit={handlePay} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Address & Payment Method */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-lg p-6 space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-2 text-[#1a0a06] dark:text-[#F5E3CD]">
                <MapPin size={18} className="text-[#F91914]" /> {t('deliveryAddress')}
              </h2>
              {savedAddresses.length > 0 && (
                <div className="flex flex-wrap gap-2 pb-1">
                  {savedAddresses.map((sa) => (
                    <button
                      type="button"
                      key={sa.id}
                      onClick={() => setAddress({ houseNumber: sa.houseNumber, city: sa.city, state: sa.state, pincode: sa.pincode })}
                      className="px-3 py-1.5 rounded-full text-xs font-bold border border-[#F91914]/35 bg-[#F91914]/5 hover:bg-[#F91914] hover:text-white transition-colors"
                    >
                      {sa.label}: {sa.houseNumber.slice(0, 22)}...
                    </button>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">{t('houseStreet')}</label>
                  <input required placeholder="e.g. Flat 402, Rose Residency" value={address.houseNumber} onChange={(e) => setAddress({ ...address, houseNumber: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm text-[#1a0a06] dark:text-[#F5E3CD] outline-none focus:border-[#F91914]" />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">{t('city')}</label>
                  <input required placeholder="e.g. Mumbai" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm text-[#1a0a06] dark:text-[#F5E3CD] outline-none focus:border-[#F91914]" />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">{t('state')}</label>
                  <input required placeholder="e.g. Maharashtra" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm text-[#1a0a06] dark:text-[#F5E3CD] outline-none focus:border-[#F91914]" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">{t('pincode')}</label>
                  <input required maxLength={10} placeholder="e.g. 400001" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm text-[#1a0a06] dark:text-[#F5E3CD] outline-none focus:border-[#F91914]" />
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-lg p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#1a0a06] dark:text-[#F5E3CD]">{t('selectPayment')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'RAZORPAY', label: t('razorpay'), sub: t('razorpaySub'), icon: CreditCard },
                  { id: 'UPI', label: t('upi'), sub: t('upiSub'), icon: Smartphone },
                  { id: 'COD', label: t('cod'), sub: t('codSub'), icon: Banknote },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                        active
                          ? 'border-[#F91914] bg-[#F91914]/10 shadow-md'
                          : 'border-black/10 dark:border-white/10 hover:border-[#F91914]/40'
                      }`}
                    >
                      <Icon size={20} className={active ? 'text-[#F91914] mb-1.5' : 'text-[#6b4c3b] dark:text-[#F5E3CD]/60 mb-1.5'} />
                      <p className="text-sm font-bold text-[#1a0a06] dark:text-[#F5E3CD]">{opt.label}</p>
                      <p className="text-[11px] text-[#6b4c3b] dark:text-[#F5E3CD]/60">{opt.sub}</p>
                    </button>
                  );
                })}
              </div>
              {paymentMethod === 'UPI' && (
                <div>
                  <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">{t('enterUpiId')}</label>
                  <input required placeholder="yourname@okaxis" value={upiId} onChange={(e) => setUpiId(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#F91914]/40 text-sm text-[#1a0a06] dark:text-[#F5E3CD] outline-none" />
                </div>
              )}
            </div>
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-lg p-6 space-y-4 sticky top-24">
            <h2 className="text-lg font-bold text-[#1a0a06] dark:text-[#F5E3CD] mb-2">{t('orderSummary')}</h2>

            {/* Choose Discount Coupon (ZAIKA10, ZAIKA25, ZAIKA50) */}
            <div className="p-3.5 rounded-2xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/10 dark:border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1a0a06] dark:text-[#F5E3CD] flex items-center gap-1.5">
                  <Tag size={13} className="text-[#F91914]" /> Choose Discount Coupon
                </span>
                {appliedCoupon && (
                  <button type="button" onClick={removeCoupon} className="text-[11px] font-semibold text-[#F91914] hover:underline flex items-center gap-0.5">
                    <X size={12} /> Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {COUPON_OPTIONS.map((c) => {
                  const selected = appliedCoupon?.code === c.code;
                  return (
                    <button
                      type="button"
                      key={c.code}
                      onClick={() => applyCoupon(c.code)}
                      disabled={validatingCoupon}
                      className={`px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#F91914] text-white border-[#F91914] shadow-sm'
                          : 'bg-white dark:bg-[#24100c] text-[#1a0a06] dark:text-[#F5E3CD] border-[#1a0a06]/15 dark:border-white/15 hover:border-[#F91914]'
                      }`}
                    >
                      <span className="block text-[11px] font-extrabold">{c.code}</span>
                      <span className={`block text-[10px] font-semibold ${selected ? 'text-white/90' : 'text-[#F91914] dark:text-[#FFD750]'}`}>
                        {c.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#24100c] border border-[#1a0a06]/15 dark:border-white/15 text-xs font-semibold text-[#1a0a06] dark:text-[#F5E3CD] outline-none focus:border-[#F91914]"
                />
                <button
                  type="button"
                  onClick={() => applyCoupon(couponInput)}
                  disabled={validatingCoupon || !couponInput.trim()}
                  className="px-3.5 py-1.5 rounded-xl bg-[#1a0a06] hover:bg-[#F91914] text-white text-xs font-bold disabled:opacity-45 transition-colors"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>

              {appliedCoupon && (
                <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check size={13} /> {appliedCoupon.code} applied — saving &#8377;{appliedCoupon.discount.toFixed(2)}!
                </p>
              )}
            </div>

            <div className="space-y-2 text-sm border-b border-black/10 dark:border-white/10 pb-4">
              <div className="flex justify-between text-[#3a2318] dark:text-[#F5E3CD]/80">
                <span>{t('itemsCount', { count: cart.totalProducts })}</span>
                <span>&#8377;{Number(cart.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#3a2318] dark:text-[#F5E3CD]/80">
                <span>{t('delivery')}</span>
                <span>{cart.shipping > 0 ? `₹${Number(cart.shipping).toFixed(2)}` : t('free')}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>-&#8377;{appliedCoupon.discount.toFixed(2)}</span>
                </div>
              )}
            </div>
            <div className="flex justify-between items-center text-xl font-black py-2">
              <span>{t('payableTotal')}</span>
              <span className="text-[#F91914] dark:text-[#FFD750]">&#8377;{payableAmount.toFixed(2)}</span>
            </div>
            <button type="submit" disabled={processing} className="w-full py-4 rounded-2xl bg-[#F91914] hover:bg-[#1a0a06] dark:hover:bg-[#ff6b35] text-[#F5E3CD] font-bold text-base shadow-xl flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50">
              {processing ? <><Loader2 size={18} className="animate-spin" /> {t('processing')}</> : (
                <><span>{paymentMethod === 'COD' ? t('placeCodOrder') : t('payAmount', { amount: payableAmount.toFixed(2) })}</span><ArrowRight size={18} /></>
              )}
            </button>
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/60 pt-2">
              <ShieldCheck size={14} className="text-emerald-600" /> {t('instantInvoice')}
            </div>
          </div>
        </form>
      </main>
      <CravFooter />
    </div>
  );
};

export default CheckoutPage;
