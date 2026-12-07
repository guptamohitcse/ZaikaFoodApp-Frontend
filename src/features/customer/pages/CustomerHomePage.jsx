import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Flame, Bike, Search, X, Leaf, ChevronLeft, ChevronRight, Star, Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import { Header } from '../../../components/common/Header';
import { CategoryNavigation } from '../components/CategoryNavigation';
import { ProductList } from '../components/ProductList';
import { FoodRatingModal } from '../components/FoodRatingModal';
import CravFooter from '../../../components/visual/CravFooter';
import InteractiveBurgerStack from '../../../components/visual/InteractiveBurgerStack';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { translateProductName } from '../../../i18n/foodTranslations';
import { formatINR } from '../../../utils/formatPrice';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import './CustomerHomePage.css';

const ITEMS_PER_PAGE = 8;

const AD_CARDS = [
  { bg: 'linear-gradient(135deg,#fff5eb,#ffe2cc)', tag: '20% OFF · ZAIKA20', title: 'Wood-Fired Pizzas', sub: 'Orders above ₹399', img: '/images/products/pizza-1.webp' },
  { bg: 'linear-gradient(135deg,#fff0f0,#ffd6d6)', tag: 'FLAT ₹50 · FIRST50', title: 'Double Smash Burgers', sub: 'Orders above ₹299', img: '/images/products/burger-1.webp' },
  { bg: 'linear-gradient(135deg,#f4fff0,#dcf8d4)', tag: 'CHEF SPECIAL', title: 'Royal Dum Biryani', sub: 'Served hot with raita', img: '/images/products/biryani-1.webp' },
  { bg: 'linear-gradient(135deg,#fffbeb,#fef08a)', tag: '28 MIN EXPRESS', title: 'Coastal Prawn Pasta', sub: 'Fresh from the kitchen', img: '/images/products/dish-113-prawn-garlic-spaghetti.jpg' },
];

export const CustomerHomePage = () => {
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState('all');
  const [hotOnly, setHotOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [recentRatings, setRecentRatings] = useState([]);
  const [adTick, setAdTick] = useState(0);
  const [ratingModalProduct, setRatingModalProduct] = useState(null);

  const [bookOpen, setBookOpen] = useState(false);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [reserve, setReserve] = useState({
    location: 'Indiranagar Flagship',
    guests: '2 Guests',
    date: '',
    time: '20:00',
  });

  const menuRef = useRef(null);
  const { cartCount, addToCart } = useCart();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const id = setInterval(() => setAdTick((v) => v + 1), 2400);
    const onOpenBook = () => setBookOpen(true);
    window.addEventListener('zaika:open-book-table', onOpenBook);
    return () => {
      clearInterval(id);
      window.removeEventListener('zaika:open-book-table', onOpenBook);
    };
  }, []);

  useEffect(() => {
    api.get('/api/categories')
      .then((res) => {
        if (res.data?.success && res.data.data?.length > 0) {
          setCategories(['All', ...res.data.data]);
        }
      })
      .catch(() => {});
  }, []);

  const loadRecentRatings = () => {
    api.get('/api/ratings/all')
      .then((res) => {
        if (res.data?.success) setRecentRatings(res.data.data || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadRecentRatings();
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const url =
          selectedCategory && selectedCategory !== 'All'
            ? `/api/legacy/products?category=${encodeURIComponent(selectedCategory)}`
            : '/api/legacy/products';
        const res = await api.get(url);
        if (res.data?.success) {
          setProducts(res.data.data?.products || []);
        }
      } catch {
        toast.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, [selectedCategory]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, dietFilter, hotOnly]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (hotOnly && !p.hotItem) return false;
      if (dietFilter === 'veg' && !p.veg) return false;
      if (dietFilter === 'nonveg' && p.veg) return false;
      if (q) {
        const enName = (p.name || '').toLowerCase();
        const trName = translateProductName(p.name || '', i18n.language).toLowerCase();
        return enName.includes(q) || trName.includes(q);
      }
      return true;
    });
  }, [products, searchQuery, dietFilter, hotOnly, i18n.language]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const topRatings = useMemo(
    () => [...recentRatings].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 3),
    [recentRatings]
  );

  const handleAddToCart = async (product) => {
    setAddingId(product.id);
    try {
      await addToCart(product.id);
    } finally {
      setTimeout(() => setAddingId(null), 500);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
    menuRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setBookingBusy(true);
    try {
      const res = await api.post('/api/reservations', reserve);
      toast.success(res.data?.message || 'Table reserved! Confirmation email sent.');
      setBookOpen(false);
    } catch (err) {
      toast.error(err.customMessage || 'Could not confirm reservation');
    } finally {
      setBookingBusy(false);
    }
  };

  return (
    <div className="chp-crav-root">
      <Header cartCount={cartCount} onBookTable={() => setBookOpen(true)} />

      <main className="chp-crav-main">
        {/* Classic Zaika Hero */}
        <section className="chp-crav-hero">
          <div className="chp-crav-hero-grid">
            <div className="chp-crav-hero-inner">
              <span className="chp-crav-pill">
                WELCOME BACK, {(user?.fullName || user?.username || 'FOODIE').toUpperCase()}
              </span>
              <h1 className="chp-crav-title">
                Taste That <span>Stays</span> With You
              </h1>
              <p className="chp-crav-sub">
                Craving sizzling smash burgers, wood-fired pizzas, or royal dum biryani? Everything is made fresh to order.
              </p>
              <div className="chp-crav-stats">
                <div className="chp-crav-stat">
                  <span className="chp-crav-stat-val">1L+</span>
                  <span className="chp-crav-stat-lbl">{t('happyBites') || 'Happy Bites'}</span>
                </div>
                <div className="chp-crav-stat">
                  <span className="chp-crav-stat-val">28 min</span>
                  <span className="chp-crav-stat-lbl">{t('avgDelivery') || 'Avg Delivery'}</span>
                </div>
                <div className="chp-crav-stat">
                  <span className="chp-crav-stat-val">4.8 / 5</span>
                  <span className="chp-crav-stat-lbl">{t('ratingLabel') || 'Rating'}</span>
                </div>
              </div>
            </div>

            <div className="chp-crav-hero-visual">
              <img src="/images/ingredients/lettuce.png" alt="" className="chp-hero-float chp-hf-1" />
              <img src="/images/ingredients/tomato.png" alt="" className="chp-hero-float chp-hf-2" />
              <img src="/images/ingredients/cheese.png" alt="" className="chp-hero-float chp-hf-3" />
              <img src="/images/ingredients/patty.png" alt="" className="chp-hero-float chp-hf-4" />
              <InteractiveBurgerStack imgClassName="chp-hero-burger" alt="Zaika Signature Burger" />
            </div>
          </div>

          <svg className="chp-crav-wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0,32 C360,72 1080,0 1440,38 L1440,70 L0,70 Z" fill="#F5E3CD" />
          </svg>
        </section>

        {/* Classic Moving Promotional Ads Strip */}
        <section className="chp-ads-marquee" aria-label="Promotional offers">
          <div className="chp-ads-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="chp-ads-group">
                {AD_CARDS.map((ad, idx) => (
                  <div
                    key={`${dup}-${idx}`}
                    style={{ background: ad.bg }}
                    onClick={() => {
                      navigator.clipboard?.writeText(ad.tag.includes('ZAIKA20') ? 'ZAIKA20' : 'FIRST50');
                      toast.success(`${ad.title} selected!`);
                    }}
                    className="chp-ad-card text-[#1a0a06]"
                  >
                    <div key={adTick} className="chp-ad-text-swap min-w-0">
                      <span className="inline-block rounded-full bg-[#F91914] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        {ad.tag}
                      </span>
                      <div className="mt-1 truncate font-display text-sm font-extrabold">{ad.title}</div>
                      <div className="text-[11px] font-semibold text-[#6b4c3b]">{ad.sub}</div>
                    </div>
                    <img
                      src={ad.img}
                      alt={ad.title}
                      width={72}
                      height={72}
                      className="chp-ad-img-float h-16 w-16 shrink-0 rounded-2xl object-cover"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* Menu Section (8-item pagination) */}
        <section ref={menuRef} className="chp-crav-menu">
          <div className="chp-crav-menu-head flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="chp-crav-menu-tag">FRESH FROM OUR KITCHEN</span>
              <h2 className="chp-crav-menu-title">
                {t('ourMenu') || 'Explore Our Menu'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b4c3b]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes..."
                  className="h-10 rounded-full border border-[#1a0a06]/15 bg-white pl-9 pr-8 text-xs text-[#1a0a06] dark:border-white/15 dark:bg-[#24100c] dark:text-[#F5E3CD]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b4c3b]"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setDietFilter((d) => (d === 'veg' ? 'all' : 'veg'))}
                className={`flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold ${
                  dietFilter === 'veg'
                    ? 'border-green-600 bg-green-600 text-white'
                    : 'border-[#1a0a06]/15 bg-white text-[#1a0a06] dark:border-white/15 dark:bg-[#24100c] dark:text-[#F5E3CD]'
                }`}
              >
                <Leaf size={13} /> Veg
              </button>

              <button
                type="button"
                onClick={() => setHotOnly((h) => !h)}
                className={`flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold ${
                  hotOnly
                    ? 'border-[#F91914] bg-[#F91914] text-white'
                    : 'border-[#1a0a06]/15 bg-white text-[#1a0a06] dark:border-white/15 dark:bg-[#24100c] dark:text-[#F5E3CD]'
                }`}
              >
                <Flame size={13} /> Hot
              </button>
            </div>
          </div>

          <CategoryNavigation
            categories={categories}
            activeCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          <ProductList
            products={paginatedProducts}
            onAddToCart={handleAddToCart}
            addingId={addingId}
            loading={loading}
            onClearFilters={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setDietFilter('all');
              setHotOnly(false);
            }}
            onOpenRating={(prod) => setRatingModalProduct(prod)}
          />

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => handlePageChange(safePage - 1)}
                className="flex h-10 items-center gap-1 rounded-full border border-[#1a0a06]/15 bg-white px-4 text-xs font-bold disabled:opacity-40 dark:border-white/15 dark:bg-[#24100c]"
              >
                <ChevronLeft size={15} /> Prev
              </button>
              <span className="tabular-nums text-xs font-bold">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(safePage + 1)}
                className="flex h-10 items-center gap-1 rounded-full border border-[#1a0a06]/15 bg-white px-4 text-xs font-bold disabled:opacity-40 dark:border-white/15 dark:bg-[#24100c]"
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          )}
        </section>

        {/* Top 3 Customer Feedback */}
        <section className="mx-auto max-w-7xl border-t border-[#1a0a06]/10 px-4 py-12 dark:border-white/10 sm:px-8">
          <h2 className="font-display text-2xl font-extrabold text-[#1a0a06] dark:text-[#F5E3CD]">
            Top 3 Customer Reviews
          </h2>
          {topRatings.length === 0 ? (
            <p className="mt-2 text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/70">
              No reviews yet — rate any dish from your Orders page!
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {topRatings.map((r, i) => (
                <div key={r.id || i} className="rounded-2xl border border-[#1a0a06]/10 bg-white p-4 dark:border-white/10 dark:bg-[#24100c]">
                  <div className="flex items-center justify-between text-xs">
                    <strong>{r.userName || 'Zaika Customer'}</strong>
                    <span className="flex items-center gap-1 font-bold text-[#ffb703]">
                      <Star size={13} className="fill-[#ffb703]" /> {r.rating}/5
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#F91914]">{r.productName}</div>
                  <p className="mt-1 text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/80">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <CravFooter />

      {bookOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setBookOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#1a0a06]/15 bg-[#FFFBF2] p-6 text-[#1a0a06] shadow-2xl dark:border-[#ffb703]/25 dark:bg-[#24100c] dark:text-[#F5E3CD]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold">Book a Table</h3>
              <button type="button" onClick={() => setBookOpen(false)} className="rounded-full p-1.5 hover:bg-black/10">
                <X size={18} />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#6b4c3b] dark:text-[#c9ab8f]">
              Confirmation will be sent to {user?.email}.
            </p>
            <form onSubmit={handleBookSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                  <MapPin size={13} className="text-[#F91914]" /> Location
                </label>
                <select
                  value={reserve.location}
                  onChange={(e) => setReserve({ ...reserve, location: e.target.value })}
                  className="h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-xs dark:border-white/15 dark:bg-[#140806]"
                >
                  <option>Indiranagar Flagship</option>
                  <option>Koramangala Terrace</option>
                  <option>Lavelle Road</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                    <Users size={13} className="text-[#F91914]" /> Guests
                  </label>
                  <select
                    value={reserve.guests}
                    onChange={(e) => setReserve({ ...reserve, guests: e.target.value })}
                    className="h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-xs dark:border-white/15 dark:bg-[#140806]"
                  >
                    <option>2 Guests</option>
                    <option>4 Guests</option>
                    <option>6 Guests</option>
                    <option>8+ Table</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                    <Clock size={13} className="text-[#F91914]" /> Time
                  </label>
                  <select
                    value={reserve.time}
                    onChange={(e) => setReserve({ ...reserve, time: e.target.value })}
                    className="h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-xs dark:border-white/15 dark:bg-[#140806]"
                  >
                    <option value="19:00">7:00 PM</option>
                    <option value="20:00">8:00 PM</option>
                    <option value="21:00">9:00 PM</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                  <Calendar size={13} className="text-[#F91914]" /> Date
                </label>
                <input
                  type="date"
                  required
                  value={reserve.date}
                  onChange={(e) => setReserve({ ...reserve, date: e.target.value })}
                  className="h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-xs dark:border-white/15 dark:bg-[#140806]"
                />
              </div>
              <button
                type="submit"
                disabled={bookingBusy}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#F91914] text-xs font-bold text-white hover:opacity-90 disabled:opacity-60"
              >
                <span>{bookingBusy ? 'Confirming...' : 'Confirm Reservation'}</span>
                <ArrowRight size={14} />
              </button>
            </form>
          </div>
        </div>
      )}

      {ratingModalProduct && (
        <FoodRatingModal
          isOpen={!!ratingModalProduct}
          product={ratingModalProduct}
          onClose={() => setRatingModalProduct(null)}
          onRated={loadRecentRatings}
        />
      )}
    </div>
  );
};

export default CustomerHomePage;
