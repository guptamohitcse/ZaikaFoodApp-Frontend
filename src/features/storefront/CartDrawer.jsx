import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Plus, Minus, Trash2, ArrowUpRight } from 'lucide-react';
import api from '../../services/api';
import { formatINR } from '../../utils/formatPrice';

export const CartDrawer = ({ isOpen, onClose }) => {
  const queryClient = useQueryClient();
  const { data: cart } = useQuery({
    queryKey: ['catalog-cart'],
    queryFn: async () => (await api.get('/api/cart')).data?.data,
  });

  if (!isOpen) return null;

  const updateQty = async (itemId, qty) => {
    await api.patch(`/api/cart/items/${itemId}`, { quantity: Math.max(0, qty) });
    queryClient.invalidateQueries({ queryKey: ['catalog-cart'] });
  };

  const removeItem = async (itemId) => {
    await api.delete(`/api/cart/items/${itemId}`);
    queryClient.invalidateQueries({ queryKey: ['catalog-cart'] });
  };

  const items = cart?.items || [];

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-white/[0.08] bg-[#141414] p-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <h2 className="font-display text-2xl font-bold">Your bag ({cart?.totalItems || 0})</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.08] bg-[#0A0A0A]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto py-5">
          {items.length === 0 ? (
            <p className="font-body text-sm text-[#A1A1A1]">Your bag is empty.</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-3 rounded-card border border-white/[0.08] bg-[#0A0A0A] p-3.5">
                <img src={item.imageUrl} alt={item.productName} width={64} height={64} className="h-16 w-16 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-display text-sm font-bold">{item.productName}</h3>
                    <button type="button" onClick={() => removeItem(item.id)} aria-label="Remove item" className="text-[#A1A1A1] hover:text-white">
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                  {item.variantName && <p className="font-body text-[11px] text-[#A1A1A1]">{item.variantName}</p>}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-2 rounded-pill border border-white/[0.08] px-2 py-0.5">
                      <button type="button" onClick={() => updateQty(item.id, item.quantity - 1)} aria-label="Decrease">
                        <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <span className="tabular-nums text-xs font-bold">{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item.id, item.quantity + 1)} aria-label="Increase">
                        <Plus className="h-3.5 w-3.5 text-[#F26B0F]" strokeWidth={1.5} />
                      </button>
                    </div>
                    <span className="tabular-nums font-body text-xs font-semibold text-[#F26B0F]">
                      {formatINR(item.lineTotal)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-white/[0.08] pt-4 space-y-3">
            <div className="flex justify-between font-body text-sm">
              <span className="text-[#A1A1A1]">Total (incl. GST &amp; delivery)</span>
              <span className="tabular-nums font-display text-xl font-bold text-[#F26B0F]">
                {formatINR(cart?.pricing?.totalAmount || 0)}
              </span>
            </div>
            <Link
              to="/checkout"
              onClick={onClose}
              className="zaika-pill-btn h-12 w-full justify-between px-5 text-sm"
            >
              <span>Proceed to checkout</span>
              <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
