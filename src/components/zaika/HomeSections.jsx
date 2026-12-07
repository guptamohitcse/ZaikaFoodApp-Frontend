import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Star, MapPin, Users, Calendar, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatINR } from '../../utils/formatPrice';

const FEATURED_DISHES = [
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
    desc: 'Two lace-edged cast-iron patties, aged cheddar, and toasted brioche.',
    price: 389,
    image: '/images/hero/burger.png',
  },
  {
    slug: 'saffron-prawn-garlic-linguine',
    name: 'Saffron Prawn Linguine',
    desc: 'Bronze-die linguine tossed in saffron butter with seared tiger prawns.',
    price: 599,
    image: '/images/hero/pasta-dish.jpg',
  },
];

const CHEFS = [
  {
    name: 'Chef Marco Bellini',
    role: 'Head of Wood-Fired Dough',
    note: '48-hour cold fermentation & blistered Neapolitan crusts.',
    image: '/images/products/pizza-2.webp',
  },
  {
    name: 'Chef Elena Rostova',
    role: 'Grill & Butcher Lead',
    note: 'Dry-aged chuck-brisket blends & house smoke emulsions.',
    image: '/images/products/burger-3.webp',
  },
  {
    name: 'Chef Kenji Takahashi',
    role: 'Coastal Pasta Atelier',
    note: 'Hand-rolled bronze-die pasta & wild coastal seafood.',
    image: '/images/products/dish-108-pesto-spaghetti.jpg',
  },
];

const REVIEWS = [
  {
    name: 'Aarav Mehta',
    role: 'Regular guest',
    quote: 'The sourdough blister and hot-honey balance on the Diavola pie keeps us coming back every Friday.',
  },
  {
    name: 'Sophia Laurent',
    role: 'Bengaluru',
    quote: 'Ordered the Double Smash and Prawn Linguine for dinner—both arrived hot with crisp textures intact.',
  },
  {
    name: 'Vikram Kapoor',
    role: 'Food writer',
    quote: 'Restrained seasoning, real ingredients, and an open kitchen that respects timing.',
  },
];

export const HomeSections = () => {
  const [reserve, setReserve] = useState({
    location: 'Indiranagar Flagship',
    guests: '2 Guests',
    date: '',
    time: '20:00',
  });

  const handleReserve = (e) => {
    e.preventDefault();
    toast.success(`Table held for ${reserve.guests} at ${reserve.location} (${reserve.date || 'Tonight'} · ${reserve.time})`);
  };

  return (
    <>
      {/* Section 1: Asymmetric Signature Showcase */}
      <section className="bg-[#0A0A0A] py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
                From the pass
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
                Three dishes that define <span className="italic text-[#F26B0F]">Zaika</span>
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <Link to="/menu" className="zaika-pill-btn h-11 px-5 text-xs">
                <span>View full menu (24 dishes)</span>
                <span className="arrow-circle">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Large Left Feature */}
            <Link
              to={`/menu/${FEATURED_DISHES[0].slug}`}
              className="zaika-card group overflow-hidden lg:col-span-7"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#141414]">
                <img
                  src={FEATURED_DISHES[0].image}
                  alt={FEATURED_DISHES[0].name}
                  width={720}
                  height={450}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 ease-zaika group-hover:scale-105"
                />
              </div>
              <div className="flex items-end justify-between gap-4 p-6">
                <div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {FEATURED_DISHES[0].name}
                  </h3>
                  <p className="mt-1.5 font-body text-sm text-[#A1A1A1]">
                    {FEATURED_DISHES[0].desc}
                  </p>
                </div>
                <span className="tabular-nums font-display text-2xl font-bold text-[#F26B0F]">
                  {formatINR(FEATURED_DISHES[0].price)}
                </span>
              </div>
            </Link>

            {/* Two Stacked Right Cards */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {FEATURED_DISHES.slice(1).map((dish) => (
                <Link
                  key={dish.slug}
                  to={`/menu/${dish.slug}`}
                  className="zaika-card group flex flex-1 items-center gap-5 p-5"
                >
                  <img
                    src={dish.image}
                    alt={dish.name}
                    width={120}
                    height={120}
                    loading="lazy"
                    className="h-28 w-28 shrink-0 rounded-card object-cover transition-transform duration-300 ease-zaika group-hover:scale-105"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl font-bold text-white">{dish.name}</h3>
                    <p className="mt-1 line-clamp-2 font-body text-xs text-[#A1A1A1]">
                      {dish.desc}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="tabular-nums font-display text-lg font-bold text-[#F26B0F]">
                        {formatINR(dish.price)}
                      </span>
                      <span className="font-body text-xs text-white group-hover:text-[#F26B0F]">
                        Customize →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: About & Collage */}
      <section id="about" className="bg-black py-24">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="grid grid-cols-12 gap-4 lg:col-span-6">
            <div className="col-span-7 overflow-hidden rounded-card border border-white/[0.08]">
              <img
                src="/images/products/dish-extra-6-truffle-mushroom-pizza.jpg"
                alt="Truffle mushroom sourdough pizza"
                width={420}
                height={520}
                loading="lazy"
                className="h-72 w-full object-cover sm:h-96"
              />
            </div>
            <div className="col-span-5 flex flex-col gap-4">
              <div className="overflow-hidden rounded-card border border-white/[0.08]">
                <img
                  src="/images/products/starter-1.webp"
                  alt="Zaika plated appetizer"
                  width={300}
                  height={240}
                  loading="lazy"
                  className="h-36 w-full object-cover sm:h-44"
                />
              </div>
              <div className="overflow-hidden rounded-card border border-white/[0.08]">
                <img
                  src="/images/products/dessert-1.webp"
                  alt="Dark chocolate plated dessert"
                  width={300}
                  height={240}
                  loading="lazy"
                  className="h-32 w-full object-cover sm:h-48"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
              Our kitchen
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
              Built around fire, time, and real ingredients
            </h2>
            <p className="mt-4 font-body text-base leading-relaxed text-[#A1A1A1]">
              Every dough ball ferments for 48 hours before hitting our stone deck. Every patty is ground fresh each morning and seared to order.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 border-y border-white/[0.08] py-6">
              <div>
                <div className="tabular-nums font-display text-3xl font-bold text-[#F26B0F]">48h</div>
                <p className="mt-1 font-body text-xs text-[#A1A1A1]">Dough fermentation</p>
              </div>
              <div>
                <div className="tabular-nums font-display text-3xl font-bold text-[#F26B0F]">850°F</div>
                <p className="mt-1 font-body text-xs text-[#A1A1A1]">Stone deck heat</p>
              </div>
              <div>
                <div className="tabular-nums font-display text-3xl font-bold text-[#F26B0F]">28m</div>
                <p className="mt-1 font-body text-xs text-[#A1A1A1]">Average delivery</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Chefs & Reviews */}
      <section className="bg-[#0A0A0A] py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <span className="font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
            The team
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Crafted by specialists
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {CHEFS.map((chef) => (
              <article key={chef.name} className="zaika-card overflow-hidden p-5">
                <img
                  src={chef.image}
                  alt={chef.name}
                  width={380}
                  height={240}
                  loading="lazy"
                  className="h-52 w-full rounded-[14px] object-cover"
                />
                <h3 className="mt-5 font-display text-xl font-bold text-white">{chef.name}</h3>
                <p className="mt-0.5 font-body text-xs text-[#F26B0F]">{chef.role}</p>
                <p className="mt-2 font-body text-sm text-[#A1A1A1]">{chef.note}</p>
              </article>
            ))}
          </div>

          <div className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <article key={r.name} className="zaika-card flex flex-col justify-between p-6">
                <div>
                  <div className="flex gap-1 text-[#F26B0F]">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className="h-4 w-4 fill-[#F26B0F]" strokeWidth={1.5} />
                    ))}
                  </div>
                  <p className="mt-4 font-body text-sm italic leading-relaxed text-white/90">
                    “{r.quote}”
                  </p>
                </div>
                <div className="mt-5 border-t border-white/[0.08] pt-3">
                  <div className="font-display text-base font-bold text-white">{r.name}</div>
                  <div className="font-body text-xs text-[#A1A1A1]">{r.role}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Table Reservation */}
      <section id="reserve" className="relative bg-black py-24">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="zaika-card p-8 sm:p-10">
            <span className="font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
              Dining room
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Reserve your table
            </h2>
            <form onSubmit={handleReserve} className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 font-body text-xs text-[#A1A1A1]">
                  <MapPin className="h-4 w-4 text-[#F26B0F]" strokeWidth={1.5} /> Location
                </label>
                <select
                  value={reserve.location}
                  onChange={(e) => setReserve({ ...reserve, location: e.target.value })}
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3.5 font-body text-sm text-white"
                >
                  <option>Indiranagar Flagship</option>
                  <option>Koramangala Terrace</option>
                  <option>Lavelle Road</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 font-body text-xs text-[#A1A1A1]">
                  <Users className="h-4 w-4 text-[#F26B0F]" strokeWidth={1.5} /> Guests
                </label>
                <select
                  value={reserve.guests}
                  onChange={(e) => setReserve({ ...reserve, guests: e.target.value })}
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3.5 font-body text-sm text-white"
                >
                  <option>2 Guests</option>
                  <option>4 Guests</option>
                  <option>6 Guests</option>
                  <option>8+ Table</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 font-body text-xs text-[#A1A1A1]">
                  <Calendar className="h-4 w-4 text-[#F26B0F]" strokeWidth={1.5} /> Date
                </label>
                <input
                  type="date"
                  required
                  value={reserve.date}
                  onChange={(e) => setReserve({ ...reserve, date: e.target.value })}
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3.5 font-body text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 font-body text-xs text-[#A1A1A1]">
                  <Clock className="h-4 w-4 text-[#F26B0F]" strokeWidth={1.5} /> Time
                </label>
                <select
                  value={reserve.time}
                  onChange={(e) => setReserve({ ...reserve, time: e.target.value })}
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3.5 font-body text-sm text-white"
                >
                  <option value="19:00">7:00 PM</option>
                  <option value="20:00">8:00 PM</option>
                  <option value="21:00">9:00 PM</option>
                  <option value="22:00">10:00 PM</option>
                </select>
              </div>
              <div className="mt-2 sm:col-span-2">
                <button type="submit" className="zaika-pill-btn h-12 px-7 text-sm">
                  <span>Confirm reservation</span>
                  <span className="arrow-circle">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0A0A0A] py-14">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-8 px-5 sm:flex-row sm:px-8">
          <div>
            <span className="font-display text-2xl font-bold text-white">
              Zaika<span className="text-[#F26B0F]">.</span>
            </span>
            <p className="mt-2 max-w-xs font-body text-xs text-[#A1A1A1]">
              Wood-fired sourdough, dry-aged burgers, and coastal pasta in Bengaluru.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 font-body text-xs text-[#A1A1A1]">
            <Link to="/menu" className="hover:text-white">Menu</Link>
            <Link to="/cart" className="hover:text-white">Cart</Link>
            <Link to="/orders" className="hover:text-white">Orders</Link>
            <Link to="/settings/security" className="hover:text-white">Security</Link>
            <Link to="/offline" className="hover:text-white">Offline game</Link>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-[1280px] border-t border-white/[0.08] px-5 pt-6 font-body text-xs text-[#A1A1A1] sm:px-8">
          © {new Date().getFullYear()} Zaika. All rights reserved.
        </div>
      </footer>
    </>
  );
};

export default HomeSections;
