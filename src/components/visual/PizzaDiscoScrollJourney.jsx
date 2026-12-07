import React, { useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import './PizzaDiscoScrollJourney.css';

export const PizzaDiscoScrollJourney = ({ onOrderClick }) => {
  const containerRef = useRef(null);
  const tiltRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const p = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  // Stage opacities across 0.00 -> 1.00 (4 chapters matching 00:00 - 00:08 of video)
  const s1Opacity = useTransform(p, [0, 0.18, 0.27], [1, 1, 0]);
  const s1Y = useTransform(p, [0, 0.27], [0, -50]);

  const s2Opacity = useTransform(p, [0.22, 0.32, 0.48, 0.56], [0, 1, 1, 0]);
  const s2Y = useTransform(p, [0.22, 0.32, 0.56], [50, 0, -50]);

  const s3Opacity = useTransform(p, [0.5, 0.6, 0.74, 0.82], [0, 1, 1, 0]);
  const s3Y = useTransform(p, [0.5, 0.6, 0.82], [50, 0, -50]);

  const s4Opacity = useTransform(p, [0.76, 0.86, 1], [0, 1, 1]);
  const s4Y = useTransform(p, [0.76, 0.88], [50, 0]);

  // Center Pizza 3D Motion across stages
  const pizzaRotate = useTransform(p, [0, 0.28, 0.54, 0.82, 1], [0, 26, -12, 14, 0]);
  const pizzaScale = useTransform(p, [0, 0.25, 0.52, 0.78, 1], [1, 1.08, 0.96, 0.9, 0.94]);
  const pizzaY = useTransform(p, [0, 0.28, 0.54, 0.8, 1], ['0%', '4%', '6%', '12%', '-16%']);

  // Floating ingredients parallax
  const tomatoY = useTransform(p, [0, 0.5, 1], [30, -45, 25]);
  const cheeseY = useTransform(p, [0, 0.5, 1], [-25, 40, -20]);

  // Stage 3 open pizza box reveal
  const boxRotateX = useTransform(p, [0.54, 0.72], [45, 0]);

  // Subtle 3D mouse tilt
  useEffect(() => {
    let rafId = null;
    const onMove = (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (!tiltRef.current) return;
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        tiltRef.current.style.transform = `perspective(950px) rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToStage = (fraction) => {
    const el = containerRef.current;
    if (!el) return;
    const top = el.offsetTop + (el.offsetHeight - window.innerHeight) * fraction;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <section ref={containerRef} className="pds-track" id="top">
      <div className="pds-sticky">
        {/* Chapter Dots */}
        <div className="pds-dots" aria-label="Page chapters">
          <button type="button" onClick={() => scrollToStage(0)} title="01 Good Times">01</button>
          <button type="button" onClick={() => scrollToStage(0.38)} title="02 The Cheese Show">02</button>
          <button type="button" onClick={() => scrollToStage(0.65)} title="03 The Last Slice">03</button>
          <button type="button" onClick={() => scrollToStage(0.98)} title="04 One More Slice">04</button>
        </div>

        {/* ── STAGE 1 BACKGROUND & CONTENT: GOOD TIMES. GREAT PIZZA. (00:00) ── */}
        <motion.div className="pds-stage pds-stage-1" style={{ opacity: s1Opacity }}>
          <div className="pds-s1-grid" aria-hidden="true">
            <div className="pds-s1-top" />
            <div className="pds-s1-bot-left" />
            <div className="pds-s1-bot-right" />
          </div>

          <span className="pds-sparkle pds-sp-1" aria-hidden="true">&#10022;</span>
          <span className="pds-sparkle pds-sp-2" aria-hidden="true">&#10022;</span>
          <span className="pds-sparkle pds-sp-3" aria-hidden="true">&#10022;</span>
          <span className="pds-sparkle pds-sp-4" aria-hidden="true">&#10022;</span>

          <motion.div className="pds-s1-arc-wrap" style={{ y: s1Y }}>
            <svg viewBox="0 0 900 260" className="pds-arc-svg">
              <defs>
                <path id="pdsArcPath" d="M 80,250 A 370,240 0 0,1 820,250" />
              </defs>
              <text className="pds-arc-text">
                <textPath href="#pdsArcPath" startOffset="50%" textAnchor="middle">
                  GOOD TIMES. GREAT PIZZA.
                </textPath>
              </text>
            </svg>
          </motion.div>

          <motion.div className="pds-s1-bottom" style={{ y: s1Y }}>
            <div className="pds-party-box">
              <span className="pds-num-badge">01</span>
              <h1 className="pds-party-title">
                THE PARTY
                <br />
                STARTS
              </h1>
              <p className="pds-party-sub">
                Wood-fired pizza, smashed burgers &amp; aromatic biryani delivered piping hot in 30 minutes.
              </p>
              <div className="pds-party-btns">
                <button type="button" onClick={onOrderClick} className="pds-btn-red">
                  Order Now <ArrowRight size={15} />
                </button>
                <button type="button" onClick={() => scrollToStage(0.38)} className="pds-btn-ghost">
                  Scroll Story &darr;
                </button>
              </div>
            </div>

            <div className="pds-plum-info">
              <span className="pds-promo-pill">
                <Sparkles size={12} /> ZAIKA50 &bull; 50% OFF
              </span>
              <p className="pds-plum-stat">290+ Dishes &bull; 30-Min Delivery</p>
            </div>
          </motion.div>
        </motion.div>

        {/* ── STAGE 2: THE CHEESE SHOW (00:02 - 00:04) ── */}
        <motion.div className="pds-stage pds-stage-2" style={{ opacity: s2Opacity }}>
          <motion.div className="pds-s2-copy" style={{ y: s2Y }}>
            <span className="pds-s2-pill">02 &bull; STRETCHY MOZZARELLA</span>
            <h2 className="pds-s2-title">
              THE
              <br />
              CHEESE
              <br />
              SHOW
            </h2>
            <p className="pds-s2-sub">
              Melted cheddar pulls, blistered crust, and rich roasted tomato sauce in every bite.
            </p>
            <button type="button" onClick={onOrderClick} className="pds-btn-plum">
              Order Cheesy Pizza <ArrowRight size={15} />
            </button>
          </motion.div>
        </motion.div>

        {/* ── STAGE 3: THE LAST SLICE (00:05 - 00:06) ── */}
        <motion.div className="pds-stage pds-stage-3" style={{ opacity: s3Opacity }}>
          <div className="pds-s3-diag" aria-hidden="true" />
          <motion.div className="pds-s3-copy" style={{ y: s3Y }}>
            <span className="pds-s3-pill">03 &bull; HOT OUT OF THE OVEN</span>
            <h2 className="pds-s3-title">
              THE
              <br />
              LAST
              <br />
              SLICE
            </h2>
            <p className="pds-s3-sub">
              Packed fresh in insulated boxes so every slice arrives bubbling hot at your door.
            </p>
            <button type="button" onClick={onOrderClick} className="pds-btn-red">
              Sign In to Order <ArrowRight size={15} />
            </button>
          </motion.div>

          <motion.div
            className="pds-s3-box"
            style={{
              transformPerspective: 900,
              rotateX: boxRotateX,
            }}
            onClick={onOrderClick}
          >
            <img src="/images/products/pizza-2.webp" alt="Fresh Hot Pizza Box" />
            <div className="pds-s3-box-bar">
              <span>ZAIKA WOOD-FIRED PIZZA</span>
              <strong>&#8377;129</strong>
            </div>
          </motion.div>
        </motion.div>

        {/* ── STAGE 4: ONE MORE SLICE? ALWAYS... (00:07 - 00:08) ── */}
        <motion.div className="pds-stage pds-stage-4" style={{ opacity: s4Opacity }}>
          <div className="pds-checker pds-checker-l" aria-hidden="true" />
          <div className="pds-checker pds-checker-r" aria-hidden="true" />
          <div className="pds-sunburst" aria-hidden="true" />

          <motion.div className="pds-s4-content" style={{ y: s4Y }}>
            <span className="pds-s4-pill">USE CODE ZAIKA50 &bull; 50% OFF</span>
            <h2 className="pds-s4-title">
              ONE MORE SLICE?
              <br />
              ALWAYS...
            </h2>
            <div className="pds-s4-box" onClick={onOrderClick}>
              <img src="/images/products/pizza-1.webp" alt="Zaika Signature Pizza" />
              <div className="pds-s4-box-meta">
                <span>10%, 25% &amp; 50% Coupons Available</span>
                <button type="button" className="pds-btn-plum">
                  Sign In &amp; Order <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* ── PERSISTENT 3D CENTERPIECE PIZZA + PARALLAX TOPPINGS ── */}
        <motion.div
          className="pds-center-anchor"
          style={{
            y: pizzaY,
            scale: pizzaScale,
            rotate: pizzaRotate,
          }}
        >
          <motion.img
            src="/images/ingredients/tomato.png"
            alt=""
            className="pds-top-float pds-tf-1"
            style={{ y: tomatoY }}
            aria-hidden="true"
          />
          <motion.img
            src="/images/ingredients/cheese.png"
            alt=""
            className="pds-top-float pds-tf-2"
            style={{ y: cheeseY }}
            aria-hidden="true"
          />

          <div ref={tiltRef} className="pds-pizza-tilt" onClick={onOrderClick} title="Click to Order">
            <img
              src="/images/products/pizza-1.webp"
              alt="Zaika Wood-Fired Pizza"
              className="pds-pizza-disc"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PizzaDiscoScrollJourney;
