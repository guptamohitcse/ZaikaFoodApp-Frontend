import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAuth } from '../../context/AuthContext';
import CustomCursor from './CustomCursor';
import Navbar from './Navbar';
import HeroStage from './HeroStage';
import DishCards from './DishCards';
import LuxurySection from './LuxurySection';
import Chefs from './Chefs';
import Testimonials from './Testimonials';
import Reservation from './Reservation';
import Footer from './Footer';
import LoginModal from './LoginModal';

gsap.registerPlugin(ScrollTrigger);

export const SavorelleExperience = ({
  initialAuthOpen = false,
  initialAuthMode = 'login',
  childrenAfterDishes = null,
}) => {
  const { isAuthenticated } = useAuth();
  const [authOpen, setAuthOpen] = useState(initialAuthOpen);
  const [authMode, setAuthMode] = useState(initialAuthMode);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, []);

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const scrollToSection = (selector) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOrderAction = () => {
    if (isAuthenticated) {
      scrollToSection('#live-menu') || scrollToSection('#menu');
    } else {
      openAuth('login');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <CustomCursor />
      <Navbar onOpenAuth={openAuth} onOrderClick={handleOrderAction} />

      <main>
        <HeroStage
          onExploreClick={() => scrollToSection(isAuthenticated ? '#live-menu' : '#menu')}
          onReserveClick={() => scrollToSection('#reserve')}
        />

        <DishCards
          onSelectDish={() => {
            if (!isAuthenticated) {
              openAuth('login');
            } else {
              scrollToSection('#live-menu');
            }
          }}
        />

        {childrenAfterDishes}

        <LuxurySection onBookClick={() => scrollToSection('#reserve')} />
        <Chefs />
        <Testimonials />
        <Reservation />
      </main>

      <Footer />

      <LoginModal
        isOpen={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
};

export default SavorelleExperience;
