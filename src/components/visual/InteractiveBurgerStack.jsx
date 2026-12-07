import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import RealisticCheeseMelt from './RealisticCheeseMelt';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const EXPLODED_LAYERS = [
  {
    key: 'lettuce',
    label: 'Green Leaf',
    src: '/images/ingredients/lettuce.png',
    openY: -46,
    width: '66%',
    transform3d: 'perspective(650px) rotateX(62deg) rotateZ(90deg) scale(1.05)',
    delay: 0.03,
  },
  {
    key: 'cheese',
    label: 'Melted Cheese',
    src: '/images/ingredients/cheese.png',
    openY: -16,
    width: '62%',
    transform3d: 'perspective(650px) rotateX(64deg) rotateZ(42deg) scale(1.04)',
    delay: 0.06,
  },
  {
    key: 'tomato',
    label: 'Fresh Tomato',
    src: '/images/ingredients/tomato.png',
    openY: 14,
    width: '58%',
    transform3d: 'perspective(650px) rotateX(68deg) scale(1.02)',
    delay: 0.09,
  },
  {
    key: 'patty',
    label: 'Smash Tikki',
    src: '/images/ingredients/patty.png',
    openY: 46,
    width: '66%',
    transform3d: 'perspective(650px) rotateX(64deg) scale(1.06)',
    delay: 0.12,
  },
];

export const InteractiveBurgerStack = ({
  imgClassName = '',
  alt = 'Zaika Signature Double Smash Cheeseburger',
  triggerCount = 0,
  onBurgerClick,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!triggerCount) return;
    setIsOpen(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 4000);
  }, [triggerCount]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div
      onClick={onBurgerClick}
      className="relative flex items-center justify-center select-none cursor-pointer"
    >
      {/* Closed Real Burger */}
      <motion.img
        src="/images/burger-hero.png"
        alt={alt}
        className={imgClassName}
        animate={{
          y: isOpen ? 0 : [0, -10, 0],
          opacity: isOpen ? 0 : 1,
          scale: isOpen ? 0.96 : 1,
        }}
        whileHover={!isOpen ? { scale: 1.04 } : undefined}
        whileTap={{ scaleY: 0.92, scaleX: 1.05 }}
        transition={{
          y: isOpen
            ? { duration: 0.25, ease: SMOOTH_EASE }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
          opacity: { duration: 0.28, ease: SMOOTH_EASE },
          scale: { duration: 0.35, ease: SMOOTH_EASE },
        }}
      />

      {/* Horizontal 3D Perspective Layers (matching reference stack) */}
      <div
        aria-hidden={!isOpen}
        className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
      >
        {/* Real Top Sesame Bun */}
        <motion.img
          src="/images/burger-hero.png"
          alt="Top Bread"
          className={`${imgClassName} absolute`}
          initial={false}
          animate={{
            y: isOpen ? -52 : 0,
            opacity: isOpen ? 1 : 0,
            scale: isOpen ? 0.95 : 1,
          }}
          transition={{ duration: 0.52, ease: SMOOTH_EASE }}
          style={{
            clipPath: 'inset(10% 12% 62% 12% round 0 0 18px 18px)',
            zIndex: 20,
          }}
        />

        {/* 3D Perspective Horizontal Middle Layers: Green Leaf -> Cheese -> Tomato -> Tikki */}
        {EXPLODED_LAYERS.map((item, idx) => (
          <motion.div
            key={item.key}
            initial={false}
            animate={{
              y: isOpen ? item.openY : 0,
              opacity: isOpen ? 1 : 0,
              scale: isOpen ? 1 : 0.72,
            }}
            transition={{
              duration: 0.52,
              delay: isOpen ? item.delay : (EXPLODED_LAYERS.length - 1 - idx) * 0.02,
              ease: SMOOTH_EASE,
            }}
            style={{
              width: item.width,
              zIndex: 18 - idx,
            }}
            className="absolute flex items-center justify-center"
          >
            <img
              src={item.src}
              alt={item.label}
              style={{ transform: item.transform3d }}
              className="w-full h-auto object-contain drop-shadow-[0_14px_16px_rgba(0,0,0,0.32)]"
            />
          </motion.div>
        ))}

        {/* Real Bottom Bun */}
        <motion.img
          src="/images/burger-hero.png"
          alt="Bottom Bread"
          className={`${imgClassName} absolute`}
          initial={false}
          animate={{
            y: isOpen ? 36 : 0,
            opacity: isOpen ? 1 : 0,
            scale: isOpen ? 0.95 : 1,
          }}
          transition={{ duration: 0.52, delay: isOpen ? 0.14 : 0, ease: SMOOTH_EASE }}
          style={{
            clipPath: 'inset(74% 12% 10% 12% round 14px 14px 0 0)',
            zIndex: 12,
          }}
        />
      </div>

      <RealisticCheeseMelt triggerKey={triggerCount} />
    </div>
  );
};

export default InteractiveBurgerStack;
