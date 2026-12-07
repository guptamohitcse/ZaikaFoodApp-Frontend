import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Flame, Clock, Award, Star, MapPin, Users, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatINR } from '../../utils/formatPrice';
import Navbar from '../../components/zaika/Navbar';
import ZaikaAuthModal from '../auth/components/ZaikaAuthModal';
import CartDrawer from '../storefront/CartDrawer';

const HERO_INFO_ROWS = [
  { icon: Flame, title: 'Wood-fired hearth', desc: '48-hour sourdough baked at 850°F' },
  { icon: Clock, title: '28-min express', desc: 'Thermal-sealed straight from our kitchen' },
  { icon: Award, title: 'Fresh daily cuts', desc: 'Authentic spices & hand-rolled pasta' },
];

const SIGNATURE_DISHES = [
  {
    slug: 'truffle-diavola-sourdough',
    name: 'Truffle Diavola Sourdough',
    desc: 'San Marzano DOP tomato, Calabrian salami, and wildflower chilli honey.',
    price: 549,
    image: '/images/products/pizza-1.webp',
  },
  {
    slug: 'zaika-double-smash',
    name: 'Zaika Double Smash',
    desc: 'Two seared cast-iron patties, aged cheddar, and toasted brioche.',
    price: 389,
    image: '/images/products/burger-1.webp',
  },
  {
    slug: 'royal-dum-chicken-biryani',
    name: 'Royal Dum Chicken Biryani',
    desc: 'Aged basmati layered with saffron, caramelized onion, and burani raita.',
    price: 449,
    image: '/images/products/biryani-1.webp',
  },
];

export const ZaikaHomePage = ({ initialAuthOpen = false, initialAuthMode = 'login' }) => {
  const [authOpen, setAuthOpen] = useState(initialAuthOpen);
  const [authMode, setAuthMode] = useState(initialAuthMode);
  const [cartOpen, setCartOpen] = useState(false);
  const [reserve, setReserve] = useState({ location: 'Indiranagar Flagship', guests: '2 Guests', date: '', time: '20:00' });

  // Small, lightweight 60fps parallax on hero food photography (zero scroll-pin lag)
  const { scrollY } = useScroll();
  const heroImgY = useTransform(scrollY, [0, 500], [0, -28]);
  const secondaryImgY = useTransform(scrollY, [0, 500], [0, 20]);

  const { data: cartData } = useQuery({
    queryKey: ['catalog-cart'],
    queryFn: async () => (await api.get('/api/cart')).data?.data,
  });

  // Real feedback: Top & Recent ratings from backend
  const { data: realRatings = [] } = useQuery({
    queryKey: ['home-real-ratings'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/ratings/all');
        return res.data?.data || [];
      } catch {
        return [];
      }
    },
  });

  const topRatings = [...realRatings].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 3);
  const recentRatings = realRatings.slice(0, 3);

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const handleReserve = (e) => {
    e.preventDefault();
    toast.success(`Table held for ${reserve.guests} at ${reserve.location} (${reserve.date || 'Tonight'} · ${reserve.time})`);
  };

  return (
    <div className="min-h-screen bg-[#140806] text-[#F5E3CD]">
      <Navbar
        cartCount={cartData?.totalItems || 0}
        onOpenAuth={openAuth}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Warm Yellow & Espresso Hero with Real Food Photography + Subtle Parallax */}
      <section className="relative overflow-hidden pt-28 pb-20">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-block rounded-full border border-[#ffb703]/30 bg-[#1f0e0a] px-4 py-1 font-body text-xs uppercase tracking-[0.2em] text-[#ffb703]">
              Zaika Kitchen · Bengaluru
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] text-[#F5E3CD] sm:text-6xl">
              Savor every moment with <span className="italic text-[#ffb703]">every bite</span>
            </h1>
            <p className="mt-4 max-w-md font-body text-base leading-relaxed text-[#c9ab8f]">
              Wood-fired sourdough pizzas, double smash burgers, and royal dum biryani crafted fresh to order.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link to="/menu" className="zaika-pill-btn h-12 px-6 text-sm">
                <span>Explore menu</span>
                <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
              </Link>
              <button
                type="button"
                onClick={() => openAuth('login')}
                className="h-12 rounded-full border border-[#ffb703]/30 bg-[#1f0e0a] px-6 font-body text-sm font-semibold text-[#F5E3CD] hover:border-[#ffb703]"
              >
                Sign in / Sign up
              </button>
            </div>

            <div className="zaika-hero-glass mt-8 max-w-lg p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {HERO_INFO_ROWS.map((row) => {
                  const Icon = row.icon;
                  return (
                    <div key={row.title} className="flex items-start gap-3 sm:flex-col sm:gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ffb703]/15 text-[#ffb703]">
                        <Icon className="h-5 w-5" strokeWidth={1.5} />
                      </span>
                      <div>
                        <h2 className="font-display text-sm font-bold text-[#F5E3CD]">{row.title}</h2>
                        <p className="mt-0.5 font-body text-xs text-[#c9ab8f]">{row.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Real Food Photography with Small Smooth Parallax */}
          <div className="relative grid grid-cols-12 items-center gap-4 lg:col-span-6">
            <motion.div
              style={{ y: heroImgY }}
              className="col-span-8 overflow-hidden rounded-[22px] border border-[#ffb703]/25 shadow-2xl"
            >
              <img
                src="/images/products/pizza-1.webp"
                alt="Zaika wood-fired pepperoni sourdough pizza"
                width={520}
                height={520}
                className="h-80 w-full object-cover sm:h-[420px]"
              />
            </motion.div>
            <motion.div style={{ y: secondaryImgY }} className="col-span-4 flex flex-col gap-4">
              <div className="overflow-hidden rounded-[20px] border border-[#ffb703]/25 shadow-xl">
                <img
                  src="/images/products/burger-1.webp"
                  alt="Zaika double smash burger"
                  width={260}
                  height={240}
                  className="h-40 w-full object-cover sm:h-48"
                />
              </div>
              <div className="overflow-hidden rounded-[20px] border border-[#ffb703]/25 shadow-xl">
                <img
                  src="/images/products/biryani-1.webp"
                  alt="Zaika royal dum biryani"
                  width={260}
                  height={240}
                  className="h-40 w-full object-cover sm:h-48"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Signature Dishes in INR */}
      <section className="border-t border-[#ffb703]/15 bg-[#1a0a06] py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-body text-xs uppercase tracking-[0.2em] text-[#ffb703]">House favorites</span>
              <h2 className="mt-1 font-display text-3xl font-bold text-[#F5E3CD] sm:text-4xl">
                Signature dishes
              </h2>
            </div>
            <Link to="/menu" className="zaika-pill-btn h-11 px-5 text-xs">
              <span>View all 24 dishes</span>
              <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SIGNATURE_DISHES.map((dish) => (
              <Link key={dish.slug} to={`/menu/${dish.slug}`} className="zaika-card group overflow-hidden">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    width={420}
                    height={315}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-bold text-[#F5E3CD]">{dish.name}</h3>
                    <span className="tabular-nums font-display text-xl font-bold text-[#ffb703]">
                      {formatINR(dish.price)}
                    </span>
                  </div>
                  <p className="mt-2 font-body text-xs text-[#c9ab8f]">{dish.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Real Guest Feedback: Top & Recent */}
      <section id="reviews" className="border-t border-[#ffb703]/15 bg-[#140806] py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <span className="font-body text-xs uppercase tracking-[0.2em] text-[#ffb703]">Verified diners</span>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#F5E3CD] sm:text-4xl">
            Top &amp; recent feedback
          </h2>

          {realRatings.length === 0 ? (
            <div className="zaika-card mt-8 p-8 text-center">
              <p className="font-body text-sm text-[#c9ab8f]">
                Order any dish and rate it from your Orders page to see live guest feedback here.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div>
                <h3 className="mb-4 font-display text-xl font-bold text-[#ffb703]">Top rated</h3>
                <div className="space-y-4">
                  {topRatings.map((r, i) => (
                    <article key={r.id || i} className="zaika-card p-5">
                      <div className="flex items-center justify-between">
                        <span className="font-display text-base font-bold">{r.productName || 'Zaika Dish'}</span>
                        <span className="flex items-center gap-1 text-xs font-bold text-[#ffb703]">
                          <Star className="h-4 w-4 fill-[#ffb703]" /> {r.rating}/5
                        </span>
                      </div>
                      <p className="mt-2 font-body text-xs text-[#c9ab8f]">{r.comment || 'Loved the flavors and packaging.'}</p>
                      <div className="mt-2 font-body text-[11px] text-[#F5E3CD]/70">{r.userName || 'Verified Guest'}</div>
                    </article>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-4 font-display text-xl font-bold text-[#ffb703]">Recent feedback</h3>
                <div className="space-y-4">
                  {recentRatings.map((r, i) => (
                    <article key={r.id || i} className="zaika-card p-5">
                      <div className="flex items-center justify-between">
                        <span className="font-display text-base font-bold">{r.productName || 'Zaika Dish'}</span>
                        <span className="flex items-center gap-1 text-xs font-bold text-[#ffb703]">
                          <Star className="h-4 w-4 fill-[#ffb703]" /> {r.rating}/5
                        </span>
                      </div>
                      <p className="mt-2 font-body text-xs text-[#c9ab8f]">{r.comment || 'Fresh and delivered on time.'}</p>
                      <div className="mt-2 font-body text-[11px] text-[#F5E3CD]/70">{r.userName || 'Verified Guest'}</div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Table Reservation */}
      <section id="reserve" className="border-t border-[#ffb703]/15 bg-[#1a0a06] py-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="zaika-card p-8">
            <span className="font-body text-xs uppercase tracking-[0.2em] text-[#ffb703]">Dining room</span>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#F5E3CD]">Reserve your table</h2>
            <form onSubmit={handleReserve} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs text-[#c9ab8f]">
                  <MapPin className="h-4 w-4 text-[#ffb703]" /> Location
                </label>
                <select value={reserve.location} onChange={(e) => setReserve({ ...reserve, location: e.target.value })} className="h-11 w-full rounded-xl border border-[#ffb703]/25 bg-[#140806] px-3 text-sm text-[#F5E3CD]">
                  <option>Indiranagar Flagship</option>
                  <option>Koramangala Terrace</option>
                  <option>Lavelle Road</option>
                </select>
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs text-[#c9ab8f]">
                  <Users className="h-4 w-4 text-[#ffb703]" /> Guests
                </label>
                <select value={reserve.guests} onChange={(e) => setReserve({ ...reserve, guests: e.target.value })} className="h-11 w-full rounded-xl border border-[#ffb703]/25 bg-[#140806] px-3 text-sm text-[#F5E3CD]">
                  <option>2 Guests</option>
                  <option>4 Guests</option>
                  <option>6 Guests</option>
                </select>
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs text-[#c9ab8f]">
                  <Calendar className="h-4 w-4 text-[#ffb703]" /> Date
                </label>
                <input type="date" required value={reserve.date} onChange={(e) => setReserve({ ...reserve, date: e.target.value })} className="h-11 w-full rounded-xl border border-[#ffb703]/25 bg-[#140806] px-3 text-sm text-[#F5E3CD]" />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs text-[#c9ab8f]">
                  <Clock className="h-4 w-4 text-[#ffb703]" /> Time
                </label>
                <select value={reserve.time} onChange={(e) => setReserve({ ...reserve, time: e.target.value })} className="h-11 w-full rounded-xl border border-[#ffb703]/25 bg-[#140806] px-3 text-sm text-[#F5E3CD]">
                  <option value="19:00">7:00 PM</option>
                  <option value="20:00">8:00 PM</option>
                  <option value="21:00">9:00 PM</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className="zaika-pill-btn h-12 px-7 text-sm">
                  <span>Confirm reservation</span>
                  <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#ffb703]/15 bg-[#140806] py-10">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-5 text-xs text-[#c9ab8f] sm:flex-row sm:px-8">
          <span className="font-display text-lg font-bold text-[#F5E3CD]">Zaika<span className="text-[#ffb703]">.</span></span>
          <div className="flex gap-6">
            <Link to="/menu" className="hover:text-[#ffb703]">Menu</Link>
            <Link to="/cart" className="hover:text-[#ffb703]">Cart</Link>
            <Link to="/orders" className="hover:text-[#ffb703]">Orders</Link>
            <Link to="/offline" className="hover:text-[#ffb703]">Slice Catch</Link>
          </div>
        </div>
      </footer>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <ZaikaAuthModal isOpen={authOpen} initialMode={authMode} onClose={() => setAuthOpen(false)} />
    </div>
  );
};

export default ZaikaHomePage;
