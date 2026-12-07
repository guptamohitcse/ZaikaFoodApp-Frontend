import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Star, MapPin, Users, Calendar, Clock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatPrice';

const FALLBACK_TOP_FOODS = [
  {
    id: 1,
    name: 'Truffle Diavola Sourdough',
    slug: 'truffle-diavola-sourdough',
    shortDescriptor: 'San Marzano tomato, Calabrian salami & hot honey',
    price: 549,
    primaryImageUrl: '/images/products/pizza-1.webp',
  },
  {
    id: 9,
    name: 'Zaika Double Smash',
    slug: 'zaika-double-smash',
    shortDescriptor: 'Two seared patties, aged cheddar & toasted brioche',
    price: 389,
    primaryImageUrl: '/images/products/burger-1.webp',
  },
  {
    id: 24,
    name: 'Royal Dum Chicken Biryani',
    slug: 'royal-dum-chicken-biryani',
    shortDescriptor: 'Aged basmati, saffron, caramelized onion & raita',
    price: 449,
    primaryImageUrl: '/images/products/biryani-1.webp',
  },
  {
    id: 17,
    name: 'Saffron Prawn Garlic Linguine',
    slug: 'saffron-prawn-garlic-linguine',
    shortDescriptor: 'Wild tiger prawns, confit garlic & saffron butter',
    price: 599,
    primaryImageUrl: '/images/products/dish-113-prawn-garlic-spaghetti.jpg',
  },
  {
    id: 2,
    name: 'Burrata Margherita Classica',
    slug: 'burrata-margherita-classica',
    shortDescriptor: 'Creamy Pugliese burrata & sweet basil',
    price: 479,
    primaryImageUrl: '/images/products/pizza-2.webp',
  },
  {
    id: 11,
    name: 'Crispy Peri-Peri Chicken Stack',
    slug: 'crispy-peri-peri-chicken-stack',
    shortDescriptor: 'Buttermilk fried thigh, slaw & smoky mayo',
    price: 359,
    primaryImageUrl: '/images/products/burger-3.webp',
  },
];

export const ReviewsAndReserveSection = ({ onRequireLogin }) => {
  const { isAuthenticated } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [reserve, setReserve] = useState({
    location: 'Indiranagar Flagship',
    guests: '2 Guests',
    date: '',
    time: '20:00',
  });

  const { data: topMenuData } = useQuery({
    queryKey: ['landing-top-menu'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/products?size=6&sort=popular');
        return res.data?.data?.items || [];
      } catch {
        return [];
      }
    },
  });

  const topFoods = topMenuData?.length > 0 ? topMenuData.slice(0, 6) : FALLBACK_TOP_FOODS;

  const { data: realRatings = [] } = useQuery({
    queryKey: ['landing-real-ratings'],
    queryFn: async () => {
      try {
        return (await api.get('/api/ratings/all')).data?.data || [];
      } catch {
        return [];
      }
    },
  });

  // Show only 3 top reviews
  const top3Reviews = [...realRatings]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 3);

  const handleReserve = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to book a table');
      onRequireLogin?.();
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/api/reservations', reserve);
      toast.success(res.data?.message || 'Table reserved! Confirmation email sent.');
    } catch (err) {
      toast.error(err.customMessage || 'Could not book table. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FBF0D9] text-[#2B0A16]">
      {/* Top Foods from Menu (6 items) */}
      <section id="top-menu" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E02F24]">
              Chef’s Selection
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#2B0A16] sm:text-4xl">
              Top Foods from Our Menu
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#3B0D1E] px-6 text-xs font-bold text-[#FBF0D9] shadow-md transition-transform hover:-translate-y-0.5 hover:bg-[#E02F24]"
          >
            <span>Explore Full Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {topFoods.map((item) => (
            <Link
              key={item.id || item.slug}
              to={`/menu/${item.slug}`}
              className="group overflow-hidden rounded-[22px] border border-[#3B0D1E]/10 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#F5E3CD]">
                <img
                  src={item.primaryImageUrl}
                  alt={item.name}
                  width={400}
                  height={300}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#2B0A16]">{item.name}</h3>
                  <span className="tabular-nums font-display text-lg font-bold text-[#E02F24]">
                    {formatINR(item.price)}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#6B4C3B]">{item.shortDescriptor}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Top 3 Real Customer Reviews */}
      <section id="reviews" className="mx-auto max-w-6xl border-t border-[#3B0D1E]/10 px-5 py-16 sm:px-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E02F24]">
          Guest Feedback
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold text-[#2B0A16] sm:text-4xl">
          Top 3 Customer Reviews
        </h2>

        {top3Reviews.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#3B0D1E]/10 bg-white p-6 text-sm text-[#6B4C3B]">
            Order a dish and leave a rating from your Orders page to see live customer reviews here.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {top3Reviews.map((r, i) => (
              <article key={r.id || i} className="rounded-2xl border border-[#3B0D1E]/10 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-display text-base text-[#2B0A16]">
                    {r.userName || r.authorName || r.customerName || 'Zaika Customer'}
                  </strong>
                  <span className="flex items-center gap-1 rounded-full bg-[#FFD750]/30 px-2.5 py-0.5 text-xs font-bold text-[#3B0D1E]">
                    <Star className="h-3.5 w-3.5 fill-[#E02F24] text-[#E02F24]" /> {r.rating}/5
                  </span>
                </div>
                <div className="mt-1 text-xs font-semibold text-[#E02F24]">
                  {r.productName || 'Zaika Dish'}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6B4C3B]">{r.comment}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Book a Table (Login Required + Sends Confirmation Email) */}
      <section id="reserve" className="border-t border-[#3B0D1E]/10 bg-[#3B0D1E] px-5 py-16 text-[#FBF0D9] sm:px-8">
        <div className="mx-auto max-w-3xl rounded-[24px] border border-white/15 bg-[#2A0815] p-7 shadow-2xl sm:p-9">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFD750]">Dine In</span>
          <h2 className="mt-1 font-display text-3xl font-bold text-white">Book a Table</h2>
          <p className="mt-1 text-xs text-[#FBF0D9]/75">
            {isAuthenticated
              ? 'Your confirmation will be sent directly to your registered email.'
              : 'Sign in first to confirm your table reservation and receive an email confirmation.'}
          </p>
          <form onSubmit={handleReserve} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-[#FBF0D9]/80">
                <MapPin className="h-4 w-4 text-[#FFD750]" /> Location
              </label>
              <select
                value={reserve.location}
                onChange={(e) => setReserve({ ...reserve, location: e.target.value })}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#1B050D] px-3 text-sm text-white"
              >
                <option>Indiranagar Flagship</option>
                <option>Koramangala Terrace</option>
                <option>Lavelle Road</option>
              </select>
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-[#FBF0D9]/80">
                <Users className="h-4 w-4 text-[#FFD750]" /> Guests
              </label>
              <select
                value={reserve.guests}
                onChange={(e) => setReserve({ ...reserve, guests: e.target.value })}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#1B050D] px-3 text-sm text-white"
              >
                <option>2 Guests</option>
                <option>4 Guests</option>
                <option>6 Guests</option>
                <option>8+ Private Table</option>
              </select>
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-[#FBF0D9]/80">
                <Calendar className="h-4 w-4 text-[#FFD750]" /> Date
              </label>
              <input
                type="date"
                required
                value={reserve.date}
                onChange={(e) => setReserve({ ...reserve, date: e.target.value })}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#1B050D] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-[#FBF0D9]/80">
                <Clock className="h-4 w-4 text-[#FFD750]" /> Time
              </label>
              <select
                value={reserve.time}
                onChange={(e) => setReserve({ ...reserve, time: e.target.value })}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#1B050D] px-3 text-sm text-white"
              >
                <option value="19:00">7:00 PM</option>
                <option value="20:00">8:00 PM</option>
                <option value="21:00">9:00 PM</option>
                <option value="22:00">10:00 PM</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#FFD750] px-7 text-sm font-bold text-[#2A0815] shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-[#ffe175] disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'Booking...'
                    : isAuthenticated
                      ? 'Confirm Reservation'
                      : 'Sign In to Book Table'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};

export default ReviewsAndReserveSection;
