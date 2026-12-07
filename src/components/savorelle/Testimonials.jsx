import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const TESTIMONIALS = [
  {
    name: 'Aarav Mehta',
    title: 'Food Critic, Vogue Dining',
    quote:
      'The blistered sourdough crust and truffle-honey balance at Savorelle is unmatched. Every course arrives with theatrical warmth.',
    rating: 5,
  },
  {
    name: 'Sophia Laurent',
    title: 'Regular Patron',
    quote:
      'From the double smash burger to the saffron prawn linguine, Savorelle feels like a private candlelit supper club—even on delivery.',
    rating: 5,
  },
  {
    name: 'Vikram Kapoor',
    title: 'Hospitality Architect',
    quote:
      'Rarely does a kitchen pair precision plating with such soulful, wood-fired depth. Our go-to table for every milestone evening.',
    rating: 5,
  },
];

export const Testimonials = () => {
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
    <section className="relative bg-[#000000] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div ref={headingRef}>
            <span className="font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
              Guest Reflections
            </span>
            <h2 className="mt-2 font-display text-4xl font-bold text-white sm:text-5xl">
              Praise from <span className="italic text-[#F26B0F]">Our Patrons</span>
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Previous review"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-white transition-colors hover:border-[#F26B0F] hover:text-[#F26B0F]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Next review"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-white transition-colors hover:border-[#F26B0F] hover:text-[#F26B0F]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <motion.div
          ref={trackRef}
          drag="x"
          dragConstraints={{ left: -240, right: 0 }}
          dragElastic={0.18}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 cursor-grab active:cursor-grabbing lg:grid lg:grid-cols-3 lg:overflow-visible"
        >
          {TESTIMONIALS.map((item) => (
            <article
              key={item.name}
              className="savorelle-card flex min-w-[290px] snap-center flex-col justify-between p-7 sm:min-w-[340px] lg:min-w-0"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[#F26B0F]">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-[#F26B0F]" />
                    ))}
                  </div>
                  <Quote className="h-6 w-6 text-white/15" />
                </div>

                <p className="mt-5 font-body text-base italic leading-relaxed text-white/90">
                  “{item.quote}”
                </p>
              </div>

              <div className="mt-6 border-t border-white/[0.06] pt-4">
                <h3 className="font-display text-lg font-bold text-white">{item.name}</h3>
                <p className="font-body text-xs text-[#A1A1A1]">{item.title}</p>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
