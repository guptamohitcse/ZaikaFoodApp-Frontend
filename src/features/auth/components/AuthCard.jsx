import React from 'react';
import { motion } from 'framer-motion';
import { brandConfig } from '../../../config/brand.config';

export const AuthCard = ({ children, title, subtitle }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    style={{
      width: '100%', maxWidth: '420px',
      background: '#ffffff',
      borderRadius: '20px',
      padding: 'clamp(28px, 5vw, 40px)',
      boxShadow: '0 20px 60px -10px rgba(26,10,6,0.12), 0 4px 24px rgba(0,0,0,0.06)',
      border: '1px solid rgba(26,10,6,0.06)',
      position: 'relative', overflow: 'hidden',
    }}
  >
    {/* Accent top bar */}
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0,
      height: '3px',
      background: 'linear-gradient(90deg, #d62828, #ff6b35, #ffb703)',
    }} />

    {/* Logo mark */}
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
      <div style={{
        width: '36px', height: '36px', borderRadius: '10px',
        background: '#d62828', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '0.9rem', color: '#fff',
        letterSpacing: '0.04em',
      }}>
        Z
      </div>
      <span style={{
        fontFamily: "'Syne', sans-serif",
        fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.01em', color: '#1a0a06',
      }}>
        {brandConfig.restaurantName}
      </span>
    </div>

    {/* Title */}
    <div style={{ marginBottom: '24px' }}>
      <h2 style={{
        fontFamily: "'Syne', sans-serif",
        fontSize: 'clamp(1.3rem, 3vw, 1.65rem)',
        fontWeight: 800, color: '#1a0a06', margin: 0, lineHeight: 1.2,
        letterSpacing: '-0.01em',
      }}>{title}</h2>
      {subtitle && (
        <p style={{
          marginTop: '6px', fontSize: '0.82rem', color: '#8b6a5a',
          fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 500,
        }}>
          {subtitle}
        </p>
      )}
    </div>

    {children}
  </motion.div>
);

export default AuthCard;
