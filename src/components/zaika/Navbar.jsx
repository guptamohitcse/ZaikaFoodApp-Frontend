import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X, ShoppingBag, LogOut, Shield, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'Reviews', to: '/#reviews' },
  { label: 'Reserve', to: '/#reserve' },
];

export const Navbar = ({ cartCount = 0, onOpenAuth, onOpenCart }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (e, to) => {
    setMobileOpen(false);
    if (to.startsWith('/#')) {
      const el = document.querySelector(to.slice(1));
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const displayName = user?.fullName || user?.username || 'Account';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[#ffb703]/20 bg-[#140806]/95 py-3'
          : 'bg-[#140806]/80 py-4'
      }`}
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ffb703] font-display text-lg font-bold text-[#140806]">
            Z
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-[#F5E3CD]">
            Zaika<span className="text-[#ffb703]">.</span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={(e) => handleLinkClick(e, item.to)}
              className="font-body text-sm font-medium text-[#c9ab8f] transition-colors hover:text-[#ffb703]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => (onOpenCart ? onOpenCart() : navigate('/cart'))}
            aria-label={`Open cart (${cartCount} items)`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#ffb703]/25 bg-[#1f0e0a] text-[#F5E3CD] hover:border-[#ffb703]"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="tabular-nums absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ffb703] px-1 text-[11px] font-bold text-[#140806]">
                {cartCount}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/settings/security"
                aria-label="Security settings"
                title="Security & 2FA Settings"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#ffb703]/25 bg-[#1f0e0a] text-[#c9ab8f] hover:border-[#ffb703] hover:text-white"
              >
                <Shield className="h-5 w-5" strokeWidth={1.5} />
              </Link>

              <Link
                to="/orders"
                className="flex h-11 items-center gap-2.5 rounded-full border border-[#ffb703]/25 bg-[#1f0e0a] pl-1.5 pr-4 text-sm text-[#F5E3CD] hover:border-[#ffb703]"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={displayName}
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffb703] text-xs font-bold text-[#140806]">
                    {initials || <UserIcon className="h-4 w-4" strokeWidth={1.5} />}
                  </span>
                )}
                <span className="max-w-[110px] truncate font-body text-xs font-medium">
                  {displayName}
                </span>
              </Link>

              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#ffb703]/25 bg-[#1f0e0a] text-[#c9ab8f] hover:text-white"
              >
                <LogOut className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => (onOpenAuth ? onOpenAuth('login') : navigate('/login'))}
              className="h-11 rounded-full border border-[#ffb703]/30 bg-[#1f0e0a] px-5 font-body text-xs font-semibold text-[#F5E3CD] hover:border-[#ffb703]"
            >
              Sign in / Sign up
            </button>
          )}

          <Link to="/menu" className="zaika-pill-btn h-11 px-5 text-sm">
            <span>Order now</span>
            <span className="arrow-circle">
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle navigation menu"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#ffb703]/25 bg-[#1f0e0a] text-[#F5E3CD] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#ffb703]/15 bg-[#140806] px-6 py-6 md:hidden">
          <nav className="flex flex-col gap-4">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => handleLinkClick(e, item.to)}
                className="font-body text-base text-[#c9ab8f] hover:text-[#ffb703]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-6 flex flex-col gap-3 border-t border-[#ffb703]/15 pt-5">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <Link to="/settings/security" onClick={() => setMobileOpen(false)} className="text-sm text-[#F5E3CD]">
                  {displayName} · Security
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="rounded-full border border-[#ffb703]/25 px-4 py-2 text-xs text-[#c9ab8f]"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth ? onOpenAuth('login') : navigate('/login');
                }}
                className="h-11 w-full rounded-full border border-[#ffb703]/30 bg-[#1f0e0a] font-body text-sm font-medium text-[#F5E3CD]"
              >
                Sign in / Sign up
              </button>
            )}
            <Link to="/menu" onClick={() => setMobileOpen(false)} className="zaika-pill-btn h-11 w-full justify-center text-sm">
              <span>Order now</span>
              <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
