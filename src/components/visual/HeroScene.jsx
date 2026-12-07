import React, { useRef, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import InteractiveBurgerStack from './InteractiveBurgerStack';
import './HeroScene.css';

export const HeroScene = ({ onOrderClick }) => {
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [tapCount, setTapCount] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    let rafId = null;

    const onMove = (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const stage = stageRef.current;
        const target = tiltRef.current;
        if (!stage || !target) return;
        const rect = stage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        target.style.transform = `perspective(900px) rotateY(${(x * 12).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
      });
    };

    const onLeave = () => {
      if (tiltRef.current) {
        tiltRef.current.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
      }
    };

    const node = stageRef.current;
    node?.addEventListener('mousemove', onMove, { passive: true });
    node?.addEventListener('mouseleave', onLeave, { passive: true });
    return () => {
      node?.removeEventListener('mousemove', onMove);
      node?.removeEventListener('mouseleave', onLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reduceMotion]);

  return (
    <div className="pd-hero" ref={stageRef}>
      {/* Background Quadrants: Top Crimson Red + Bottom Left Cream + Bottom Right Deep Plum */}
      <div className="pd-bg-grid" aria-hidden="true">
        <div className="pd-bg-top" />
        <div className="pd-bg-bot-left" />
        <div className="pd-bg-bot-right" />
      </div>

      {/* Decorative Retro Sparkles */}
      <span className="pd-sparkle pd-sp-1" aria-hidden="true">&#10022;</span>
      <span className="pd-sparkle pd-sp-2" aria-hidden="true">&#10022;</span>
      <span className="pd-sparkle pd-sp-3" aria-hidden="true">&#10022;</span>
      <span className="pd-sparkle pd-sp-4" aria-hidden="true">&#10022;</span>

      {/* Curved Arch Headline matching "GOOD TIMES. GREAT PIZZA." */}
      <div className="pd-arc-wrap" aria-label="Good Times. Great Zaika.">
        <svg viewBox="0 -65 900 345" className="pd-arc-svg">
          <defs>
            <path id="zaikaHeroArc" d="M 85,260 A 365,245 0 0,1 815,260" />
          </defs>
          <text className="pd-arc-text">
            <textPath href="#zaikaHeroArc" startOffset="50%" textAnchor="middle">
              GOOD TIMES. GREAT ZAIKA.
            </textPath>
          </text>
        </svg>
      </div>

      {/* Center Interactive Burger + Floating Toppings */}
      <div className="pd-center-stage" title="Tap the burger to see every layer!">
        <img src="/images/ingredients/lettuce.png" alt="" className="pd-float-ing pd-fi-1" />
        <img src="/images/ingredients/tomato.png" alt="" className="pd-float-ing pd-fi-2" />
        <img src="/images/ingredients/cheese.png" alt="" className="pd-float-ing pd-fi-3" />
        <img src="/images/ingredients/patty.png" alt="" className="pd-float-ing pd-fi-4" />

        <div
          ref={tiltRef}
          style={{ willChange: 'transform', transition: 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)', position: 'relative' }}
        >
          <InteractiveBurgerStack
            imgClassName="pd-hero-burger"
            alt="Zaika Signature Double Smash Cheeseburger"
            triggerCount={tapCount}
            onBurgerClick={() => setTapCount((c) => c + 1)}
          />
        </div>
      </div>

      {/* Bottom Split Callouts matching "01 THE PARTY STARTS" */}
      <div className="pd-bottom-row">
        <motion.div
          className="pd-party-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <span className="pd-num-pill">01</span>
          <h1 className="pd-party-title">
            THE PARTY
            <br />
            STARTS
          </h1>
          <p className="pd-party-sub">
            Tap the burger to inspect every layer, or sign in to order hot burgers, pizza &amp; biryani in 30 minutes.
          </p>
          <div className="pd-party-actions">
            <button type="button" onClick={onOrderClick} className="pd-cta-primary">
              <span>Login to Order</span>
              <ArrowRight size={15} />
            </button>
            <a href="#cheese-show" className="pd-cta-link">
              Explore Menu
            </a>
          </div>
        </motion.div>

        <motion.div
          className="pd-plum-stats"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <div className="pd-plum-badge">
            <Sparkles size={13} /> ZAIKA50 &bull; 50% OFF FIRST ORDER
          </div>
          <div className="pd-stats-grid">
            <div className="pd-stat-item">
              <span className="pd-stat-val">290+</span>
              <span className="pd-stat-lbl">Fresh Dishes</span>
            </div>
            <div className="pd-stat-item">
              <span className="pd-stat-val">30 MIN</span>
              <span className="pd-stat-lbl">Hot Delivery</span>
            </div>
            <div className="pd-stat-item">
              <span className="pd-stat-val">4.8&#9733;</span>
              <span className="pd-stat-lbl">Customer Rated</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default HeroScene;
