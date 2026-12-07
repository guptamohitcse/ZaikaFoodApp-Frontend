import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { LogOut, User, ShieldCheck, Package, Settings, KeyRound } from 'lucide-react';
import ForgotPasswordModal from '../../features/auth/components/ForgotPasswordModal';
import toast from 'react-hot-toast';

export const ProfileDropdown = () => {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
    } catch (err) {
      toast.error('Error logging out');
    }
  };

  if (!user) return null;

  const initials = user.fullName
    ? user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : user.username.slice(0, 2).toUpperCase();

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-1.5 rounded-full bg-white/85 dark:bg-[#2a120d] hover:bg-white dark:hover:bg-[#3a1a12] transition-all border border-[#1a0a06]/20 dark:border-white/20 shadow-sm focus:outline-none"
        aria-expanded={isOpen}
      >
        <div
          style={{ background: 'linear-gradient(135deg, #7a0f1c 0%, #F91914 55%, #ff6b35 100%)' }}
          className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-md"
        >
          {initials}
        </div>
        <span className="hidden md:block text-sm font-bold text-[#1a0a06] dark:text-[#F5E3CD] pr-2">
          {user.username}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#1a0a06]/15 bg-[#FFFBF2] py-2 text-[#1a0a06] shadow-2xl z-50 dark:border-[#ffb703]/25 dark:bg-[#24100c] dark:text-[#F5E3CD]">
          <div className="border-b border-[#1a0a06]/10 px-4 py-3 dark:border-white/10">
            <p className="truncate text-sm font-bold text-[#1a0a06] dark:text-[#F5E3CD]">{user.fullName}</p>
            <p className="truncate text-xs text-[#6b4c3b] dark:text-[#c9ab8f]">{user.email}</p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#F91914]/30 bg-[#F91914]/10 px-2.5 py-0.5 text-xs font-semibold text-[#F91914] dark:text-[#ffb703]">
              <ShieldCheck size={12} />
              {user.role}
            </div>
          </div>

          <div className="py-1">
            <Link
              to="/orders"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-[#1a0a06] transition-colors hover:bg-black/5 dark:text-[#F5E3CD] dark:hover:bg-white/10"
            >
              <Package size={15} className="text-[#F91914] dark:text-[#ffb703]" />
              <span>{t('myOrders')}</span>
            </Link>
            <Link
              to="/profile"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-[#1a0a06] transition-colors hover:bg-black/5 dark:text-[#F5E3CD] dark:hover:bg-white/10"
            >
              <Settings size={15} className="text-[#F91914] dark:text-[#ffb703]" />
              <span>Profile &amp; Addresses</span>
            </Link>
            <Link
              to="/settings/security"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-[#1a0a06] transition-colors hover:bg-black/5 dark:text-[#F5E3CD] dark:hover:bg-white/10"
            >
              <ShieldCheck size={15} className="text-[#F91914] dark:text-[#ffb703]" />
              <span>Security &amp; 2FA</span>
            </Link>
            <button
              type="button"
              onClick={() => { setIsOpen(false); setForgotOpen(true); }}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-[#1a0a06] transition-colors hover:bg-black/5 dark:text-[#F5E3CD] dark:hover:bg-white/10"
            >
              <KeyRound size={15} className="text-[#ffb703]" />
              <span>{t('forgotPassword')}</span>
            </button>
            <div className="px-4 py-1.5 text-xs text-gray-400 flex items-center gap-2">
              <User size={14} />
              <span>{t('username')}: @{user.username}</span>
            </div>
          </div>

          <div className="border-t border-white/10 pt-1">
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:text-white hover:bg-red-600/30 transition-colors flex items-center gap-2 font-medium"
            >
              <LogOut size={16} />
              {t('signOut')}
            </button>
          </div>
        </div>
      )}
      <ForgotPasswordModal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} defaultEmail={user?.email || ''} />
    </div>
  );
};
