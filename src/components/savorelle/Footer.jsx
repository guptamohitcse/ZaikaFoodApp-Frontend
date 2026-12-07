import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="border-t border-white/[0.06] bg-[#000000] py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:px-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F26B0F]/40 bg-[#F26B0F]/15 font-display text-lg font-bold text-[#F26B0F]">
              S
            </span>
            <span className="font-display text-2xl font-bold text-white">
              Savorelle<span className="text-[#F26B0F]">.</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm font-body text-sm leading-relaxed text-[#A1A1A1]">
            An artisanal dining house celebrating wood-fired sourdough, dry-aged cuts, and coastal pasta — crafted to be savored slowly.
          </p>
        </div>

        <div>
          <h3 className="font-display text-base font-semibold text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 font-body text-sm text-[#A1A1A1]">
            <li><a href="#hero" className="hover:text-[#F26B0F]">Home</a></li>
            <li><a href="#menu" className="hover:text-[#F26B0F]">Signature Menu</a></li>
            <li><a href="#about" className="hover:text-[#F26B0F]">About Us</a></li>
            <li><a href="#chefs" className="hover:text-[#F26B0F]">Our Chefs</a></li>
            <li><a href="#reserve" className="hover:text-[#F26B0F]">Reservations</a></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-base font-semibold text-white">Hours & Atelier</h3>
          <ul className="mt-4 space-y-2.5 font-body text-sm text-[#A1A1A1]">
            <li>Tue – Thu: 5:30 PM – 11:00 PM</li>
            <li>Fri – Sun: 12:00 PM – 12:30 AM</li>
            <li className="text-white/80">concierge@savorelle.dining</li>
            <li>+91 80 4123 9800</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/[0.06] px-5 pt-8 font-body text-xs text-[#A1A1A1] sm:flex-row sm:px-8">
        <p>© {new Date().getFullYear()} Savorelle Culinary House. All rights reserved.</p>
        <p>Crafted with fire, time &amp; intention.</p>
      </div>
    </footer>
  );
};

export default Footer;
