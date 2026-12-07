import React, { useState, useEffect } from 'react';
import { Plus, Leaf, Flame, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { translateProductName, translateProductDesc } from '../../../i18n/foodTranslations';
import './ProductCard.css';

export const ProductCard = ({ product, onAddToCart, isAdding = false, onOpenRating }) => {
  const { t, i18n } = useTranslation();
  const initialImg =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls[0]
      : '/images/food-placeholder.svg';

  const [imgSrc, setImgSrc] = useState(initialImg);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    setImgSrc(
      product.imageUrls && product.imageUrls.length > 0
        ? product.imageUrls[0]
        : '/images/food-placeholder.svg'
    );
  }, [product]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y, active: true });
  };

  const price = Number(product.price).toFixed(2);
  const displayName = translateProductName(product.name, i18n.language);
  const displayDesc = translateProductDesc(product.description, i18n.language);
  const avgRating = Number(product.averageRating || 0);
  const ratingCount = Number(product.ratingCount || 0);

  return (
    <div className="zpc-card">
      <div
        className="zpc-img-wrap overflow-hidden cursor-zoom-in"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setZoomOrigin((z) => ({ ...z, active: false }))}
      >
        <img
          src={imgSrc}
          alt={displayName}
          loading="lazy"
          onError={() => setImgSrc('/images/food-placeholder.svg')}
          style={{
            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
            transform: zoomOrigin.active ? 'scale(1.28)' : 'scale(1)',
            transition: 'transform 160ms ease-out',
          }}
          className="zpc-img"
        />
        <span className={`zpc-badge ${product.veg ? 'veg' : 'nonveg'}`}>
          {product.veg ? <Leaf size={11} /> : <Flame size={11} />}
          {product.veg ? t('veg') : t('nonVeg')}
        </span>
        {product.hotItem && (
          <span className="zpc-hot-badge">
            <Flame size={11} /> Hot Item
          </span>
        )}
        {product.stock <= 0 && <div className="zpc-oos">{t('outOfStock')}</div>}
      </div>

      <div className="zpc-body">
        <h3 className="zpc-name">{displayName}</h3>
        <p className="zpc-desc">{displayDesc}</p>

        {/* Read-only Star Rating Display below food description */}
        <div className="mt-1.5 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <span className="inline-flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={12}
                className={
                  n <= Math.round(avgRating)
                    ? 'fill-[#FFD750] text-[#FFD750]'
                    : 'text-gray-300 dark:text-white/25'
                }
              />
            ))}
          </span>
          <span className="text-[11px] font-medium text-amber-800 dark:text-[#FFD750]">
            {ratingCount > 0 ? `${avgRating.toFixed(1)} (${ratingCount})` : 'No ratings yet'}
          </span>
        </div>

        <div className="zpc-footer">
          <span className="zpc-price">&#8377;{price}</span>
          <button
            onClick={() => onAddToCart(product)}
            disabled={isAdding || product.stock <= 0}
            className="zpc-btn"
          >
            <Plus size={15} />
            <span>{isAdding ? t('adding') : t('add')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
