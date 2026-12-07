import React from 'react';
import './CheeseDrip.css';

/**
 * Animated golden cheese drip SVG/CSS for the pizza card
 */
export const CheeseDrip = () => {
  return (
    <div className="cheese-drip-container" aria-hidden="true">
      <svg
        className="cheese-drip-svg"
        viewBox="0 0 160 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 0 H160 V12 C145 12 142 22 136 22 C130 22 128 12 116 12 C104 12 100 36 92 36 C84 36 80 12 68 12 C56 12 52 28 44 28 C36 28 32 12 20 12 C8 12 4 18 0 18 Z"
          fill="#ffb703"
        />
        <circle className="cheese-drop drop-1" cx="92" cy="40" r="3.5" fill="#ffb703" />
        <circle className="cheese-drop drop-2" cx="44" cy="32" r="3" fill="#ffb703" />
        <circle className="cheese-drop drop-3" cx="136" cy="26" r="2.5" fill="#ffb703" />
      </svg>
    </div>
  );
};

export default CheeseDrip;
