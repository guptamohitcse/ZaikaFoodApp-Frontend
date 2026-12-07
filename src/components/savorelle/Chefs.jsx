import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Award } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const CHEFS = [
  {
    name: 'Chef Marco Bellini',
    role: 'Executive Culinary Director',
    specialty: 'Wood-Fired Neapolitan & Aged Dough',
    image: '/images/products/pizza-2.webp',
    badge: '2★ Michelin Alumni',
  },
  {
    name: 'Chef Elena Rostova',
    role: 'Head of Grill & Butcher',
    specialty: 'Dry-Aged Wagyu & Smoke Emulsions',
    image: '/images/products/burger-3.webp',
    badge: 'James Beard Nominee',
  },
  {
    name: 'Chef Kenji Takahashi',
    role: 'Coastal & Pasta Atelier',
    specialty: 'Hand-Rolled Linguine & Wild Seafood',
    image: '/images/products/dish-113-prawn-garlic-spaghetti.jpg',
    badge: 'Master Sommelier Pairings',
  },
];

export const Chefs = () => {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(headingRef.current, {
        y: 60,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollTrack = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <section id="chefs" ref={sectionRef} className="relative bg-[#0A0A0A] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div ref={headingRef}>
            <span className="font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
              The Culinary Collective
            </span>
            <h2 className="mt-2 font-display text-4xl font-bold text-white sm:text-5xl">
              Crafted by <span className="italic text-[#F26B0F]">Experts</span>
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Previous chef"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-white transition-colors hover:border-[#F26B0F] hover:text-[#F26B0F]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Next chef"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-white transition-colors hover:border-[#F26B0F] hover:text-[#F26B0F]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Draggable Slider */}
        <motion.div
          ref={trackRef}
          drag="x"
          dragConstraints={{ left: -240, right: 0 }}
          dragElastic={0.18}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 scrollbar-none cursor-grab active:cursor-grabbing lg:grid lg:grid-cols-3 lg:overflow-visible"
        >
          {CHEFS.map((chef) => (
            <article
              key={chef.name}
              className="savorelle-card min-w-[290px] snap-center overflow-hidden p-5 sm:min-w-[340px] lg:min-w-0"
            >
              <div className="relative overflow-hidden rounded-[18px]">
                <img
                  src={chef.image}
                  alt={`${chef.name} signature creation`}
                  width={380}
                  height={280}
                  loading="lazy"
                  className="h-56 w-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A]/85 px-3 py-1 font-body text-[11px] font-medium text-[#F26B0F] backdrop-blur-md">
                  <Award className="h-3.5 w-3.5" />
                  {chef.badge}
                </span>
              </div>

              <div className="mt-5">
                <h3 className="font-display text-2xl font-bold text-white">{chef.name}</h3>
                <p className="mt-1 font-body text-xs uppercase tracking-[0.18em] text-[#F26B0F]">
                  {chef.role}
                </p>
                <p className="mt-3 font-body text-sm text-[#A1A1A1]">{chef.specialty}</p>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Chefs;
