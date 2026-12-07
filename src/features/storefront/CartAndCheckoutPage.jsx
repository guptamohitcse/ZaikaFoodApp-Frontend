import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Minus, Trash2, ArrowUpRight, WifiOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatINR } from '../../utils/formatPrice';
import { useAuth } from '../../context/AuthContext';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import Navbar from '../../components/zaika/Navbar';
import ZaikaAuthModal from '../auth/components/ZaikaAuthModal';

export const CartAndCheckoutPage = ({ mode = 'cart' }) => {
  const { isAuthenticated, user } = useAuth();
  const { isOnline } = useNetworkStatus();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    recipientName: user?.fullName || '',
    phone: user?.phone || '+91 ',
    line1: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '',
    isDefault: true,
  });

  const { data: cart, isLoading } = useQuery({
    queryKey: ['catalog-cart', appliedCoupon],
    queryFn: async () =>
      (await api.get(`/api/cart${appliedCoupon ? `?coupon=${encodeURIComponent(appliedCoupon)}` : ''}`)).data?.data,
  });

  const { data: addresses = [] } = useQuery({
    queryKey: ['user-addresses'],
    enabled: isAuthenticated,
    queryFn: async () => (await api.get('/api/addresses')).data?.data || [],
  });

  const activeAddressId = selectedAddressId || addresses[0]?.id || null;

  const updateQty = async (itemId, qty) => {
    await api.patch(`/api/cart/items/${itemId}`, { quantity: Math.max(0, qty) });
    queryClient.invalidateQueries({ queryKey: ['catalog-cart'] });
  };

  const removeItem = async (itemId) => {
    await api.delete(`/api/cart/items/${itemId}`);
    queryClient.invalidateQueries({ queryKey: ['catalog-cart'] });
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/addresses', newAddr);
      queryClient.invalidateQueries({ queryKey: ['user-addresses'] });
      setSelectedAddressId(res.data?.data?.id);
      toast.success('Address saved.');
    } catch (err) {
      toast.error(err.customMessage || 'Check address fields');
    }
  };

  const handlePlaceOrder = async () => {
    if (!isOnline) {
      toast.error('You are offline. Reconnect to place your order.');
      return;
    }
    if (!isAuthenticated) {
      setAuthOpen(true);
      return;
    }
    if (!activeAddressId) {
      toast.error('Please add and select a delivery address.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/api/checkout/place-order', {
        addressId: activeAddressId,
        paymentMethod,
        couponCode: appliedCoupon || null,
        notes,
      });
      const order = res.data?.data;
      queryClient.invalidateQueries({ queryKey: ['catalog-cart'] });

      if (paymentMethod === 'RAZORPAY' && window.Razorpay && order?.razorpayOrderId && !order.razorpayOrderId.startsWith('order_test_')) {
        const rzp = new window.Razorpay({
          key: order.razorpayKeyId,
          amount: Math.round(Number(order.pricing.totalAmount) * 100),
          currency: 'INR',
          name: 'Zaika',
          description: `Order ${order.orderNumber}`,
          order_id: order.razorpayOrderId,
          handler: async (resp) => {
            await api.post('/api/checkout/verify-razorpay', {
              orderNumber: order.orderNumber,
              razorpayOrderId: resp.razorpay_order_id,
              razorpayPaymentId: resp.razorpay_payment_id,
              razorpaySignature: resp.razorpay_signature,
            });
            toast.success('Payment verified! Order confirmed.');
            navigate(`/orders/${order.orderNumber}`);
          },
        });
        rzp.open();
      } else {
        toast.success(`Order ${order.orderNumber} placed!`);
        navigate(`/orders/${order.orderNumber}`);
      }
    } catch (err) {
      toast.error(err.customMessage || 'Could not place order');
    } finally {
      setSubmitting(false);
    }
  };

  const items = cart?.items || [];
  const pricing = cart?.pricing;

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-28 pb-20 text-white">
      <Navbar cartCount={cart?.totalItems || 0} onOpenAuth={() => setAuthOpen(true)} />

      <main className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <h1 className="font-display text-4xl font-bold">
          {mode === 'checkout' ? 'Checkout' : 'Your cart'}
        </h1>

        {!isOnline && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#F26B0F]/40 bg-[#F26B0F]/10 p-3.5 font-body text-xs text-[#F26B0F]">
            <WifiOff className="h-4 w-4" strokeWidth={1.5} />
            You’re offline. Checkout and cart updates are paused until you reconnect.
          </div>
        )}

        {isLoading ? (
          <div className="zaika-card mt-8 h-64 animate-pulse" />
        ) : items.length === 0 ? (
          <div className="zaika-card mt-8 p-12 text-center">
            <h2 className="font-display text-2xl font-bold">Your cart is empty</h2>
            <p className="mt-2 font-body text-sm text-[#A1A1A1]">Browse our wood-fired menu to add dishes.</p>
            <Link to="/menu" className="zaika-pill-btn mt-6 px-6 py-3 text-sm">
              <span>Explore menu</span>
              <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              {/* Cart items */}
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="zaika-card flex items-center gap-4 p-4">
                    <img src={item.imageUrl} alt={item.productName} width={88} height={88} className="h-20 w-20 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-bold">{item.productName}</h3>
                      {item.variantName && <p className="font-body text-xs text-[#A1A1A1]">{item.variantName}</p>}
                      <div className="mt-2 flex items-center gap-3">
                        <div className="flex items-center gap-2 rounded-pill border border-white/[0.08] bg-[#0A0A0A] px-2.5 py-1">
                          <button type="button" onClick={() => updateQty(item.id, item.quantity - 1)} aria-label="Decrease">
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <span className="tabular-nums text-xs font-bold">{item.quantity}</span>
                          <button type="button" onClick={() => updateQty(item.id, item.quantity + 1)} aria-label="Increase">
                            <Plus className="h-3.5 w-3.5 text-[#F26B0F]" strokeWidth={1.5} />
                          </button>
                        </div>
                        <button type="button" onClick={() => removeItem(item.id)} aria-label="Remove item" className="text-[#A1A1A1] hover:text-white">
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                    <div className="tabular-nums font-display text-lg font-bold text-[#F26B0F]">
                      {formatINR(item.lineTotal)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Address Book & Payment */}
              {isAuthenticated && (
                <div className="zaika-card p-6 space-y-5">
                  <h2 className="font-display text-2xl font-bold">Delivery address</h2>
                  {addresses.length > 0 && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {addresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => setSelectedAddressId(addr.id)}
                          className={`rounded-xl border p-4 text-left font-body text-xs ${
                            activeAddressId === addr.id
                              ? 'border-[#F26B0F] bg-[#F26B0F]/10'
                              : 'border-white/[0.08] bg-[#0A0A0A]'
                          }`}
                        >
                          <div className="font-display text-sm font-bold text-white">{addr.label} · {addr.recipientName}</div>
                          <div className="mt-1 text-[#A1A1A1]">{addr.line1}, {addr.city} {addr.pincode}</div>
                        </button>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleSaveAddress} className="grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
                    <input type="text" required placeholder="Recipient name" value={newAddr.recipientName} onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })} className="h-10 rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3 text-xs" />
                    <input type="text" required placeholder="Phone (+91...)" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="h-10 rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3 text-xs" />
                    <input type="text" required placeholder="Street / Flat" value={newAddr.line1} onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })} className="h-10 rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3 text-xs sm:col-span-2" />
                    <input type="text" required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="h-10 rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3 text-xs" />
                    <input type="text" required maxLength={6} placeholder="6-digit Pincode" value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} className="h-10 rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3 text-xs" />
                    <button type="submit" className="h-10 rounded-pill border border-white/[0.08] bg-[#0A0A0A] px-4 font-body text-xs font-semibold hover:border-[#F26B0F] sm:col-span-2">
                      Save new address
                    </button>
                  </form>

                  <div className="border-t border-white/[0.08] pt-4">
                    <h3 className="font-display text-lg font-bold">Payment method</h3>
                    <div className="mt-3 flex gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('RAZORPAY')}
                        className={`h-10 rounded-pill px-5 font-body text-xs font-semibold ${
                          paymentMethod === 'RAZORPAY' ? 'bg-[#F26B0F] text-black' : 'border border-white/[0.08] bg-[#0A0A0A]'
                        }`}
                      >
                        Razorpay (UPI / Card)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('COD')}
                        className={`h-10 rounded-pill px-5 font-body text-xs font-semibold ${
                          paymentMethod === 'COD' ? 'bg-[#F26B0F] text-black' : 'border border-white/[0.08] bg-[#0A0A0A]'
                        }`}
                      >
                        Cash on delivery
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Summary */}
            <aside className="lg:col-span-4">
              <div className="zaika-card sticky top-28 p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold">Bill summary</h2>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Coupon (ZAIKA20 / FIRST50)"
                    className="h-10 flex-1 rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3 font-body text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(coupon.trim())}
                    className="h-10 rounded-xl border border-white/[0.08] px-4 font-body text-xs font-semibold hover:border-[#F26B0F]"
                  >
                    Apply
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Kitchen notes (e.g. extra crisp crust)"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] p-3 font-body text-xs"
                />

                {pricing && (
                  <div className="space-y-2 border-t border-white/[0.08] pt-4 font-body text-xs">
                    <div className="flex justify-between"><span className="text-[#A1A1A1]">Subtotal</span><span className="tabular-nums">{formatINR(pricing.subtotal)}</span></div>
                    <div className="flex justify-between"><span className="text-[#A1A1A1]">GST (5%)</span><span className="tabular-nums">{formatINR(pricing.gstAmount)}</span></div>
                    <div className="flex justify-between"><span className="text-[#A1A1A1]">Delivery fee</span><span className="tabular-nums">{Number(pricing.deliveryFee) === 0 ? 'Free' : formatINR(pricing.deliveryFee)}</span></div>
                    {Number(pricing.discountAmount) > 0 && (
                      <div className="flex justify-between text-[#F26B0F]"><span>Discount ({pricing.couponCode})</span><span className="tabular-nums">-{formatINR(pricing.discountAmount)}</span></div>
                    )}
                    <div className="flex justify-between border-t border-white/[0.08] pt-3 font-display text-xl font-bold">
                      <span>Total</span>
                      <span className="tabular-nums text-[#F26B0F]">{formatINR(pricing.totalAmount)}</span>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={submitting || !isOnline}
                  onClick={handlePlaceOrder}
                  className="zaika-pill-btn h-12 w-full justify-between px-5 text-sm"
                >
                  <span>{submitting ? 'Placing order...' : isAuthenticated ? 'Place order' : 'Sign in to checkout'}</span>
                  <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>

      <ZaikaAuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
};

export default CartAndCheckoutPage;
