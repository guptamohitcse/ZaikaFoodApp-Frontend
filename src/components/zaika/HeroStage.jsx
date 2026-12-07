import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Flame, Clock, Award } from 'lucide-react';
import { formatINR } from '../../utils/formatPrice';

gsap.registerPlugin(ScrollTrigger);

const HERO_INFO_ROWS = [
  {
    icon: Flame,
    title: 'Stone-hearth fired',
    desc: '850°F deck oven & 48-hour sourdough',
  },
  {
    icon: Clock,
    title: '28-min dispatch',
    desc: 'Thermal-sealed straight from the pass',
  },
  {
    icon: Award,
    title: 'Chef-sourced cuts',
    desc: 'Dry-aged patties & coastal tiger prawns',
  },
];

const BURGER_CARDS = [
  {
    title: 'Truffle Swiss Melt',
    tag: 'Signature',
    price: 429,
    img: '/images/products/burger-3.webp',
  },
  {
    title: 'Zaika Double Smash',
    tag: 'House favorite',
    price: 389,
    img: '/images/hero/burger.png',
    featured: true,
  },
  {
    title: 'Peri-Peri Chicken Stack',
    tag: 'Crisp',
    price: 359,
    img: '/images/products/burger-5.webp',
  },
];

export const HeroStage = () => {
  const stageRef = useRef(null);
  const bgRef = useRef(null);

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

  // Scene 3: Pasta / Plate
  const pastaGroupRef = useRef(null);
  const pastaForkRef = useRef(null);
  const pastaPlateRef = useRef(null);
  const steamGroupRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    if (prefersReduced || !isDesktop) return;

    const ctx = gsap.context(() => {
      gsap.set(
        [headlinePizzaRef.current, headlineBurgerRef.current, headlineWrapRef.current, headlinePastaRef.current],
        { opacity: 0, y: 40, clipPath: 'inset(0 0 100% 0)' }
      );
      gsap.set(pizzaWholeRef.current, { rotation: -22, scale: 0.84 });
      gsap.set(pizzaSliceRef.current, { x: 0, y: 0, opacity: 0, scale: 0.85 });
      gsap.set(cheesePullRef.current, { opacity: 0, scaleY: 0.2, transformOrigin: 'top center' });

      gsap.set(burgerGroupRef.current, { opacity: 0 });
      gsap.set(
        [bunTopRef.current, lettuceRef.current, tomatoLayerRef.current, cheeseLayerRef.current, pattyRef.current, bunBottomRef.current],
        { y: -260, opacity: 0 }
      );
      gsap.set(burgerFullRef.current, { opacity: 0, scale: 0.86 });
      gsap.set(burgerCarouselRef.current, { opacity: 0, y: 60, scale: 0.94 });
      gsap.set(wrappedBurgerRef.current, { opacity: 0, scale: 0.72, rotation: -14 });

      gsap.set(pastaGroupRef.current, { opacity: 0 });
      gsap.set(pastaForkRef.current, { x: 200, y: -50, rotation: 18, opacity: 0 });
      gsap.set(pastaPlateRef.current, { scale: 0.92, opacity: 0, y: 36 });
      gsap.set(steamGroupRef.current, { opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: '+=500%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // SCENE 1: PIZZA (0-33%)
      tl.to(bgRef.current, { backgroundColor: '#2B090C', duration: 2.2, ease: 'none' }, 0)
        .to(pizzaWholeRef.current, { rotation: 0, scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
        .to(headlineIntroRef.current, { opacity: 0, y: -28, duration: 0.8 }, 0.8)
        .to(headlinePizzaRef.current, { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.0 }, 1.1)
        .to(pizzaSliceRef.current, { opacity: 1, x: 70, y: -70, rotation: -10, scale: 1.04, duration: 1.4 }, 1.2)
        .to(cheesePullRef.current, { opacity: 0.92, scaleY: 1, duration: 1.2 }, 1.3)
        .to(toppingPepRef.current, { y: -88, x: -30, rotation: 34, opacity: 1, duration: 2.0 }, 0.5)
        .to(toppingBasilRef.current, { y: 70, x: 40, rotation: -40, opacity: 1, duration: 2.0 }, 0.6)
        .to(toppingTomatoRef.current, { y: -62, x: 52, rotation: 24, opacity: 1, duration: 2.0 }, 0.7);

      // SCENE 2: BURGER (33-66%)
      tl.to(pizzaGroupRef.current, { scale: 0.6, rotation: 36, x: -240, y: 210, opacity: 0, duration: 1.4 }, 3.2)
        .to(headlinePizzaRef.current, { opacity: 0, y: -28, duration: 0.7 }, 3.2)
        .to(bgRef.current, { backgroundColor: '#1F3D2B', duration: 1.8, ease: 'none' }, 3.4)
        .to(burgerGroupRef.current, { opacity: 1, duration: 0.4 }, 3.5)
        .to(headlineBurgerRef.current, { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.0 }, 3.7);

      const layers = [
        { ref: bunBottomRef.current, y: 108 },
        { ref: pattyRef.current, y: 62 },
        { ref: cheeseLayerRef.current, y: 18 },
        { ref: tomatoLayerRef.current, y: -24 },
        { ref: lettuceRef.current, y: -66 },
        { ref: bunTopRef.current, y: -110 },
      ];
      layers.forEach((layer, idx) => {
        tl.to(layer.ref, { y: layer.y, opacity: 1, duration: 0.8, ease: 'power2.out' }, 3.6 + idx * 0.08);
      });
      layers.forEach((layer) => {
        tl.to(layer.ref, { y: 0, opacity: 0, duration: 0.85, ease: 'back.out(1.4)' }, 4.7);
      });
      tl.to(burgerFullRef.current, { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.5)' }, 4.8);

      tl.to(bgRef.current, { backgroundColor: '#5C2408', duration: 1.6, ease: 'none' }, 5.4)
        .to(burgerFullRef.current, { opacity: 0, scale: 0.8, duration: 0.6 }, 5.5)
        .to(burgerCarouselRef.current, { opacity: 1, y: 0, scale: 1, duration: 1.1 }, 5.6);

      tl.to(burgerCarouselRef.current, { opacity: 0, scale: 0.9, y: -28, duration: 0.7 }, 6.6)
        .to(headlineBurgerRef.current, { opacity: 0, y: -24, duration: 0.6 }, 6.6)
        .to(wrappedBurgerRef.current, { opacity: 1, scale: 1, rotation: 0, duration: 0.9, ease: 'back.out(1.3)' }, 6.8)
        .to(headlineWrapRef.current, { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.8 }, 6.9);

      // SCENE 3: PASTA / PLATE (66-100%)
      tl.to(wrappedBurgerRef.current, { y: -250, opacity: 0, rotation: 14, duration: 1.0 }, 7.6)
        .to(headlineWrapRef.current, { opacity: 0, y: -28, duration: 0.6 }, 7.6)
        .to(bgRef.current, { backgroundColor: '#000000', duration: 1.6, ease: 'none' }, 7.8)
        .to(pastaGroupRef.current, { opacity: 1, duration: 0.4 }, 7.8)
        .to(headlinePastaRef.current, { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.0 }, 8.0)
        .to(pastaForkRef.current, { x: 0, y: -42, rotation: 0, opacity: 1, duration: 1.3 }, 7.9)
        .to(steamGroupRef.current, { opacity: 1, duration: 0.8 }, 8.3)
        .to(pastaPlateRef.current, { opacity: 1, y: 0, scale: 1, duration: 1.0 }, 8.2)
        .to(pastaForkRef.current, { y: 12, scale: 0.88, opacity: 0, duration: 0.9 }, 8.9)
        .to(pastaPlateRef.current, { scale: 1.38, duration: 1.4 }, 9.0);
    }, stageRef);

    const imgs = stageRef.current?.querySelectorAll('img') || [];
    let pending = 0;
    const onDone = () => {
      pending -= 1;
      if (pending <= 0) ScrollTrigger.refresh();
    };
    imgs.forEach((img) => {
      if (!img.complete) {
        pending += 1;
        img.addEventListener('load', onDone, { once: true });
        img.addEventListener('error', onDone, { once: true });
      }
    });
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={stageRef}
      className="relative min-h-screen w-full overflow-hidden bg-black pt-24 pb-12"
    >
      <div ref={bgRef} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black" />

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-7rem)] max-w-[1280px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
        {/* Left Column */}
        <div className="relative flex flex-col justify-center lg:col-span-6">
          <div className="relative min-h-[220px] sm:min-h-[250px]">
            <div ref={headlineIntroRef} className="relative z-10">
              <span className="mb-3 inline-block font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
                Zaika Kitchen · Est. 2018
              </span>
              <h1 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                Savor every moment with{' '}
                <span className="italic text-[#F26B0F]">every bite</span>
              </h1>
              <p className="mt-4 max-w-md font-body text-sm leading-relaxed text-[#A1A1A1] sm:text-base">
                48-hour sourdough pies, dry-aged smash burgers, and saffron prawn pasta cooked to order.
              </p>

              <svg
                aria-hidden="true"
                viewBox="0 0 180 68"
                className="mt-3 hidden h-12 w-36 text-[#F26B0F] lg:block"
                fill="none"
              >
                <path
                  d="M8 14 C56 4, 118 16, 162 50"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="5 5"
                />
                <path
                  d="M150 52 L164 52 L159 38"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div ref={headlinePizzaRef} className="pointer-events-none absolute inset-0 hidden flex-col justify-center md:flex">
              <span className="mb-2 font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
                Act I · Stone hearth
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                Good times. <span className="italic text-[#F26B0F]">Great pizza.</span>
              </h2>
              <p className="mt-3 max-w-md font-body text-sm text-[#A1A1A1] sm:text-base">
                Blistered sourdough crust, San Marzano tomatoes, and molten fior di latte.
              </p>
            </div>

            <div ref={headlineBurgerRef} className="pointer-events-none absolute inset-0 hidden flex-col justify-center md:flex">
              <span className="mb-2 font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
                Act II · Precision stack
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                Great taste. <span className="italic text-[#F26B0F]">Layer by layer.</span>
              </h2>
              <p className="mt-3 max-w-md font-body text-sm text-[#A1A1A1] sm:text-base">
                Meet your new regular — seared patties, crisp butterhead lettuce, and aged cheddar.
              </p>
            </div>

            <div ref={headlineWrapRef} className="pointer-events-none absolute inset-0 hidden flex-col justify-center md:flex">
              <span className="mb-2 font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
                Act II · Express craft
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                Good <span className="italic text-[#F26B0F]">to go.</span>
              </h2>
              <p className="mt-3 max-w-md font-body text-sm text-[#A1A1A1] sm:text-base">
                Wrapped in parchment to keep every layer hot until your first bite.
              </p>
            </div>

            <div ref={headlinePastaRef} className="pointer-events-none absolute inset-0 hidden flex-col justify-center md:flex">
              <span className="mb-2 font-body text-xs uppercase tracking-[0.2em] text-[#F26B0F]">
                Act III · The finale
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl">
                An experience worth <span className="italic text-[#F26B0F]">savouring.</span>
              </h2>
              <p className="mt-3 max-w-md font-body text-sm text-[#A1A1A1] sm:text-base">
                Garlic prawn linguine finished with saffron butter and aged Parmigiano.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link to="/menu" className="zaika-pill-btn h-12 px-6 text-sm">
              <span>Explore menu</span>
              <span className="arrow-circle">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </span>
            </Link>
            <a
              href="#reserve"
              className="flex h-12 items-center rounded-pill border border-white/[0.08] bg-[#141414] px-6 font-body text-sm font-medium text-white transition-colors duration-200 hover:border-[#F26B0F]"
            >
              Book a table
            </a>
          </div>

          {/* Single allowed glassmorphism element: Hero 3-row info card */}
          <div className="zaika-hero-glass mt-8 max-w-lg p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {HERO_INFO_ROWS.map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.title} className="flex items-start gap-3 sm:flex-col sm:gap-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F26B0F]/15 text-[#F26B0F]">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </span>
                    <div>
                      <h3 className="font-display text-sm font-semibold text-white">{row.title}</h3>
                      <p className="mt-0.5 font-body text-xs leading-snug text-[#A1A1A1]">{row.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Real Food Photography Stage */}
        <div className="relative flex h-[360px] items-center justify-center sm:h-[440px] lg:col-span-6 lg:h-[540px]">
          {/* Scene 1: Pizza */}
          <div ref={pizzaGroupRef} className="absolute inset-0 flex items-center justify-center">
            <img
              ref={pizzaWholeRef}
              src="/images/hero/pizza.png"
              alt="Wood-fired Zaika pepperoni sourdough pizza"
              width={440}
              height={440}
              className="h-64 w-64 object-contain sm:h-80 sm:w-80 lg:h-[400px] lg:w-[400px]"
            />
            <svg
              ref={cheesePullRef}
              aria-hidden="true"
              viewBox="0 0 80 120"
              className="pointer-events-none absolute right-[24%] top-[24%] hidden h-24 w-16 md:block"
            >
              <path
                d="M20 110 C25 70, 32 40, 26 8 L54 12 C48 48, 52 75, 60 108 Q40 94 20 110 Z"
                fill="#F7B731"
              />
            </svg>
            <img
              ref={pizzaSliceRef}
              src="/images/products/pizza-1.webp"
              alt="Lifted sourdough pizza slice"
              width={168}
              height={168}
              className="pointer-events-none absolute right-[10%] top-[10%] hidden h-36 w-36 rounded-full border border-white/10 object-cover md:block"
            />
            <img
              ref={toppingPepRef}
              src="/images/products/pizza-8.webp"
              alt="Crisp pepperoni topping"
              width={80}
              height={80}
              className="pointer-events-none absolute left-[8%] top-[22%] hidden h-16 w-16 rounded-full border border-white/10 object-cover opacity-0 md:block"
            />
            <img
              ref={toppingBasilRef}
              src="/images/hero/lettuce.png"
              alt="Fresh herb garnish"
              width={80}
              height={80}
              className="pointer-events-none absolute bottom-[16%] right-[10%] hidden h-16 w-16 object-contain opacity-0 md:block"
            />
            <img
              ref={toppingTomatoRef}
              src="/images/hero/tomato.png"
              alt="Ripe tomato slice"
              width={84}
              height={84}
              className="pointer-events-none absolute bottom-[20%] left-[12%] hidden h-16 w-16 object-contain opacity-0 md:block"
            />
          </div>

          {/* Scene 2: Burger Layers & Carousel (Desktop Pinned) */}
          <div ref={burgerGroupRef} className="pointer-events-none absolute inset-0 hidden items-center justify-center md:flex">
            <img ref={bunBottomRef} src="/images/products/burger-2.webp" alt="Toasted brioche bun base" width={200} height={80} className="absolute h-16 w-48 rounded-full object-cover" />
            <img ref={pattyRef} src="/images/hero/patty.png" alt="Seared beef patty" width={220} height={80} className="absolute h-16 w-52 object-contain" />
            <img ref={cheeseLayerRef} src="/images/hero/cheese.png" alt="Aged cheddar slice" width={220} height={70} className="absolute h-14 w-52 object-contain" />
            <img ref={tomatoLayerRef} src="/images/hero/tomato-slice.png" alt="Heirloom tomato" width={200} height={70} className="absolute h-14 w-44 object-contain" />
            <img ref={lettuceRef} src="/images/hero/lettuce.png" alt="Butterhead lettuce" width={220} height={80} className="absolute h-16 w-52 object-contain" />
            <img ref={bunTopRef} src="/images/products/burger-4.webp" alt="Sesame brioche crown" width={200} height={90} className="absolute h-20 w-48 rounded-full object-cover" />

            <img
              ref={burgerFullRef}
              src="/images/hero/burger.png"
              alt="Assembled Zaika double smash burger"
              width={360}
              height={360}
              className="absolute h-72 w-72 object-contain"
            />

            <div ref={burgerCarouselRef} className="absolute inset-x-0 flex items-center justify-center gap-4 px-2">
              {BURGER_CARDS.map((card) => (
                <div
                  key={card.title}
                  className={`zaika-card flex w-44 flex-col items-center p-4 text-center ${
                    card.featured ? 'z-10 scale-110 border-[#F26B0F]/60' : 'opacity-70 blur-[1px]'
                  }`}
                >
                  <img src={card.img} alt={card.title} width={96} height={96} className="h-24 w-24 rounded-full object-cover" />
                  <span className="mt-2 font-body text-[10px] uppercase tracking-widest text-[#F26B0F]">{card.tag}</span>
                  <h4 className="mt-0.5 font-display text-sm font-semibold text-white">{card.title}</h4>
                  <span className="tabular-nums mt-1 font-body text-xs font-semibold text-white">
                    {formatINR(card.price)}
                  </span>
                </div>
              ))}
            </div>

            <img
              ref={wrappedBurgerRef}
              src="/images/products/burger-6.webp"
              alt="Zaika burger wrapped to go"
              width={300}
              height={300}
              className="absolute h-64 w-64 rounded-full border border-white/[0.08] object-cover"
            />
          </div>

          {/* Scene 3: Pasta / Plate (Desktop Pinned) */}
          <div ref={pastaGroupRef} className="pointer-events-none absolute inset-0 hidden items-center justify-center md:flex">
            <div ref={steamGroupRef} aria-hidden="true" className="absolute top-[16%] flex gap-6">
              {[0, 0.7, 1.4].map((delay) => (
                <span
                  key={delay}
                  style={{ animationDelay: `${delay}s` }}
                  className="zaika-steam-puff h-12 w-5 rounded-full bg-white/15 blur-md"
                />
              ))}
            </div>
            <img
              ref={pastaPlateRef}
              src="/images/hero/pasta-dish.jpg"
              alt="Saffron prawn garlic linguine plated at Zaika"
              width={390}
              height={390}
              className="h-80 w-80 rounded-full border border-white/[0.08] object-cover lg:h-96 lg:w-96"
            />
            <img
              ref={pastaForkRef}
              src="/images/products/dish-108-pesto-spaghetti.jpg"
              alt="Twirled artisanal pasta"
              width={200}
              height={200}
              className="absolute h-48 w-48 rounded-full border border-white/10 object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroStage;
