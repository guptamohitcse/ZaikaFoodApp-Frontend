import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Bot } from 'lucide-react';
import { brandConfig } from '../config/brand.config';
import IntroLoader from '../components/visual/IntroLoader';
import CursorTrail from '../components/visual/CursorTrail';
import HeroScene from '../components/visual/HeroScene';
import LandingSections from '../components/visual/LandingSections';
import BurgerMascot from '../components/visual/BurgerMascot';
import ReviewsAndReserveSection from '../components/visual/ReviewsAndReserveSection';
import CravFooter from '../components/visual/CravFooter';
import AiAssistantChat from '../features/assistant/AiAssistantChat';
import ZaikaAuthModal from '../features/auth/components/ZaikaAuthModal';
import './AuthLayout.css';

export const AuthLayout = ({ initialAuthOpen = false, initialAuthMode = 'login' }) => {
  const location = useLocation();
  const [authModalOpen, setAuthModalOpen] = useState(
    initialAuthOpen || location.pathname === '/signup'
  );
  const [authMode, setAuthMode] = useState(
    location.pathname === '/signup' ? 'signup' : initialAuthMode
  );
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    if (location.pathname === '/signup') {
      setAuthMode('signup');
      setAuthModalOpen(true);
    }
  }, [location.pathname]);

  const openLoginModal = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };
  const closeLoginModal = () => setAuthModalOpen(false);

  return (
    <div className="al-page" id="top">
      <IntroLoader />
      <CursorTrail />

      <header className="al-navbar">
        <a href="#top" className="al-brand">
          <span>{brandConfig.restaurantName.toUpperCase()}</span>
          <span className="al-brand-sub">BURGERS</span>
        </a>

        <nav className="al-nav-links" aria-label="Primary navigation">
          <a href="#top">Home</a>
          <a href="#top-menu">Menu</a>
          <a href="#reviews">Reviews</a>
          <a href="#reserve">Book a Table</a>
          <Link to="/offline">Game</Link>
        </nav>

        <div className="al-nav-actions">
          <Link to="/menu" className="al-pill-white">
            Order Now
          </Link>
          <button type="button" onClick={() => openLoginModal('login')} className="al-pill-plum">
            Sign In
          </button>
        </div>
      </header>

      {/* Older Zaika Burger Hero + Interactive Burger with Eyes */}
      <HeroScene onOrderClick={() => openLoginModal('login')} />
      <LandingSections onOrderClick={() => openLoginModal('login')} />
      <BurgerMascot />

      {/* Real Top 3 Reviews + Login-gated Book a Table */}
      <ReviewsAndReserveSection onRequireLogin={() => openLoginModal('login')} />

      {/* Footer */}
      <CravFooter onLoginClick={() => openLoginModal('login')} />

      {/* Floating AI Assistant */}
      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        aria-label="Open Zaika AI Assistant"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#3B0D1E] hover:bg-[#E02F24] text-[#FBF0D9] text-xs font-semibold shadow-xl border border-white/20 transition-colors cursor-pointer"
      >
        <Bot size={16} className="text-[#FFD750]" />
        <span>Zaika AI</span>
      </button>
      <AiAssistantChat open={assistantOpen} onClose={() => setAssistantOpen(false)} />

      {/* Production Auth Modal (OTP + Google OAuth + 2FA + Forgot Password) */}
      <ZaikaAuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        onClose={closeLoginModal}
      />
    </div>
  );
};

export default AuthLayout;
