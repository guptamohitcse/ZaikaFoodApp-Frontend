import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, MapPin, Users, Calendar, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

gsap.registerPlugin(ScrollTrigger);

export const Reservation = () => {
  const sectionRef = useRef(null);
  const cardRef = useRef(null);
  const [form, setForm] = useState({
    location: 'Downtown Flagship — Indiranagar',
    guests: '2 Guests',
    date: '',
    time: '20:00',
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 64,
        opacity: 0,
        duration: 1.0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success(
      `Table reserved for ${form.guests} at ${form.location} (${form.date || 'Tonight'} · ${form.time})`
    );
  };

  return (
    <section
      id="reserve"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0A0A0A] py-24 sm:py-32"
    >
      {/* Background Food Photo */}
      <div aria-hidden="true" className="absolute inset-0">
        <img
          src="/images/hero/pasta-dish.jpg"
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          className="h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/75 to-[#0A0A0A]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
        <div
          ref={cardRef}
          className="savorelle-glass rounded-[24px] p-7 shadow-[0_0_80px_rgba(242,107,15,0.16)] sm:p-11"
        >
          <div className="text-center">
            <span className="font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
              Private Dining & Tables
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
              Reserve <span className="italic text-[#F26B0F]">Your Table</span>
            </h2>
            <p className="mx-auto mt-3 max-w-lg font-body text-sm text-[#A1A1A1]">
              Secure your evening at Savorelle. Chef’s counter seating and candlelit terrace tables available nightly.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 font-body text-xs text-[#A1A1A1]">
                <MapPin className="h-3.5 w-3.5 text-[#F26B0F]" /> Location
              </label>
              <select
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/90 px-4 py-3 font-body text-sm text-white outline-none focus:border-[#F26B0F]"
              >
                <option>Downtown Flagship — Indiranagar</option>
                <option>Skyline Terrace — Koramangala</option>
                <option>The Conservatory — Lavelle Road</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 font-body text-xs text-[#A1A1A1]">
                <Users className="h-3.5 w-3.5 text-[#F26B0F]" /> Guests
              </label>
              <select
                value={form.guests}
                onChange={(e) => setForm({ ...form, guests: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/90 px-4 py-3 font-body text-sm text-white outline-none focus:border-[#F26B0F]"
              >
                <option>2 Guests</option>
                <option>4 Guests</option>
                <option>6 Guests</option>
                <option>8+ Private Table</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 font-body text-xs text-[#A1A1A1]">
                <Calendar className="h-3.5 w-3.5 text-[#F26B0F]" /> Date
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/90 px-4 py-3 font-body text-sm text-white outline-none focus:border-[#F26B0F]"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 font-body text-xs text-[#A1A1A1]">
                <Clock className="h-3.5 w-3.5 text-[#F26B0F]" /> Time
              </label>
              <select
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#0A0A0A]/90 px-4 py-3 font-body text-sm text-white outline-none focus:border-[#F26B0F]"
              >
                <option value="18:30">6:30 PM</option>
                <option value="19:30">7:30 PM</option>
                <option value="20:00">8:00 PM</option>
                <option value="21:00">9:00 PM</option>
                <option value="22:00">10:00 PM</option>
              </select>
            </div>

            <div className="mt-3 sm:col-span-2 flex justify-center">
              <button type="submit" className="savorelle-pill-btn px-8 py-3.5 text-sm">
                <span>Confirm Reservation</span>
                <span className="arrow-circle">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Reservation;
