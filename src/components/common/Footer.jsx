import React from 'react';
import { Link } from 'react-router-dom';
import { brandConfig } from '../../config/brand.config';

export const Footer = () => {
  return (
    <footer className="w-full bg-[#0a0204] border-t border-white/10 text-gray-400 py-10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white text-base">{brandConfig.restaurantName}</span>
          <span>— {brandConfig.tagline}</span>
        </div>

        <div className="flex items-center gap-6">
          <Link to="/customerhome" className="hover:text-white transition-colors">About</Link>
          <Link to="/customerhome" className="hover:text-white transition-colors">Contact</Link>
          <Link to="/customerhome" className="hover:text-white transition-colors">Terms of Service</Link>
          <Link to="/customerhome" className="hover:text-white transition-colors">Privacy Policy</Link>
        </div>

        <p className="text-xs text-gray-500">
          &copy; {new Date().getFullYear()} {brandConfig.restaurantName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
