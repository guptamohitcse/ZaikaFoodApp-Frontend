import React, { useId } from 'react';
import { motion } from 'framer-motion';

const STEAM_WISPS = [
  { id: 1, x: 92, delay: 0, dur: 2.2, drift: -14, width: 34 },
  { id: 2, x: 132, delay: 0.18, dur: 2.5, drift: 10, width: 42 },
  { id: 3, x: 168, delay: 0.08, dur: 2.4, drift: -8, width: 38 },
  { id: 4, x: 208, delay: 0.28, dur: 2.1, drift: 16, width: 32 },
];

const EMBERS = [
  { x: 78, y: 155, size: 4, dx: -22, dy: -95, delay: 0.04, dur: 1.5 },
  { x: 112, y: 168, size: 3, dx: -10, dy: -115, delay: 0.14, dur: 1.7 },
  { x: 145, y: 148, size: 5, dx: 12, dy: -125, delay: 0.06, dur: 1.6 },
  { x: 174, y: 162, size: 3.5, dx: -16, dy: -105, delay: 0.22, dur: 1.45 },
  { x: 198, y: 152, size: 4.5, dx: 20, dy: -118, delay: 0.1, dur: 1.65 },
  { x: 228, y: 166, size: 3, dx: 26, dy: -90, delay: 0.28, dur: 1.4 },
  { x: 158, y: 175, size: 3.5, dx: 6, dy: -130, delay: 0.34, dur: 1.75 },
  { x: 126, y: 142, size: 4, dx: -18, dy: -108, delay: 0.18, dur: 1.55 },
];

const CHEESE_DROPS = [
  { cx: 102, startY: 136, r: 5.8, stretch: 48, delay: 0.1, dur: 1.65 },
  { cx: 152, startY: 144, r: 7.5, stretch: 64, delay: 0.26, dur: 1.85 },
  { cx: 202, startY: 135, r: 5.5, stretch: 44, delay: 0.44, dur: 1.6 },
];

const SIZZLE_NOTES = [
  'Sizzling Hot',
  'Seared to Order',
  'Fresh Off the Grill',
  'Melted Cheddar',
];

export const RealisticCheeseMelt = ({ triggerKey, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  if (!triggerKey) return null;

  const blurSteam = `steamBlur-${uid}`;
  const blurEmber = `emberBlur-${uid}`;
  const gradSteam = `steamGrad-${uid}`;
  const gradDrop = `cheeseDrop-${uid}`;
  const gradStrand = `cheeseStrand-${uid}`;
  const note = SIZZLE_NOTES[(triggerKey - 1) % SIZZLE_NOTES.length];

  return (
    <div
      key={triggerKey}
      className={className}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: '-18% -10% -6% -10%',
        pointerEvents: 'none',
        zIndex: 6,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Subtle warm grill sizzle pulse */}
      <motion.div
        initial={{ scale: 0.55, opacity: 0.65 }}
        animate={{ scale: 1.28, opacity: 0 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'absolute',
          width: '74%',
          aspectRatio: '1 / 1',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 183, 3, 0.28) 0%, rgba(255, 107, 53, 0.18) 45%, transparent 72%)',
        }}
      />

      {/* Organic rising steam wisps + warm grill embers + elastic cheese drops */}
      <svg
        viewBox="0 0 300 260"
        fill="none"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
      >
        <defs>
          <filter id={blurSteam} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <filter id={blurEmber} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
          <linearGradient id={gradSteam} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#FEF3C7" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={gradStrand} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="60%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#FDE047" />
          </linearGradient>
          <radialGradient id={gradDrop} cx="34%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="35%" stopColor="#FDE047" />
            <stop offset="75%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>

        {/* Soft curling steam plumes */}
        {STEAM_WISPS.map((w) => (
          <motion.path
            key={w.id}
            d={`M${w.x},145 C${w.x - 16},110 ${w.x + 18},75 ${w.x + w.drift},25`}
            stroke={`url(#${gradSteam})`}
            strokeWidth={w.width}
            strokeLinecap="round"
            filter={`url(#${blurSteam})`}
            initial={{ pathLength: 0.15, opacity: 0, y: 18 }}
            animate={{
              pathLength: [0.15, 0.85, 1],
              opacity: [0, 0.75, 0],
              y: [18, -12, -48],
              x: [0, w.drift * 0.4, w.drift],
            }}
            transition={{
              duration: w.dur,
              delay: w.delay,
              times: [0, 0.35, 1],
              ease: 'easeOut',
            }}
          />
        ))}

        {/* Floating warm grill embers */}
        {EMBERS.map((e, idx) => (
          <motion.circle
            key={idx}
            cx={e.x}
            cy={e.y}
            r={e.size}
            fill={idx % 2 === 0 ? '#FFB703' : '#FF6B35'}
            filter={`url(#${blurEmber})`}
            initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
            animate={{
              opacity: [0, 0.95, 0.7, 0],
              scale: [0.4, 1.15, 0.8, 0.2],
              x: [0, e.dx * 0.45, e.dx],
              y: [0, e.dy * 0.55, e.dy],
            }}
            transition={{
              duration: e.dur,
              delay: e.delay,
              times: [0, 0.25, 0.7, 1],
              ease: 'easeOut',
            }}
          />
        ))}

        {/* Elastic stretching cheese strands + glossy drops */}
        {CHEESE_DROPS.map((d, idx) => (
          <g key={idx}>
            {/* Elastic cheese strand that stretches thin and snaps back */}
            <motion.path
              d={`M${d.cx - 3.2},${d.startY - 6} Q${d.cx},${d.startY + d.stretch * 0.45} ${d.cx - 1.4},${d.startY + d.stretch} L${d.cx + 1.4},${d.startY + d.stretch} Q${d.cx},${d.startY + d.stretch * 0.45} ${d.cx + 3.2},${d.startY - 6} Z`}
              fill={`url(#${gradStrand})`}
              initial={{ scaleY: 0.05, scaleX: 1.3, opacity: 0 }}
              animate={{
                scaleY: [0.05, 0.65, 1.06, 0.35, 0.05],
                scaleX: [1.3, 0.85, 0.44, 0.28, 0.18],
                opacity: [0, 0.95, 0.9, 0.4, 0],
              }}
              transition={{
                duration: d.dur,
                delay: d.delay,
                times: [0, 0.35, 0.62, 0.82, 1],
                repeat: 1,
                repeatDelay: 0.28,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: `${d.cx}px ${d.startY - 6}px` }}
            />

            {/* Elastic stretching & detaching cheese drop */}
            <motion.g
              initial={{ y: -4, scale: 0.25, scaleY: 0.8, opacity: 0 }}
              animate={{
                y: [-4, d.stretch * 0.55, d.stretch, d.stretch + 58],
                scale: [0.25, 0.96, 1.06, 0.88],
                scaleY: [0.8, 1.42, 1.54, 1.06],
                scaleX: [1.14, 0.8, 0.74, 0.96],
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: d.dur,
                delay: d.delay,
                times: [0, 0.35, 0.62, 1],
                repeat: 1,
                repeatDelay: 0.28,
                ease: [0.32, 0.05, 0.75, 0.7],
              }}
              style={{ transformOrigin: `${d.cx}px ${d.startY}px` }}
            >
              <path
                d={`M${d.cx},${d.startY - d.r * 1.65} C${d.cx + d.r * 0.5},${d.startY - d.r * 0.4} ${d.cx + d.r},${d.startY + d.r * 0.05} ${d.cx + d.r},${d.startY + d.r * 0.42} A${d.r},${d.r} 0 1,1 ${d.cx - d.r},${d.startY + d.r * 0.42} C${d.cx - d.r},${d.startY + d.r * 0.05} ${d.cx - d.r * 0.5},${d.startY - d.r * 0.4} ${d.cx},${d.startY - d.r * 1.65} Z`}
                fill={`url(#${gradDrop})`}
              />
              <ellipse
                cx={d.cx - d.r * 0.32}
                cy={d.startY + d.r * 0.18}
                rx={d.r * 0.24}
                ry={d.r * 0.42}
                transform={`rotate(-18 ${d.cx - d.r * 0.32} ${d.startY + d.r * 0.18})`}
                fill="rgba(255, 255, 255, 0.76)"
              />
            </motion.g>
          </g>
        ))}
      </svg>

      {/* Sleek minimal floating culinary tag */}
      <motion.span
        initial={{ opacity: 0, y: 14, scale: 0.9 }}
        animate={{ opacity: [0, 1, 1, 0], y: [14, -18, -32, -46], scale: [0.9, 1, 1, 0.96] }}
        transition={{ duration: 1.8, times: [0, 0.18, 0.72, 1], ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'absolute',
          top: '14%',
          padding: '6px 14px',
          borderRadius: '999px',
          background: 'rgba(26, 10, 6, 0.86)',
          color: '#F5E3CD',
          border: '1px solid rgba(255, 183, 3, 0.45)',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: '0.72rem',
          fontWeight: 600,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.22)',
          backdropFilter: 'blur(8px)',
          whiteSpace: 'nowrap',
        }}
      >
        {note}
      </motion.span>
    </div>
  );
};

export default RealisticCheeseMelt;
