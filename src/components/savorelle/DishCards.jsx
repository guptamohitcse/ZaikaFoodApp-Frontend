import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { Heart, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';

gsap.registerPlugin(ScrollTrigger);

const SIGNATURE_DISHES = [
  {
    id: 'truffle-diavola',
    name: 'Truffle Diavola Pizza',
    subtitle: 'Wild honey, spicy Calabrian salami & blistered sourdough',
    price: '$24',
    image: '/images/products/pizza-1.webp',
  },
  {
    id: 'wagyu-smash',
    name: 'Sovereign Smash Burger',
    subtitle: 'Aged white cheddar, caramelized shallot & black garlic aioli',
    price: '$22',
    image: '/images/products/burger-1.webp',
  },
  {
    id: 'prawn-linguine',
    name: 'Saffron Prawn Linguine',
    subtitle: 'Tiger prawns, roasted cherry tomato & lemon-herb gremolata',
    price: '$29',
    image: '/images/hero/pasta-dish.jpg',
  },
];

export const DishCards = ({ onSelectDish }) => {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const cardsRef = useRef([]);
  const [liked, setLiked] = useState({});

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

      const validCards = cardsRef.current.filter(Boolean);
      gsap.from(validCards, {
        y: 48,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });

      validCards.forEach((card) => {
        const img = card.querySelector('.dish-plate-img');
        if (img) {
          gsap.fromTo(
            img,
            { rotation: 8 },
            {
              rotation: 0,
              duration: 1.0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 82%',
                once: true,
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleLike = (id, name) => {
    setLiked((prev) => {
      const next = !prev[id];
      toast.success(next ? `Saved ${name} to favorites` : `Removed ${name} from favorites`);
      return { ...prev, [id]: next };
    });
  };

  return (
    <section id="menu" ref={sectionRef} className="relative bg-[#0A0A0A] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading */}
        <div className="reveal-mask mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div ref={headingRef}>
            <span className="font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
              Signature Plates
            </span>
            <h2 className="mt-2 font-display text-4xl font-bold text-white sm:text-5xl">
              Indulge in <span className="italic text-[#F26B0F]">Culinary Artistry</span>
            </h2>
          </div>
          <p className="max-w-md font-body text-sm leading-relaxed text-[#A1A1A1]">
            Each plate is composed to balance smoke, acid, and richness — sourced daily from coastal fisheries and heritage farms.
          </p>
        </div>

        {/* 3 Dish Cards */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {SIGNATURE_DISHES.map((dish, idx) => {
            const isLiked = !!liked[dish.id];
            return (
              <motion.article
                key={dish.id}
                ref={(el) => {
                  cardsRef.current[idx] = el;
                }}
                whileHover={{ y: -6, rotateX: 2, rotateY: -2 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{ transformPerspective: 900 }}
                className="savorelle-card group relative flex flex-col items-center p-7 text-center"
              >
                <button
                  type="button"
                  onClick={() => toggleLike(dish.id, dish.name)}
                  aria-label={`Favorite ${dish.name}`}
                  className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0A0A0A]/80 text-[#A1A1A1] transition-colors hover:border-[#F26B0F]/60 hover:text-[#F26B0F]"
                >
                  <Heart
                    className={`h-4 w-4 transition-colors ${
                      isLiked ? 'fill-[#F26B0F] text-[#F26B0F]' : ''
                    }`}
                  />
                </button>

                {/* Round Plate */}
                <div className="relative mt-2 flex h-48 w-48 items-center justify-center rounded-full border border-white/10 bg-[#0A0A0A] p-2 shadow-[0_24px_45px_rgba(0,0,0,0.65)]">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    width={192}
                    height={192}
                    loading="lazy"
                    className="dish-plate-img h-full w-full rounded-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <h3 className="mt-6 font-display text-2xl font-bold text-white">{dish.name}</h3>
                <p className="mt-2 font-body text-sm leading-relaxed text-[#A1A1A1]">
                  {dish.subtitle}
                </p>

                <div className="mt-6 flex w-full items-center justify-between border-t border-white/[0.06] pt-5">
                  <span className="font-display text-2xl font-bold text-[#F26B0F]">
                    {dish.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectDish && onSelectDish(dish)}
                    className="savorelle-pill-btn px-4 py-2 text-xs"
                  >
                    <span>Order</span>
                    <span className="arrow-circle">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default DishCards;
