import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Flame, Clock, Sparkles } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const HERO_INFO_ROWS = [
  {
    icon: Flame,
    title: 'Wood-Fired Craft',
    desc: '850°F stone hearth & hand-stretched 48h dough',
  },
  {
    icon: Clock,
    title: '28-Min Express',
    desc: 'Thermal-sealed dispatch straight from our pass',
  },
  {
    icon: Sparkles,
    title: 'Chef’s Reserve',
    desc: 'Small-batch truffle, aged cheddar & wild prawns',
  },
];

const BURGER_CARDS = [
  {
    title: 'Smoked Truffle Melt',
    tag: 'Signature',
    price: '$18',
    img: '/images/products/burger-1.webp',
  },
  {
    title: 'Savorelle Double Smash',
    tag: 'House Favorite',
    price: '$22',
    img: '/images/hero/burger.png',
    featured: true,
  },
  {
    title: 'Charred Brioche Wagyu',
    tag: 'Limited',
    price: '$26',
    img: '/images/products/burger-2.webp',
  },
];

export const HeroStage = ({ onExploreClick, onReserveClick }) => {
  const stageRef = useRef(null);
  const bgRef = useRef(null);

  // Headlines
  const headlineIntroRef = useRef(null);
  const headlinePizzaRef = useRef(null);
  const headlineBurgerRef = useRef(null);
  const headlineWrapRef = useRef(null);
  const headlinePastaRef = useRef(null);

  // Scene 1: Pizza
  const pizzaGroupRef = useRef(null);
  const pizzaWholeRef = useRef(null);
  const pizzaSliceRef = useRef(null);
  const cheesePullRef = useRef(null);
  const toppingPepRef = useRef(null);
  const toppingBasilRef = useRef(null);
  const toppingTomatoRef = useRef(null);

  // Scene 2: Burger
  const burgerGroupRef = useRef(null);
  const bunTopRef = useRef(null);
  const lettuceRef = useRef(null);
  const tomatoLayerRef = useRef(null);
  const cheeseLayerRef = useRef(null);
  const pattyRef = useRef(null);
  const bunBottomRef = useRef(null);
  const burgerFullRef = useRef(null);
  const burgerCarouselRef = useRef(null);
  const wrappedBurgerRef = useRef(null);

  // Scene 3: Pasta / Food
  const pastaGroupRef = useRef(null);
  const pastaForkRef = useRef(null);
  const pastaPlateRef = useRef(null);
  const steamGroupRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Subtle continuous twirl on pasta fork
      gsap.to(pastaForkRef.current, {
        rotation: 4,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
        },
        (context) => {
          const { isMobile } = context.conditions;
          const scrollEnd = isMobile ? '+=300%' : '+=500%';

          // Initial states
          gsap.set([headlinePizzaRef.current, headlineBurgerRef.current, headlineWrapRef.current, headlinePastaRef.current], {
            opacity: 0,
            y: 40,
            clipPath: 'inset(0 0 100% 0)',
          });
          gsap.set(pizzaWholeRef.current, { rotation: -25, scale: 0.8 });
          gsap.set(pizzaSliceRef.current, { x: 0, y: 0, opacity: 0, scale: 0.85 });
          gsap.set(cheesePullRef.current, { opacity: 0, scaleY: 0.2, transformOrigin: 'top center' });

          gsap.set(burgerGroupRef.current, { opacity: 0 });
          gsap.set(
            [bunTopRef.current, lettuceRef.current, tomatoLayerRef.current, cheeseLayerRef.current, pattyRef.current, bunBottomRef.current],
            { y: -260, opacity: 0 }
          );
          gsap.set(burgerFullRef.current, { opacity: 0, scale: 0.85 });
          gsap.set(burgerCarouselRef.current, { opacity: 0, y: 60, scale: 0.94 });
          gsap.set(wrappedBurgerRef.current, { opacity: 0, scale: 0.7, rotation: -18 });

          gsap.set(pastaGroupRef.current, { opacity: 0 });
          gsap.set(pastaForkRef.current, { x: 220, y: -60, rotation: 20, opacity: 0 });
          gsap.set(pastaPlateRef.current, { scale: 0.92, opacity: 0, y: 40 });
          gsap.set(steamGroupRef.current, { opacity: 0 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: stageRef.current,
              start: 'top top',
              end: scrollEnd,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // =============================================
          // SCENE 1 — PIZZA (0% -> 33%)
          // =============================================
          tl.to(bgRef.current, { backgroundColor: '#2E090C', duration: 2.2, ease: 'none' }, 0)
            .to(pizzaWholeRef.current, { rotation: 0, scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
            .to(headlineIntroRef.current, { opacity: 0, y: -30, duration: 0.8 }, 0.8)
            .to(
              headlinePizzaRef.current,
              { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.0, ease: 'power3.out' },
              1.1
            )
            // Slice lifts away with cheese pull
            .to(pizzaSliceRef.current, { opacity: 1, x: isMobile ? 35 : 70, y: isMobile ? -40 : -75, rotation: -10, scale: 1.05, duration: 1.5 }, 1.2)
            .to(cheesePullRef.current, { opacity: 0.92, scaleY: 1, duration: 1.2 }, 1.3)
            // Floating toppings parallax
            .to(toppingPepRef.current, { y: isMobile ? -40 : -95, x: -30, rotation: 38, opacity: 1, duration: 2.0 }, 0.5)
            .to(toppingBasilRef.current, { y: isMobile ? 30 : 75, x: 42, rotation: -45, opacity: 1, duration: 2.0 }, 0.6)
            .to(toppingTomatoRef.current, { y: isMobile ? -30 : -65, x: 55, rotation: 28, opacity: 1, duration: 2.0 }, 0.7);

          // =============================================
          // SCENE 2 — BURGER (33% -> 66%)
          // =============================================
          // Pizza exits down-left
          tl.to(
            pizzaGroupRef.current,
            { scale: 0.6, rotation: 40, x: -240, y: 220, opacity: 0, duration: 1.4, ease: 'power2.in' },
            3.2
          )
            .to(headlinePizzaRef.current, { opacity: 0, y: -30, duration: 0.7 }, 3.2)
            .to(bgRef.current, { backgroundColor: '#1F3D2B', duration: 1.8, ease: 'none' }, 3.4)
            .to(burgerGroupRef.current, { opacity: 1, duration: 0.4 }, 3.5)
            .to(
              headlineBurgerRef.current,
              { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.0, ease: 'power3.out' },
              3.7
            );

          // Exploded layers drop in staggered 0.08s apart
          const layers = [
            { ref: bunBottomRef.current, y: isMobile ? 76 : 112 },
            { ref: pattyRef.current, y: isMobile ? 42 : 64 },
            { ref: cheeseLayerRef.current, y: isMobile ? 14 : 20 },
            { ref: tomatoLayerRef.current, y: isMobile ? -14 : -24 },
            { ref: lettuceRef.current, y: isMobile ? -42 : -68 },
            { ref: bunTopRef.current, y: isMobile ? -76 : -114 },
          ];
          layers.forEach((layer, idx) => {
            tl.to(
              layer.ref,
              { y: layer.y, opacity: 1, duration: 0.8, ease: 'power2.out' },
              3.6 + idx * 0.08
            );
          });

          // Assemble into full burger with bounce
          layers.forEach((layer) => {
            tl.to(layer.ref, { y: 0, opacity: 0, duration: 0.9, ease: 'back.out(1.4)' }, 4.7);
          });
          tl.to(burgerFullRef.current, { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.5)' }, 4.8);

          // Carousel "Meet your new regular" & burnt orange bg
          tl.to(bgRef.current, { backgroundColor: '#5C2408', duration: 1.6, ease: 'none' }, 5.4)
            .to(burgerFullRef.current, { opacity: 0, scale: 0.8, duration: 0.6 }, 5.5)
            .to(burgerCarouselRef.current, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out' }, 5.6);

          // End of Scene 2: Wrap in paper -> "Good to go."
          tl.to(burgerCarouselRef.current, { opacity: 0, scale: 0.9, y: -30, duration: 0.7 }, 6.6)
            .to(headlineBurgerRef.current, { opacity: 0, y: -25, duration: 0.6 }, 6.6)
            .to(wrappedBurgerRef.current, { opacity: 1, scale: 1, rotation: 0, duration: 0.9, ease: 'back.out(1.3)' }, 6.8)
            .to(
              headlineWrapRef.current,
              { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'power3.out' },
              6.9
            );

          // =============================================
          // SCENE 3 — PASTA / FOOD (66% -> 100%)
          // =============================================
          tl.to(wrappedBurgerRef.current, { y: -260, opacity: 0, rotation: 15, duration: 1.0, ease: 'power2.in' }, 7.6)
            .to(headlineWrapRef.current, { opacity: 0, y: -30, duration: 0.6 }, 7.6)
            .to(bgRef.current, { backgroundColor: '#000000', duration: 1.6, ease: 'none' }, 7.8)
            .to(pastaGroupRef.current, { opacity: 1, duration: 0.4 }, 7.8)
            .to(
              headlinePastaRef.current,
              { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.0, ease: 'power3.out' },
              8.0
            )
            // Fork swings in from right
            .to(pastaForkRef.current, { x: 0, y: isMobile ? -30 : -45, rotation: 0, opacity: 1, duration: 1.3, ease: 'power3.out' }, 7.9)
            .to(steamGroupRef.current, { opacity: 1, duration: 0.8 }, 8.3)
            // Dish lands onto large plate & scales up 1 -> 1.4
            .to(pastaPlateRef.current, { opacity: 1, y: 0, scale: 1, duration: 1.0, ease: 'power2.out' }, 8.2)
            .to(pastaForkRef.current, { y: 12, scale: 0.88, opacity: 0, duration: 0.9 }, 8.9)
            .to(pastaPlateRef.current, { scale: isMobile ? 1.2 : 1.4, duration: 1.4, ease: 'power2.inOut' }, 9.0);
        }
      );
    }, stageRef);

    // Refresh ScrollTrigger once hero images finish loading
    const imgs = stageRef.current?.querySelectorAll('img') || [];
    let pending = 0;
    const onImgDone = () => {
      pending -= 1;
      if (pending <= 0) ScrollTrigger.refresh();
    };
    imgs.forEach((img) => {
      if (!img.complete) {
        pending += 1;
        img.addEventListener('load', onImgDone, { once: true });
        img.addEventListener('error', onImgDone, { once: true });
      }
    });

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      id="hero"
      ref={stageRef}
      className="relative min-h-screen w-full overflow-hidden bg-black pt-24 pb-12"
    >
      {/* Animated background color layer */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black transition-colors"
      />

      {/* Subtle ambient orange glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F26B0F]/[0.09] blur-[120px]"
      />

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-7rem)] max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Dynamic Headlines + CTA + Glassmorphism Info Card */}
        <div className="relative flex flex-col justify-center lg:col-span-6">
          <div className="relative min-h-[220px] sm:min-h-[260px]">
            {/* Intro Headline */}
            <div ref={headlineIntroRef} className="relative z-10">
              <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
                Savorelle Fine Dining
              </span>
              <h1 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                Savor Every Moment with{' '}
                <span className="italic text-[#F26B0F]">Every Bite</span>
              </h1>
              <p className="mt-4 max-w-md font-body text-sm leading-relaxed text-[#A1A1A1] sm:text-base">
                Wood-fired heritage, artisanal layers, and coastal-inspired plates crafted for unforgettable evenings.
              </p>

              {/* Hand-drawn curved SVG arrow pointing to food */}
              <svg
                aria-hidden="true"
                viewBox="0 0 180 70"
                className="mt-2 hidden h-14 w-40 text-[#F26B0F] lg:block"
                fill="none"
              >
                <path
                  d="M8 14 C56 4, 118 16, 162 52"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray="5 5"
                />
                <path
                  d="M150 54 L165 54 L160 40"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Scene 1 Swap Headline */}
            <div ref={headlinePizzaRef} className="pointer-events-none absolute inset-0 flex flex-col justify-center">
              <span className="mb-2 font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
                Act I · Hearth & Ember
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                Good times. <span className="italic text-[#F26B0F]">Great pizza.</span>
              </h2>
              <p className="mt-3 max-w-md font-body text-sm text-[#A1A1A1] sm:text-base">
                San Marzano tomatoes, blistered sourdough crust, and molten fior di latte pulled fresh from the stone.
              </p>
            </div>

            {/* Scene 2 Swap Headline */}
            <div ref={headlineBurgerRef} className="pointer-events-none absolute inset-0 flex flex-col justify-center">
              <span className="mb-2 font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
                Act II · Precision Stack
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                Great taste. <span className="italic text-[#F26B0F]">Layer by layer.</span>
              </h2>
              <p className="mt-3 max-w-md font-body text-sm text-[#A1A1A1] sm:text-base">
                Meet your new regular — seared dry-aged patties, crisp garden greens, and toasted brioche.
              </p>
            </div>

            {/* Scene 2 Wrap Headline */}
            <div ref={headlineWrapRef} className="pointer-events-none absolute inset-0 flex flex-col justify-center">
              <span className="mb-2 font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
                Act II · Express Craft
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                Good <span className="italic text-[#F26B0F]">to go.</span>
              </h2>
              <p className="mt-3 max-w-md font-body text-sm text-[#A1A1A1] sm:text-base">
                Wrapped in Savorelle parchment to lock in smoke, sear, and warmth until your first bite.
              </p>
            </div>

            {/* Scene 3 Swap Headline */}
            <div ref={headlinePastaRef} className="pointer-events-none absolute inset-0 flex flex-col justify-center">
              <span className="mb-2 font-body text-xs uppercase tracking-[0.22em] text-[#F26B0F]">
                Act III · The Finale
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                An experience worth <span className="italic text-[#F26B0F]">savouring.</span>
              </h2>
              <p className="mt-3 max-w-md font-body text-sm text-[#A1A1A1] sm:text-base">
                Wild garlic prawn linguine finished tableside with saffron butter and aged Parmigiano.
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreClick}
              className="savorelle-pill-btn px-6 py-3 text-sm"
            >
              <span>Explore Menu</span>
              <span className="arrow-circle">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
            <button
              type="button"
              onClick={onReserveClick}
              className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 font-body text-sm font-medium text-white transition-colors hover:border-[#F26B0F]/60 hover:bg-white/[0.08]"
            >
              Book a Table
            </button>
          </div>

          {/* Glassmorphism 3-Row Info Card */}
          <div className="savorelle-glass mt-8 max-w-lg rounded-[22px] p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
              {HERO_INFO_ROWS.map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.title} className="flex items-start gap-3 sm:flex-col sm:gap-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F26B0F]/15 text-[#F26B0F]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-display text-sm font-semibold text-white">{row.title}</h3>
                      <p className="mt-0.5 font-body text-xs leading-snug text-[#A1A1A1]">
                        {row.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Pinned Visual Stage */}
        <div className="relative flex h-[380px] items-center justify-center sm:h-[460px] lg:col-span-6 lg:h-[560px]">
          {/* SCENE 1: PIZZA */}
          <div
            ref={pizzaGroupRef}
            className="absolute inset-0 flex items-center justify-center"
          >
            <img
              ref={pizzaWholeRef}
              src="/images/hero/pizza.png"
              alt="Whole wood-fired Savorelle pepperoni pizza with melted mozzarella"
              width={480}
              height={480}
              className="h-64 w-64 object-contain drop-shadow-[0_28px_45px_rgba(0,0,0,0.75)] sm:h-80 sm:w-80 lg:h-[410px] lg:w-[410px]"
            />

            {/* Stretchy SVG Cheese Pull */}
            <svg
              ref={cheesePullRef}
              aria-hidden="true"
              viewBox="0 0 80 120"
              className="pointer-events-none absolute right-[24%] top-[24%] h-24 w-16"
            >
              <path
                d="M20 110 C25 70, 32 40, 26 8 L54 12 C48 48, 52 75, 60 108 Q40 94 20 110 Z"
                fill="#F7B731"
              />
            </svg>

            <img
              ref={pizzaSliceRef}
              src="/images/hero/pizza-slice.svg"
              alt="Lifted pepperoni pizza slice with molten cheese pull"
              width={200}
              height={200}
              className="pointer-events-none absolute right-[12%] top-[10%] h-32 w-32 object-contain sm:h-44 sm:w-44"
            />

            {/* Floating Toppings Parallax */}
            <img
              ref={toppingPepRef}
              src="/images/hero/pepperoni.svg"
              alt="Artisan pepperoni slice"
              width={84}
              height={84}
              className="pointer-events-none absolute left-[8%] top-[22%] h-14 w-14 opacity-0 sm:h-20 sm:w-20"
            />
            <img
              ref={toppingBasilRef}
              src="/images/hero/basil.svg"
              alt="Fresh sweet basil leaf"
              width={80}
              height={80}
              className="pointer-events-none absolute bottom-[16%] right-[10%] h-14 w-14 opacity-0 sm:h-20 sm:w-20"
            />
            <img
              ref={toppingTomatoRef}
              src="/images/hero/tomato.png"
              alt="Ripe vine tomato slice"
              width={88}
              height={88}
              className="pointer-events-none absolute bottom-[20%] left-[12%] h-14 w-14 object-contain opacity-0 sm:h-20 sm:w-20"
            />
          </div>

          {/* SCENE 2: BURGER LAYERS, CAROUSEL & WRAPPED */}
          <div
            ref={burgerGroupRef}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {/* Exploded Layers */}
            <img
              ref={bunBottomRef}
              src="/images/hero/bun-bottom.svg"
              alt="Toasted brioche bottom bun"
              width={260}
              height={90}
              className="absolute h-16 w-52 object-contain sm:h-20 sm:w-64"
            />
            <img
              ref={pattyRef}
              src="/images/hero/patty.png"
              alt="Seared double beef patty"
              width={250}
              height={90}
              className="absolute h-16 w-48 object-contain sm:h-20 sm:w-60"
            />
            <img
              ref={cheeseLayerRef}
              src="/images/hero/cheese.png"
              alt="Melted aged cheddar slice"
              width={250}
              height={80}
              className="absolute h-14 w-48 object-contain sm:h-16 sm:w-60"
            />
            <img
              ref={tomatoLayerRef}
              src="/images/hero/tomato-slice.png"
              alt="Heirloom tomato slice"
              width={230}
              height={80}
              className="absolute h-14 w-44 object-contain sm:h-16 sm:w-52"
            />
            <img
              ref={lettuceRef}
              src="/images/hero/lettuce.png"
              alt="Crisp butterhead lettuce"
              width={250}
              height={90}
              className="absolute h-16 w-48 object-contain sm:h-20 sm:w-60"
            />
            <img
              ref={bunTopRef}
              src="/images/hero/bun-top.svg"
              alt="Sesame brioche top bun"
              width={260}
              height={120}
              className="absolute h-24 w-52 object-contain sm:h-28 sm:w-64"
            />

            {/* Assembled Full Burger */}
            <img
              ref={burgerFullRef}
              src="/images/hero/burger.png"
              alt="Assembled Savorelle signature double smash burger"
              width={400}
              height={400}
              className="absolute h-64 w-64 object-contain drop-shadow-[0_28px_45px_rgba(0,0,0,0.7)] sm:h-80 sm:w-80"
            />

            {/* 3-Card Signature Carousel ("Meet your new regular") */}
            <div
              ref={burgerCarouselRef}
              className="absolute inset-x-0 flex items-center justify-center gap-3 px-2 sm:gap-5"
            >
              {BURGER_CARDS.map((card) => (
                <div
                  key={card.title}
                  className={`savorelle-card flex w-32 flex-col items-center p-3 text-center sm:w-44 sm:p-4 ${
                    card.featured
                      ? 'z-10 scale-110 border-[#F26B0F]/50 shadow-[0_20px_50px_rgba(242,107,15,0.28)]'
                      : 'opacity-70 blur-[1.5px]'
                  }`}
                >
                  <img
                    src={card.img}
                    alt={card.title}
                    width={120}
                    height={120}
                    className="h-20 w-20 rounded-full object-cover sm:h-24 sm:w-24"
                  />
                  <span className="mt-2 font-body text-[10px] uppercase tracking-widest text-[#F26B0F]">
                    {card.tag}
                  </span>
                  <h4 className="mt-0.5 font-display text-xs font-semibold text-white sm:text-sm">
                    {card.title}
                  </h4>
                  <span className="mt-1 font-body text-xs font-bold text-white/90">{card.price}</span>
                </div>
              ))}
            </div>

            {/* Wrapped Burger */}
            <img
              ref={wrappedBurgerRef}
              src="/images/hero/wrapped-burger.svg"
              alt="Savorelle burger wrapped in branded parchment paper"
              width={320}
              height={260}
              className="absolute h-56 w-64 object-contain sm:h-64 sm:w-80"
            />
          </div>

          {/* SCENE 3: PASTA / FOOD */}
          <div
            ref={pastaGroupRef}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {/* Steam particles */}
            <div ref={steamGroupRef} aria-hidden="true" className="absolute top-[16%] flex gap-6">
              {[0, 0.7, 1.4].map((delay) => (
                <span
                  key={delay}
                  style={{ animationDelay: `${delay}s` }}
                  className="savorelle-steam-puff h-14 w-6 rounded-full bg-white/20 blur-md"
                />
              ))}
            </div>

            <img
              ref={pastaPlateRef}
              src="/images/hero/pasta-plate.svg"
              alt="Gourmet garlic prawn pasta plated on matte black ceramic"
              width={420}
              height={420}
              className="h-64 w-64 object-contain drop-shadow-[0_32px_50px_rgba(0,0,0,0.85)] sm:h-80 sm:w-80 lg:h-[390px] lg:w-[390px]"
            />

            <img
              ref={pastaForkRef}
              src="/images/hero/pasta-fork.svg"
              alt="Twirled prawn linguine on silver fork"
              width={240}
              height={300}
              className="absolute h-56 w-44 object-contain sm:h-64 sm:w-52"
            />
          </div>
        </div>
      </div>

      {/* Scroll Hint */}
      <div className="pointer-events-none absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 text-xs text-[#A1A1A1]">
        <span className="h-5 w-3 rounded-full border border-white/25 p-0.5">
          <span className="block h-1.5 w-full animate-bounce rounded-full bg-[#F26B0F]" />
        </span>
        <span className="font-body tracking-wider uppercase text-[10px]">Scroll to savor</span>
      </div>
    </section>
  );
};

export default HeroStage;
