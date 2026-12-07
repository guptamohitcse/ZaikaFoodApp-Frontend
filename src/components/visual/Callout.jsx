import React from 'react';
import { motion } from 'framer-motion';
import './Callout.css';

/**
 * Callout indicator with thin pointer line and glowing dot pointing at the hero burger
 */
export const Callout = ({ side = 'left', title, subtitle, delay = 0.5 }) => {
  const isLeft = side === 'left';

  return (
    <motion.div
      className={`callout-box callout-${side}`}
      initial={{ opacity: 0, x: isLeft ? -25 : 25 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, delay, ease: 'easeOut' }}
    >
      <div className="callout-text">
        <h4 className="callout-title">{title}</h4>
        <p className="callout-subtitle">{subtitle}</p>
      </div>

      <div className={`callout-pointer ${isLeft ? 'pointer-right' : 'pointer-left'}`}>
        <span className="callout-line" />
        <span className="callout-dot">
          <span className="callout-pulse" />
        </span>
      </div>
    </motion.div>
  );
};

export default Callout;
