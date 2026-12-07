import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  { target: 18, suffix: '+', label: 'Years of Culinary Craft' },
  { target: 48, suffix: 'h', label: 'Cold-Fermented Dough' },
  { target: 98, suffix: '%', label: 'Guest Satisfaction' },
];

export const LuxurySection = ({ onBookClick }) => {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const statRefs = useRef([]);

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
          start: 'top 78%',
          once: true,
        },
      });

      statRefs.current.forEach((el, idx) => {
        if (!el) return;
        const targetVal = STATS[idx].target;
        const counter = { val: 0 };
        gsap.to(counter, {
          val: targetVal,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val)}${STATS[idx].suffix}`;
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="relative bg-[#000000] py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
        {/* Left: Photo Collage */}
        <div className="grid grid-cols-12 gap-4 lg:col-span-6">
          <div className="col-span-7 overflow-hidden rounded-[22px] border border-white/[0.06]">
            <img
              src="/images/products/dish-extra-6-truffle-mushroom-pizza.jpg"
              alt="Wood-fired truffle mushroom pizza on slate"
              width={420}
              height={520}
              loading="lazy"
              className="h-72 w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-96"
            />
          </div>
          <div className="col-span-5 flex flex-col gap-4">
            <div className="overflow-hidden rounded-[22px] border border-white/[0.06]">
              <img
                src="/images/products/starter-1.webp"
                alt="Savorelle chef-plated appetizer"
                width={300}
                height={240}
                loading="lazy"
                className="h-36 w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-44"
              />
            </div>
            <div className="overflow-hidden rounded-[22px] border border-white/[0.06]">
              <img
                src="/images/products/dessert-1.webp"
                alt="Artisanal dark chocolate dessert"
                width={300}
                height={240}
                loading="lazy"
                className="h-32 w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-48"
              />
            </div>
          </div>
        </div>

        {/* Right: Narrative + Counters + Book a Table */}
        <div ref={headingRef} className="lg:col-span-6">
          <span className="font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
            The Savorelle Standard
          </span>
          <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
            Luxury dining <span className="italic text-[#F26B0F]">starts here</span>
          </h2>
          <p className="mt-5 font-body text-base leading-relaxed text-[#A1A1A1]">
            Step into an intimate sanctuary of warm candlelight, open-hearth aromas, and attentive tableside theatre. Whether it’s a celebratory tasting or an effortless weeknight delivery, every detail is measured to linger in memory.
          </p>

          {/* Count-up Stats */}
          <div className="mt-8 grid grid-cols-3 gap-4 border-y border-white/[0.06] py-6">
            {STATS.map((stat, idx) => (
              <div key={stat.label}>
                <div
                  ref={(el) => {
                    statRefs.current[idx] = el;
                  }}
                  className="font-display text-3xl font-bold text-[#F26B0F] sm:text-4xl"
                >
                  {stat.target}
                  {stat.suffix}
                </div>
                <p className="mt-1 font-body text-xs text-[#A1A1A1]">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={onBookClick}
              className="savorelle-pill-btn px-6 py-3 text-sm"
            >
              <span>Book a Table</span>
              <span className="arrow-circle">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LuxurySection;
