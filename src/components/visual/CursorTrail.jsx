import React, { useEffect, useRef } from 'react';

const BADGES = [
  '/images/ingredients/lettuce.png',
  '/images/ingredients/tomato.png',
  '/images/ingredients/cheese.png',
  '/images/ingredients/patty.png',
];

export const CursorTrail = () => {
  const dotsRef = useRef([]);
  const polyRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const coords = BADGES.map(() => ({ x: -100, y: -100 }));
    const mouse = { x: -100, y: -100, active: false };
    let rafId = null;

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const tick = () => {
      if (mouse.active) {
        let tx = mouse.x;
        let ty = mouse.y;
        const pts = [];
        for (let i = 0; i < coords.length; i++) {
          const lerp = i === 0 ? 0.45 : 0.35;
          coords[i].x += (tx - coords[i].x) * lerp;
          coords[i].y += (ty - coords[i].y) * lerp;
          tx = coords[i].x;
          ty = coords[i].y;

          const el = dotsRef.current[i];
          if (el) {
            const scale = 1 - i * 0.12;
            el.style.opacity = '1';
            el.style.transform = `translate3d(${tx - 15}px, ${ty - 15}px, 0) scale(${scale})`;
          }
          pts.push(`${tx.toFixed(1)},${ty.toFixed(1)}`);
        }
        if (polyRef.current) {
          polyRef.current.setAttribute('points', pts.join(' '));
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 50 }} aria-hidden="true">
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <polyline ref={polyRef} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.5" points="" />
      </svg>
      {BADGES.map((src, i) => (
        <span
          key={src}
          ref={(el) => { dotsRef.current[i] = el; }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            opacity: 0,
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            background: '#FFFFFF',
            border: '2px solid #F91914',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3px',
            boxShadow: '0 3px 8px rgba(0,0,0,0.16)',
            willChange: 'transform',
            overflow: 'hidden',
          }}
        >
          <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </span>
      ))}
    </div>
  );
};

export default CursorTrail;
