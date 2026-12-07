import React, { useRef, useEffect, useCallback } from 'react';
import './BurgerMascot.css';

const EyeBall = ({ eyeRef }) => (
  <div className="bm-eye" ref={eyeRef}>
    <div className="bm-pupil" />
  </div>
);

export const BurgerMascot = () => {
  const leftEyeRef  = useRef(null);
  const rightEyeRef = useRef(null);

  const moveEye = useCallback((eyeEl, cx, cy) => {
    if (!eyeEl) return;
    const rect  = eyeEl.getBoundingClientRect();
    const ex    = rect.left + rect.width  / 2;
    const ey    = rect.top  + rect.height / 2;
    const angle = Math.atan2(cy - ey, cx - ex);
    const maxR  = rect.width * 0.28;
    const px    = Math.cos(angle) * maxR;
    const py    = Math.sin(angle) * maxR;
    const pupil = eyeEl.querySelector('.bm-pupil');
    if (pupil) {
      pupil.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px))`;
    }
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      moveEye(leftEyeRef.current,  e.clientX, e.clientY);
      moveEye(rightEyeRef.current, e.clientX, e.clientY);
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [moveEye]);

  return (
    <section className="bm-section">
      {/* Top wave */}
      <svg className="bm-wave-top" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,40 C320,90 620,-10 960,40 C1180,72 1340,20 1440,35 L1440,0 L0,0 Z" fill="#F5E3CD" />
      </svg>

      <div className="bm-header">
        <span className="bm-eyebrow">Experience</span>
        <h2 className="bm-heading">Food That Feels Good</h2>
      </div>

      {/* Info strips */}
      <div className="bm-info-left">
        <span>450 KCAL</span>
        <span>HIGH PROTEIN</span>
        <span>FRESH INGREDIENTS</span>
      </div>
      <div className="bm-info-right">
        <span>100% ORGANIC</span>
        <span>ZERO GUILT</span>
        <span>TRUE TASTE</span>
      </div>

      {/* Burger + cartoon eyes + hands */}
      <div className="bm-stage">
        <div className="bm-hand bm-hand-left">
          <svg viewBox="0 0 120 150" fill="none">
            <ellipse cx="60" cy="90" rx="52" ry="55" fill="white" stroke="#d62828" strokeWidth="5" />
            <ellipse cx="30" cy="38" rx="16" ry="22" fill="white" stroke="#d62828" strokeWidth="4" />
            <ellipse cx="60" cy="28" rx="16" ry="22" fill="white" stroke="#d62828" strokeWidth="4" />
            <ellipse cx="90" cy="36" rx="16" ry="22" fill="white" stroke="#d62828" strokeWidth="4" />
          </svg>
        </div>

        <div className="bm-eyes-row">
          <EyeBall eyeRef={leftEyeRef} />
          <EyeBall eyeRef={rightEyeRef} />
        </div>

        <div className="bm-burger-wrap">
          <img
            src="/images/burger-hero.png"
            alt="Zaika signature burger mascot"
            className="bm-burger-img"
            loading="lazy"
          />
        </div>

        <div className="bm-hand bm-hand-right">
          <svg viewBox="0 0 120 150" fill="none">
            <ellipse cx="60" cy="90" rx="52" ry="55" fill="white" stroke="#d62828" strokeWidth="5" />
            <ellipse cx="30" cy="38" rx="16" ry="22" fill="white" stroke="#d62828" strokeWidth="4" />
            <ellipse cx="60" cy="28" rx="16" ry="22" fill="white" stroke="#d62828" strokeWidth="4" />
            <ellipse cx="90" cy="36" rx="16" ry="22" fill="white" stroke="#d62828" strokeWidth="4" />
          </svg>
        </div>
      </div>

      <div className="bm-sticker">
        <span>BOLD</span>
        <span>FLAVOUR</span>
      </div>

      {/* Bottom wave */}
      <svg className="bm-wave-bottom" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,45 C360,-5 720,85 1080,35 C1260,10 1380,45 1440,35 L1440,80 L0,80 Z" fill="#F5E3CD" />
      </svg>
    </section>
  );
};

export default BurgerMascot;
