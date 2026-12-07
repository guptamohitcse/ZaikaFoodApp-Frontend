import React from 'react';
import { Link } from 'react-router-dom';
import { brandConfig } from '../../config/brand.config';

export const Logo = ({ className = '' }) => {
  return (
    <Link to="/customerhome" className={`flex items-center gap-2.5 group ${className}`}>
      <span
        style={{
          fontFamily: "'Modak', 'Anton', sans-serif",
          fontSize: 'clamp(1.7rem, 2.8vw, 2.25rem)',
          color: '#F91914',
          WebkitTextStroke: '3px #FFFFFF',
          paintOrder: 'stroke fill',
          lineHeight: 1,
          filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.12))',
        }}
        className="group-hover:scale-105 transition-transform duration-200"
      >
        {brandConfig.restaurantName.toUpperCase()}
      </span>
      <span
        style={{ fontFamily: "'Mouse Memoirs', sans-serif" }}
        className="hidden sm:inline-block text-sm tracking-widest uppercase text-[#3a2318]/75 dark:text-[#F5E3CD]/80 border-l border-[#3a2318]/20 dark:border-[#F5E3CD]/20 pl-2.5"
      >
        {brandConfig.tagline}
      </span>
    </Link>
  );
};

export default Logo;
