import React from 'react';
import { brandConfig } from '../../config/brand.config';
import { useTranslation } from 'react-i18next';
import './CravFooter.css';

const JUGGLE_ITEMS = [
  { src: '/images/ingredients/lettuce.png', alt: 'Lettuce', left: '10%', dur: '1.35s', delay: '0s',    rot: '-28deg' },
  { src: '/images/ingredients/tomato.png',  alt: 'Tomato',  left: '34%', dur: '1.45s', delay: '0.35s', rot: '32deg'  },
  { src: '/images/ingredients/cheese.png',  alt: 'Cheese',  left: '58%', dur: '1.3s',  delay: '0.7s',  rot: '-24deg' },
  { src: '/images/ingredients/patty.png',   alt: 'Patty',   left: '79%', dur: '1.4s',  delay: '0.2s',  rot: '26deg'  },
];

export const CravFooter = ({ onLoginClick }) => {
  const { t } = useTranslation();

  const navLinks = [
    { key: 'HOME', label: t('home'), href: '#top' },
    { key: 'MENU', label: t('menu'), href: '#menu-preview' },
    { key: 'SPICES', label: t('spices'), href: '#spices' },
    { key: 'SIGN IN', label: t('signIn'), href: '#auth-form' },
  ];

  return (
    <footer className="cf-footer">
      <div className="cf-inner">
        <div className="cf-top">
          <div className="cf-brand-block">
            <span className="cf-brand-name">{brandConfig.restaurantName.toUpperCase()}</span>
            <p className="cf-brand-tagline">{brandConfig.tagline}</p>
          </div>

          <nav className="cf-nav" aria-label="Footer navigation">
            {navLinks.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={(e) => {
                  if (item.key === 'SIGN IN' && onLoginClick) {
                    e.preventDefault();
                    onLoginClick();
                  }
                }}
                className="cf-nav-link"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="cf-divider" />

        <div className="cf-bottom">
          <p className="cf-copyright">
            &copy; {new Date().getFullYear()} {brandConfig.restaurantName} &mdash; {t('allRightsReserved')}
          </p>
          <p className="cf-made">{t('footerStrip')}</p>
        </div>
      </div>

      {/* Giant ZAIKA Display Wordmark + Ingredients Jumping Up From Below */}
      <div className="cf-stage">
        <div className="cf-giant-logo" aria-hidden="true">
          {brandConfig.restaurantName.toUpperCase()}
        </div>

        <div className="cf-juggle-layer" aria-hidden="true">
          {JUGGLE_ITEMS.map((item, idx) => (
            <img
              key={idx}
              src={item.src}
              alt={item.alt}
              loading="lazy"
              className="cf-juggle-item"
              style={{
                left: item.left,
                '--jdur': item.dur,
                '--jdelay': item.delay,
                '--jrot': item.rot,
              }}
            />
          ))}
        </div>
      </div>
    </footer>
  );
};

export default CravFooter;
