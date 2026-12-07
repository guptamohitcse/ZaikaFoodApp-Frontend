import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, Minus, Star, RotateCcw, WifiOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatINR } from '../../utils/formatPrice';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import Navbar from '../../components/zaika/Navbar';
import CartDrawer from './CartDrawer';
import ZaikaAuthModal from '../auth/components/ZaikaAuthModal';

export const MenuPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { isOnline } = useNetworkStatus();

  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const category = searchParams.get('category') || 'all';
  const vegParam = searchParams.get('veg') || '';
  const spice = searchParams.get('spice') || '';
  const sort = searchParams.get('sort') || 'popular';
  const urlQ = searchParams.get('q') || '';
  const pageSize = Number(searchParams.get('size') || 12);

  const [searchInput, setSearchInput] = useState(urlQ);

  // Debounce search query -> URL param
  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (searchInput.trim()) next.set('q', searchInput.trim());
      else next.delete('q');
      setSearchParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'all') next.delete(key);
    else next.set(key, val);
    setSearchParams(next, { replace: true });
  };

  const { data: categories = [] } = useQuery({
    queryKey: ['catalog-categories'],
    queryFn: async () => (await api.get('/api/catalog/categories')).data?.data || [],
  });

  const {
    data: productPage,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['catalog-products', category, vegParam, spice, sort, urlQ, pageSize],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.set('category', category);
      if (vegParam === 'true' || vegParam === 'false') params.set('veg', vegParam);
      if (spice) params.set('spice', spice);
      if (sort) params.set('sort', sort);
      if (urlQ) params.set('q', urlQ);
      params.set('page', '0');
      params.set('size', String(pageSize));
      return (await api.get(`/api/products?${params.toString()}`)).data?.data;
    },
  });

  const { data: cartData } = useQuery({
    queryKey: ['catalog-cart'],
    queryFn: async () => (await api.get('/api/cart')).data?.data,
  });

  const { data: realRatings = [] } = useQuery({
    queryKey: ['menu-real-ratings'],
    queryFn: async () => {
      try {
        return (await api.get('/api/ratings/all')).data?.data || [];
      } catch {
        return [];
      }
    },
  });

  const topRatings = [...realRatings].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 3);
  const recentRatings = realRatings.slice(0, 3);

  const cartItemsByProduct = {};
  (cartData?.items || []).forEach((item) => {
    cartItemsByProduct[item.productId] = item;
  });

  const handleAdd = async (product) => {
    if (!isOnline) {
      toast.error('You are offline. Reconnect to update your cart.');
      return;
    }
    try {
      await api.post('/api/cart/items', { productId: product.id, quantity: 1 });
      queryClient.invalidateQueries({ queryKey: ['catalog-cart'] });
      toast.success(`Added ${product.name}`);
    } catch (err) {
      toast.error(err.customMessage || 'Could not add item');
    }
  };

  const handleStep = async (cartItem, delta) => {
    if (!isOnline) return;
    try {
      await api.patch(`/api/cart/items/${cartItem.id}`, {
        quantity: Math.max(0, cartItem.quantity + delta),
      });
      queryClient.invalidateQueries({ queryKey: ['catalog-cart'] });
    } catch (err) {
      toast.error(err.customMessage || 'Could not update quantity');
    }
  };

  const items = productPage?.items || [];

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-24 pb-20 text-white">
      <Navbar
        cartCount={cartData?.totalItems || 0}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      {!isOnline && (
        <div className="border-b border-[#F26B0F]/30 bg-[#F26B0F]/10 px-5 py-2.5 text-center font-body text-xs text-[#F26B0F]">
          <WifiOff className="mr-1.5 inline h-4 w-4" strokeWidth={1.5} />
          You’re offline, showing saved menu.
        </div>
      )}

      {/* Sticky Category & Filter Bar */}
      <div className="sticky top-[68px] z-30 border-b border-white/[0.08] bg-[#0A0A0A]/95 py-4">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Menu categories" className="flex flex-wrap gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={category === 'all'}
              onClick={() => updateParam('category', 'all')}
              className={`h-10 rounded-pill px-4 font-body text-xs font-semibold transition-colors ${
                category === 'all'
                  ? 'bg-[#F26B0F] text-black'
                  : 'border border-white/[0.08] bg-[#141414] text-[#A1A1A1] hover:text-white'
              }`}
            >
              All dishes
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.slug}
                onClick={() => updateParam('category', cat.slug)}
                className={`h-10 rounded-pill px-4 font-body text-xs font-semibold transition-colors ${
                  category === cat.slug
                    ? 'bg-[#F26B0F] text-black'
                    : 'border border-white/[0.08] bg-[#141414] text-[#A1A1A1] hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1A1]" strokeWidth={1.5} />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search dishes..."
                aria-label="Search menu"
                className="h-10 w-full rounded-pill border border-white/[0.08] bg-[#141414] pl-10 pr-4 font-body text-xs text-white placeholder-[#A1A1A1]"
              />
            </div>

            <select
              value={vegParam}
              onChange={(e) => updateParam('veg', e.target.value)}
              aria-label="Dietary filter"
              className="h-10 rounded-pill border border-white/[0.08] bg-[#141414] px-3.5 font-body text-xs text-white"
            >
              <option value="">All diets</option>
              <option value="true">Veg only</option>
              <option value="false">Non-veg</option>
            </select>

            <select
              value={spice}
              onChange={(e) => updateParam('spice', e.target.value)}
              aria-label="Spice level"
              className="h-10 rounded-pill border border-white/[0.08] bg-[#141414] px-3.5 font-body text-xs text-white"
            >
              <option value="">Any spice</option>
              <option value="MILD">Mild</option>
              <option value="MEDIUM">Medium</option>
              <option value="HOT">Hot</option>
            </select>

            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort dishes"
              className="h-10 rounded-pill border border-white/[0.08] bg-[#141414] px-3.5 font-body text-xs text-white"
            >
              <option value="popular">Popular</option>
              <option value="rating">Top rated</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1280px] px-5 pt-10 sm:px-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="zaika-card h-[420px] animate-pulse p-5" />
            ))}
          </div>
        ) : isError ? (
          <div className="zaika-card p-12 text-center">
            <p className="font-body text-sm text-[#A1A1A1]">Could not load the menu right now.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-pill bg-[#F26B0F] px-5 font-body text-xs font-semibold text-black"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} /> Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="zaika-card p-12 text-center">
            <h2 className="font-display text-2xl font-bold">No dishes matched</h2>
            <p className="mt-2 font-body text-sm text-[#A1A1A1]">
              Try clearing your search or switching back to All dishes.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((product) => {
                const inCart = cartItemsByProduct[product.id];
                const outOfStock = !product.available || product.stockQty <= 0;
                return (
                  <article key={product.id} className="zaika-card flex flex-col overflow-hidden">
                    <Link to={`/menu/${product.slug}`} className="block aspect-[4/5] overflow-hidden bg-[#141414]">
                      <img
                        src={product.primaryImageUrl}
                        alt={product.name}
                        width={400}
                        height={500}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 ease-zaika hover:scale-105"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            aria-label={product.veg ? 'Vegetarian' : 'Non-vegetarian'}
                            className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border ${
                              product.veg ? 'border-green-500' : 'border-red-500'
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                product.veg ? 'bg-green-500' : 'bg-red-500'
                              }`}
                            />
                          </span>
                          <span className="tabular-nums flex items-center gap-1 font-body text-xs text-[#A1A1A1]">
                            <Star className="h-3.5 w-3.5 fill-[#F26B0F] text-[#F26B0F]" strokeWidth={1.5} />
                            {product.ratingAvg} ({product.ratingCount})
                          </span>
                        </div>
                        <Link to={`/menu/${product.slug}`}>
                          <h3 className="mt-2.5 font-display text-xl font-bold text-white hover:text-[#F26B0F]">
                            {product.name}
                          </h3>
                        </Link>
                        <p className="mt-1 line-clamp-2 font-body text-xs text-[#A1A1A1]">
                          {product.shortDescriptor}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
                        <div>
                          <span className="tabular-nums font-display text-xl font-bold text-white">
                            {formatINR(product.price)}
                          </span>
                          {product.compareAtPrice && (
                            <span className="tabular-nums ml-2 font-body text-xs text-[#A1A1A1] line-through">
                              {formatINR(product.compareAtPrice)}
                            </span>
                          )}
                        </div>

                        {outOfStock ? (
                          <span className="rounded-pill border border-white/[0.08] px-4 py-2 font-body text-xs text-[#A1A1A1]">
                            Out of stock
                          </span>
                        ) : inCart ? (
                          <div className="flex h-10 items-center gap-2 rounded-pill border border-[#F26B0F] bg-[#0A0A0A] px-2">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => handleStep(inCart, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-white hover:bg-white/10"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                            <span className="tabular-nums min-w-[18px] text-center font-body text-xs font-bold">
                              {inCart.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => handleStep(inCart, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#F26B0F] hover:bg-white/10"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!isOnline}
                            onClick={() => handleAdd(product)}
                            className="h-10 rounded-pill bg-[#F26B0F] px-5 font-body text-xs font-semibold text-black transition-colors hover:bg-[#FF7F1F] disabled:opacity-50"
                          >
                            Add
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {productPage?.hasMore && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => updateParam('size', String(pageSize + 12))}
                  className="h-11 rounded-pill border border-white/[0.08] bg-[#141414] px-7 font-body text-xs font-semibold text-white hover:border-[#F26B0F]"
                >
                  Load more dishes
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <ZaikaAuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />

      {/* Real Guest Feedback: Top & Recent */}
      <section className="mx-auto mt-16 max-w-[1280px] border-t border-white/[0.08] px-5 pt-12 sm:px-8">
        <h2 className="font-display text-3xl font-bold text-white">Top &amp; recent feedback</h2>
        {realRatings.length === 0 ? (
          <p className="mt-3 font-body text-sm text-[#A1A1A1]">
            No customer ratings yet — order a dish and share your feedback from Orders.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 font-display text-lg font-bold text-[#ffb703]">Top rated</h3>
              <div className="space-y-3">
                {topRatings.map((r, i) => (
                  <div key={r.id || i} className="zaika-card p-4">
                    <div className="flex items-center justify-between text-xs">
                      <strong className="font-display text-sm">{r.productName || 'Zaika Dish'}</strong>
                      <span className="text-[#ffb703]">{r.rating}/5 ★</span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#A1A1A1]">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="mb-3 font-display text-lg font-bold text-[#ffb703]">Recent feedback</h3>
              <div className="space-y-3">
                {recentRatings.map((r, i) => (
                  <div key={r.id || i} className="zaika-card p-4">
                    <div className="flex items-center justify-between text-xs">
                      <strong className="font-display text-sm">{r.productName || 'Zaika Dish'}</strong>
                      <span className="text-[#ffb703]">{r.rating}/5 ★</span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#A1A1A1]">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default MenuPage;
