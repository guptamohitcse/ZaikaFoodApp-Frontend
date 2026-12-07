import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Clock, Star } from 'lucide-react';
import './Scroll3DBurgerJourney.css';

const SIGNATURE_SLIDES = [
  {
    name: 'The Signature',
    desc: 'Double seared patty, aged cheddar & toasted brioche.',
    price: '₹149',
  },
  {
    name: 'Double Beast',
    desc: 'Two crispy smash patties with caramelized onions.',
    price: '₹229',
  },
  {
    name: 'Smoky BBQ',
    desc: 'Hickory BBQ glaze, melted cheddar & crisp greens.',
    price: '₹199',
  },
];

export const Scroll3DBurgerJourney = ({ onOrderClick }) => {
  const containerRef = useRef(null);
  const tiltRef = useRef(null);
  const [slideIdx, setSlideIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const p = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  // Smooth background color morph: Cream -> Forest Green -> Terracotta Orange
  const bgColor = useTransform(
    p,
    [0, 0.28, 0.38, 0.66, 0.78, 1],
    ['#FBF7EF', '#FBF7EF', '#1C3B2B', '#1C3B2B', '#C85A17', '#C85A17']
  );

  // Page 1 Copy
  const p1Opacity = useTransform(p, [0, 0.2, 0.3], [1, 1, 0]);
  const p1Y = useTransform(p, [0, 0.3], [0, -60]);

  // Page 2 Copy & Carousel
  const p2Opacity = useTransform(p, [0.26, 0.38, 0.6, 0.7], [0, 1, 1, 0]);
  const p2Y = useTransform(p, [0.26, 0.38, 0.7], [50, 0, -50]);
  const p2StripY = useTransform(p, [0.28, 0.4, 0.65, 0.74], [140, 0, 0, 140]);
  const p2CardsOpacity = useTransform(p, [0.32, 0.42, 0.6, 0.68], [0, 1, 1, 0]);
  const p2LeftCardX = useTransform(p, [0.32, 0.44], [-60, 0]);
  const p2RightCardX = useTransform(p, [0.32, 0.44], [60, 0]);

  // Page 3 Copy & Folding Kraft Takeaway Wrap
  const p3Opacity = useTransform(p, [0.66, 0.78, 1], [0, 1, 1]);
  const p3Y = useTransform(p, [0.66, 0.8], [50, 0]);

  // 3D Burger Stage movement across the 3 pages
  const burgerStageX = useTransform(p, [0, 0.34, 0.68, 1], ['19%', '0%', '0%', '0%']);
  const burgerStageY = useTransform(p, [0, 0.34, 0.68, 0.88, 1], ['0%', '10%', '14%', '16%', '16%']);
  const burgerScale = useTransform(p, [0, 0.34, 0.68, 0.88, 1], [1, 0.92, 0.86, 0.72, 0.68]);

  // Page 1 wide layer separation -> smooth assembly by 0.26
  const topBunY = useTransform(p, [0, 0.26], [-126, 0]);
  const lettuceY = useTransform(p, [0, 0.26], [-66, 0]);
  const cheeseY = useTransform(p, [0, 0.26], [-18, 0]);
  const tomatoY = useTransform(p, [0, 0.26], [26, 0]);
  const pattyY = useTransform(p, [0, 0.26], [72, 0]);
  const botBunY = useTransform(p, [0, 0.26], [118, 0]);

  const layersOpacity = useTransform(p, [0, 0.22, 0.28], [1, 1, 0]);
  const wholeBurgerOpacity = useTransform(p, [0.2, 0.28, 0.84, 0.94], [0, 1, 1, 0]);

  // Page 3 kraft paper & folding flaps + ZAIKA FRESH seal
  const wrapOpacity = useTransform(p, [0.68, 0.78], [0, 1]);
  const wrapScale = useTransform(p, [0.68, 0.84], [0.85, 1]);
  const leftFlapRotateY = useTransform(p, [0.8, 0.94], [-115, 0]);
  const rightFlapRotateY = useTransform(p, [0.8, 0.94], [115, 0]);
  const flapsOpacity = useTransform(p, [0.79, 0.85], [0, 1]);
  const sealScale = useTransform(p, [0.88, 0.97], [0, 1]);

  useEffect(() => {
    let rafId = null;
    const onMove = (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (!tiltRef.current) return;
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        tiltRef.current.style.transform = `perspective(900px) rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToFraction = (fraction) => {
    const el = containerRef.current;
    if (!el) return;
    const top = el.offsetTop + (el.offsetHeight - window.innerHeight) * fraction;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const leftSlide = SIGNATURE_SLIDES[slideIdx % SIGNATURE_SLIDES.length];
  const rightSlide = SIGNATURE_SLIDES[(slideIdx + 1) % SIGNATURE_SLIDES.length];

  return (
    <section ref={containerRef} className="s3d-track" id="top">
      <motion.div className="s3d-sticky" style={{ backgroundColor: bgColor }}>
        {/* Right-side Chapter Dots (01 / 02 / 03) */}
        <div className="s3d-dots" aria-label="Story chapters">
          <button type="button" onClick={() => scrollToFraction(0)} title="01 Layer by Layer">01</button>
          <button type="button" onClick={() => scrollToFraction(0.5)} title="02 Meet Your Regular">02</button>
          <button type="button" onClick={() => scrollToFraction(0.98)} title="03 Good To Go">03</button>
        </div>

        {/* ── PAGE 1: GREAT TASTE. LAYER BY LAYER. ── */}
        <motion.div className="s3d-page-1" style={{ opacity: p1Opacity, y: p1Y }}>
          <div className="s3d-p1-copy">
            <span className="s3d-eyebrow">01 &bull; CRAFTED FRESH DAILY</span>
            <h1 className="s3d-p1-title">
              GREAT TASTE.
              <br />
              LAYER BY LAYER.
            </h1>
            <p className="s3d-p1-sub">
              Scroll down to watch every fresh layer assemble in 3D — toasted brioche, crisp green leaf, melted cheddar, and seared tikki delivered hot in 30 minutes.
            </p>
            <div className="s3d-p1-actions">
              <button type="button" onClick={onOrderClick} className="s3d-btn-dark">
                Order Now <ArrowRight size={15} />
              </button>
              <button type="button" onClick={() => scrollToFraction(0.5)} className="s3d-btn-outline">
                Scroll Story &darr;
              </button>
            </div>
            <div className="s3d-p1-meta">
              <span><Clock size={13} /> 30-Min Express</span>
              <span><Star size={13} className="text-amber-500" /> 4.8 Rated</span>
              <span><Sparkles size={13} className="text-[#d62828]" /> Code ZAIKA50</span>
            </div>
          </div>
        </motion.div>

        {/* ── PAGE 2: MEET YOUR NEW REGULAR. ── */}
        <motion.div className="s3d-page-2" style={{ opacity: p2Opacity, y: p2Y }}>
          <span className="s3d-p2-eyebrow">02 &bull; SIGNATURE MENU</span>
          <h2 className="s3d-p2-title">
            MEET YOUR NEW
            <br />
            REGULAR.
          </h2>
        </motion.div>

        <motion.div className="s3d-p2-cards" style={{ opacity: p2CardsOpacity }}>
          <button
            type="button"
            aria-label="Previous signature burger"
            onClick={() => setSlideIdx((i) => (i - 1 + SIGNATURE_SLIDES.length) % SIGNATURE_SLIDES.length)}
            className="s3d-carousel-arrow s3d-arrow-left"
          >
            <ChevronLeft size={18} />
          </button>

          <motion.div className="s3d-side-card" style={{ x: p2LeftCardX }} onClick={onOrderClick}>
            <span className="s3d-card-tag">Signature</span>
            <h3>{leftSlide.name}</h3>
            <p>{leftSlide.desc}</p>
            <div className="s3d-card-foot">
              <span className="s3d-card-price">{leftSlide.price}</span>
              <span className="s3d-card-cta">Order This</span>
            </div>
          </motion.div>

          <div className="s3d-card-spacer" />

          <motion.div className="s3d-side-card" style={{ x: p2RightCardX }} onClick={onOrderClick}>
            <span className="s3d-card-tag">Popular</span>
            <h3>{rightSlide.name}</h3>
            <p>{rightSlide.desc}</p>
            <div className="s3d-card-foot">
              <span className="s3d-card-price">{rightSlide.price}</span>
              <span className="s3d-card-cta">Order This</span>
            </div>
          </motion.div>

          <button
            type="button"
            aria-label="Next signature burger"
            onClick={() => setSlideIdx((i) => (i + 1) % SIGNATURE_SLIDES.length)}
            className="s3d-carousel-arrow s3d-arrow-right"
          >
            <ChevronRight size={18} />
          </button>
        </motion.div>

        <motion.div className="s3d-p2-strip" style={{ y: p2StripY }}>
          <div className="s3d-strip-dots">
            {SIGNATURE_SLIDES.map((s, idx) => (
              <span key={s.name} className={idx === slideIdx ? 'active' : ''} />
            ))}
          </div>
        </motion.div>

        {/* ── PAGE 3: GOOD TO GO. ── */}
        <motion.div className="s3d-page-3" style={{ opacity: p3Opacity, y: p3Y }}>
          <span className="s3d-p3-eyebrow">03 &bull; 30-MIN HOT DELIVERY</span>
          <h2 className="s3d-p3-title">GOOD TO GO.</h2>
          <p className="s3d-p3-sub">
            Wrapped hot and fresh for the road. Apply <strong>ZAIKA50</strong> at checkout for 50% off!
          </p>
          <button type="button" onClick={onOrderClick} className="s3d-btn-cream">
            Order This <ArrowRight size={15} />
          </button>
        </motion.div>

        {/* Kraft Takeaway Wrap Base + Folding Flaps + Seal for Page 3 */}
        <motion.div
          className="s3d-wrap-stage"
          style={{
            opacity: wrapOpacity,
            scale: wrapScale,
          }}
        >
          <div className="s3d-kraft-base">
            <span>UNWRAPPED &bull; ZAIKA FRESH &bull; UNWRAPPED &bull;</span>
          </div>

          <motion.div
            className="s3d-kraft-flap s3d-flap-left"
            style={{
              opacity: flapsOpacity,
              transformPerspective: 900,
              rotateY: leftFlapRotateY,
            }}
          >
            <span>ZAIKA FRESH</span>
          </motion.div>

          <motion.div
            className="s3d-kraft-flap s3d-flap-right"
            style={{
              opacity: flapsOpacity,
              transformPerspective: 900,
              rotateY: rightFlapRotateY,
            }}
          >
            <span>UNWRAPPED</span>
          </motion.div>

          <motion.div className="s3d-kraft-seal" style={{ scale: sealScale }}>
            <span>ZAIKA</span>
            <small>FRESH</small>
          </motion.div>
        </motion.div>

        {/* ── CENTER 3D SCROLL-LINKED BURGER ── */}
        <motion.div
          className="s3d-burger-anchor"
          style={{
            x: burgerStageX,
            y: burgerStageY,
            scale: burgerScale,
          }}
        >
          <div
            ref={tiltRef}
            onClick={onOrderClick}
            title="Click to Sign In & Order"
            className="s3d-burger-tilt"
          >
            {/* Solid Whole Burger */}
            <motion.img
              src="/images/burger-hero.png"
              alt="Zaika Signature Burger"
              className="s3d-whole-burger"
              style={{ opacity: wholeBurgerOpacity }}
            />

            {/* Exploded 3D Layers (Page 1 -> compress seamlessly on scroll) */}
            <motion.div className="s3d-layers-group" style={{ opacity: layersOpacity }}>
              <motion.img
                src="/images/burger-hero.png"
                alt="Top Brioche Bun"
                className="s3d-layer-bun"
                style={{
                  y: topBunY,
                  clipPath: 'inset(10% 12% 62% 12% round 0 0 18px 18px)',
                  zIndex: 20,
                }}
              />
              <motion.div className="s3d-layer-item" style={{ y: lettuceY, zIndex: 18 }}>
                <img
                  src="/images/ingredients/lettuce.png"
                  alt="Lettuce"
                  style={{ width: '64%', transform: 'perspective(650px) rotateX(62deg) rotateZ(90deg)' }}
                />
              </motion.div>
              <motion.div className="s3d-layer-item" style={{ y: cheeseY, zIndex: 16 }}>
                <img
                  src="/images/ingredients/cheese.png"
                  alt="Cheese"
                  style={{ width: '60%', transform: 'perspective(650px) rotateX(64deg) rotateZ(42deg)' }}
                />
              </motion.div>
              <motion.div className="s3d-layer-item" style={{ y: tomatoY, zIndex: 14 }}>
                <img
                  src="/images/ingredients/tomato.png"
                  alt="Tomato"
                  style={{ width: '56%', transform: 'perspective(650px) rotateX(68deg)' }}
                />
              </motion.div>
              <motion.div className="s3d-layer-item" style={{ y: pattyY, zIndex: 12 }}>
                <img
                  src="/images/ingredients/patty.png"
                  alt="Tikki"
                  style={{ width: '64%', transform: 'perspective(650px) rotateX(64deg)' }}
                />
              </motion.div>
              <motion.img
                src="/images/burger-hero.png"
                alt="Bottom Bun"
                className="s3d-layer-bun"
                style={{
                  y: botBunY,
                  clipPath: 'inset(74% 12% 10% 12% round 14px 14px 0 0)',
                  zIndex: 10,
                }}
              />
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Scroll3DBurgerJourney;
