import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header } from '../../../components/common/Header';
import CravFooter from '../../../components/visual/CravFooter';
import { useCart } from '../../../context/CartContext';
import { useTranslation } from 'react-i18next';
import { translateProductName } from '../../../i18n/foodTranslations';
import { Plus, Minus, Trash2, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';

export const CartPage = () => {
  const { cart, loading, fetchCart, updateQuantity, removeFromCart, cartCount } = useCart();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const items = cart?.items || [];
  const isEmpty = items.length === 0;

  if (loading && !cart) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5E3CD] dark:bg-[#140806] text-[#1a0a06] dark:text-[#F5E3CD] transition-colors">
        <Header cartCount={cartCount} />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#F91914] border-t-transparent rounded-full animate-spin" />
        </div>
        <CravFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5E3CD] dark:bg-[#140806] text-[#1a0a06] dark:text-[#F5E3CD] transition-colors">
      <Header cartCount={cartCount} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F91914] dark:text-[#FFD750] tracking-tight mb-8">
          {t('shoppingCart')}
        </h1>

        {isEmpty ? (
          <div className="rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-lg p-12 text-center max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#F91914]/10 dark:bg-white/5 flex items-center justify-center mx-auto mb-4 text-[#F91914] dark:text-[#FFD750]">
              <ShoppingBag size={32} />
            </div>
            <h2 className="text-xl font-bold text-[#1a0a06] dark:text-[#F5E3CD] mb-2">{t('cartEmpty')}</h2>
            <p className="text-sm text-[#6b4c3b] dark:text-[#F5E3CD]/70 mb-6">{t('cartEmptySub')}</p>
            <Link to="/customerhome" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F91914] hover:bg-[#1a0a06] text-[#F5E3CD] font-bold text-sm shadow-lg transition-colors">
              {t('exploreMenu')} <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => {
                const displayName = translateProductName(item.name, i18n.language);
                return (
                  <div key={item.productId} className="rounded-2xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-md p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <img
                        src={item.imageUrl || '/images/food-placeholder.svg'}
                        alt={displayName}
                        onError={(e) => { e.currentTarget.src = '/images/food-placeholder.svg'; }}
                        className="w-20 h-20 rounded-xl object-cover bg-[#F5E3CD] dark:bg-black/40 flex-shrink-0"
                      />
                      <div>
                        <h3 className="font-bold text-base text-[#1a0a06] dark:text-[#F5E3CD]">{displayName}</h3>
                        <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/65">{t('unit')}: &#8377;{Number(item.unitPrice).toFixed(2)}</p>
                        <p className="text-sm font-bold text-[#F91914] dark:text-[#FFD750] mt-1">{t('total')}: &#8377;{Number(item.itemTotal).toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 bg-[#fdf6f0] dark:bg-black/40 border border-[#1a0a06]/15 dark:border-white/15 rounded-xl p-1">
                        <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="w-8 h-8 rounded-lg bg-white dark:bg-white/5 hover:bg-[#F91914]/15 dark:hover:bg-white/15 flex items-center justify-center transition-colors"><Minus size={14} /></button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="w-8 h-8 rounded-lg bg-white dark:bg-white/5 hover:bg-[#F91914]/15 dark:hover:bg-white/15 flex items-center justify-center transition-colors"><Plus size={14} /></button>
                      </div>
                      <button onClick={() => removeFromCart(item.productId)} className="p-2 rounded-lg text-red-500 hover:bg-red-500/15 transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-lg p-6 space-y-4 sticky top-24">
              <h2 className="text-lg font-bold text-[#1a0a06] dark:text-[#F5E3CD]">{t('orderSummary')}</h2>
              <div className="space-y-2 text-sm border-b border-black/10 dark:border-white/10 pb-4">
                <div className="flex justify-between text-[#3a2318] dark:text-[#F5E3CD]/80">
                  <span>{t('subtotalItems', { count: cart.totalProducts })}</span>
                  <span>&#8377;{Number(cart.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#3a2318] dark:text-[#F5E3CD]/80">
                  <span>{t('delivery')}</span>
                  <span className={cart.shipping > 0 ? 'text-[#1a0a06] dark:text-white' : 'text-emerald-600 dark:text-emerald-400 font-bold'}>
                    {cart.shipping > 0 ? `\u20B9${Number(cart.shipping).toFixed(2)}` : t('free')}
                  </span>
                </div>
                {cart.shipping > 0 && (
                  <p className="text-xs text-[#F91914] dark:text-[#FFD750]">
                    {t('addMoreFreeDelivery', { amount: (499 - cart.subtotal).toFixed(2) })}
                  </p>
                )}
              </div>
              <div className="flex justify-between items-center text-xl font-black text-[#1a0a06] dark:text-[#F5E3CD]">
                <span>{t('total')}</span>
                <span className="text-[#F91914] dark:text-[#FFD750]">&#8377;{Number(cart.total).toFixed(2)}</span>
              </div>
              <button onClick={() => navigate('/checkout')} className="w-full py-3.5 rounded-2xl bg-[#F91914] hover:bg-[#1a0a06] dark:hover:bg-[#ff6b35] text-[#F5E3CD] font-bold shadow-xl flex items-center justify-center gap-2 transition-colors active:scale-95">
                {t('proceedCheckout')} <ArrowRight size={16} />
              </button>
              <div className="flex items-center gap-2 text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/60 justify-center">
                <ShieldCheck size={13} className="text-emerald-500" /> {t('secureCheckout')}
              </div>
            </div>
          </div>
        )}
      </main>
      <CravFooter />
    </div>
  );
};

export default CartPage;
