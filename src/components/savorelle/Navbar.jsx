import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X, ShoppingBag, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const NAV_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'Menu', href: '#menu' },
  { label: 'About Us', href: '#about' },
  { label: 'Gallery', href: '#chefs' },
  { label: 'Contact', href: '#reserve' },
];

export const Navbar = ({ onOpenAuth, onOrderClick }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (e, href) => {
    setMobileOpen(false);
    if (href.startsWith('#')) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleOrder = () => {
    setMobileOpen(false);
    if (onOrderClick) {
      onOrderClick();
      return;
    }
    if (isAuthenticated) {
      const menuEl = document.querySelector('#menu');
      if (menuEl) menuEl.scrollIntoView({ behavior: 'smooth' });
      else navigate('/customerhome');
    } else if (onOpenAuth) {
      onOpenAuth('login');
    } else {
      navigate('/login');
    }
  };

  const displayName = user?.fullName || user?.username || 'Guest';
  const avatarInitials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/[0.06] py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.65)]'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Left: Brand Logo */}
        <Link
          to={isAuthenticated ? '/customerhome' : '/login'}
          className="flex items-center gap-2.5 group"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F26B0F]/40 bg-[#F26B0F]/15 font-display text-lg font-bold text-[#F26B0F] transition-transform duration-300 group-hover:scale-105">
            S
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-white">
            Savorelle<span className="text-[#F26B0F]">.</span>
          </span>
        </Link>

        {/* Center: Nav Links */}
        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="font-body text-sm font-medium text-[#A1A1A1] transition-colors duration-200 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Auth + Order Now Pill */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              <Link
                to="/cart"
                aria-label="Shopping Cart"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-white transition-colors hover:border-[#F26B0F]/60 hover:text-[#F26B0F]"
              >
                <ShoppingBag className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#F26B0F] px-1 text-[11px] font-bold text-black">
                    {cartCount}
                  </span>
                )}
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#141414] py-1.5 pl-1.5 pr-3.5 text-sm text-white transition-colors hover:border-[#F26B0F]/50"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={displayName}
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F26B0F] text-xs font-bold text-black">
                    {avatarInitials || <UserIcon className="h-3.5 w-3.5" />}
                  </span>
                )}
                <span className="max-w-[120px] truncate font-body text-xs font-medium">
                  {displayName}
                </span>
              </Link>

              <button
                type="button"
                onClick={logout}
                title="Sign Out"
                aria-label="Sign Out"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-[#A1A1A1] transition-colors hover:border-red-500/40 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth && onOpenAuth('login')}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 font-body text-xs font-medium text-white transition-colors hover:border-[#F26B0F]/60 hover:bg-white/[0.08]"
            >
              Sign In / Sign Up
            </button>
          )}

          <button
            type="button"
            onClick={handleOrder}
            className="savorelle-pill-btn px-5 py-2 text-xs sm:text-sm"
          >
            <span>Order Now</span>
            <span className="arrow-circle">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.06] bg-[#0A0A0A]/95 px-6 py-6 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-4">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="font-body text-base text-[#A1A1A1] transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.06] pt-5">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 text-sm text-white"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F26B0F] text-xs font-bold text-black">
                    {avatarInitials}
                  </span>
                  <span>{displayName}</span>
                </Link>
                <div className="flex items-center gap-2">
                  <Link
                    to="/cart"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white"
                  >
                    Cart ({cartCount})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                    className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-[#A1A1A1]"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth && onOpenAuth('login');
                }}
                className="w-full rounded-full border border-white/15 bg-white/[0.04] py-3 font-body text-sm font-medium text-white"
              >
                Sign In / Sign Up
              </button>
            )}
            <button
              type="button"
              onClick={handleOrder}
              className="savorelle-pill-btn w-full justify-center py-3 text-sm"
            >
              <span>Order Now</span>
              <span className="arrow-circle">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
