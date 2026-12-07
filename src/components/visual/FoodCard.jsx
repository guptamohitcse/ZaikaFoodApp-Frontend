import React from 'react';
import { motion } from 'framer-motion';
import CheeseDrip from './CheeseDrip';
import Steam from './Steam';
import './FoodCard.css';

/**
 * Appetizing rounded food card with glass price chip and animated effects
 */
export const FoodCard = ({ item, type = 'pizza', className = '', floatDuration = 4, delay = 0 }) => {
  const isPizza = type === 'pizza';
  const isBiryani = type === 'biryani';

  return (
    <motion.div
      className={`food-card-wrapper ${className}`}
      initial={{ opacity: 0, y: 35, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      whileHover={{ y: -6, scale: 1.04 }}
    >
      <motion.div
        className="food-card-inner"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: floatDuration, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Steam effect for Biryani */}
        {isBiryani && <Steam />}

        {/* Thumbnail Image */}
        <div className="food-card-img-box">
          <img
            src={`/images/${item.image}`}
            alt={item.name}
            width="90"
            height="90"
            loading="lazy"
            className="food-card-img"
          />
        </div>

        {/* Info & Price Tag */}
        <div className="food-card-info">
          <div className="food-card-header">
            <h4 className="food-card-name">{item.name}</h4>
            <span className="price-chip">
              <span className="chip-prefix">from</span> {item.price}
            </span>
          </div>
          <p className="food-card-note">{item.note}</p>
        </div>

        {/* Animated Cheese Drip for Pizza */}
        {isPizza && <CheeseDrip />}
      </motion.div>
    </motion.div>
  );
};

export default FoodCard;
