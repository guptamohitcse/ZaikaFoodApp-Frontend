import React from 'react';
import { brandConfig } from '../../config/brand.config';
import { ProfileDropdown } from './ProfileDropdown';
import { UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Navbar = () => {
  return (
    <header className="glass-panel sticky top-0 z-40 border-b border-brandRed/20 px-4 sm:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brandRed to-warmOrange flex items-center justify-center text-white shadow-lg shadow-brandRed/30 group-hover:scale-105 transition-transform">
            <UtensilsCrossed size={20} />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-white group-hover:text-warmOrange transition-colors">
              {brandConfig.restaurantName}
            </span>
            <span className="block text-[10px] uppercase tracking-widest text-accentGold font-semibold -mt-1">
              {brandConfig.tagline}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
};
