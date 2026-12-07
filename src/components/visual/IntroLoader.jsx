import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './IntroLoader.css';

const MESSAGES = [
  'Preparing your experience...',
  'Firing up the grill...',
  'Plating perfection...',
];

export const IntroLoader = ({ onDone }) => {
  const [progress, setProgress] = useState(0);
  const [msgIdx, setMsgIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const msgTimer = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % MESSAGES.length);
    }, 500);

    const progTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progTimer);
          clearInterval(msgTimer);
          setTimeout(() => {
            setVisible(false);
            if (onDone) onDone();
          }, 200);
          return 100;
        }
        return prev + 5;
      });
    }, 55);

    return () => {
      clearInterval(msgTimer);
      clearInterval(progTimer);
    };
  }, [onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="intro-overlay"
          role="dialog"
          aria-label="Page loading"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.6, ease: [0.77, 0, 0.175, 1] }}
        >
          <div className="intro-center">
            {/* Animated dot pulse */}
            <div className="intro-dots">
              <span className="intro-dot" />
              <span className="intro-dot" />
              <span className="intro-dot" />
            </div>

            <h2 className="intro-brand-text">ZAIKA</h2>
            <p className="intro-tagline">Taste that stays with you</p>
            <p className="intro-message">{MESSAGES[msgIdx]}</p>
          </div>

          <div className="intro-progress-track">
            <div className="intro-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroLoader;
