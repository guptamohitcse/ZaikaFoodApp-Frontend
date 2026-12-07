import React from 'react';
import ProductCard from './ProductCard';
import { Utensils } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const ProductList = ({ products = [], onAddToCart, addingId = null, loading = false, onClearFilters, onOpenRating }) => {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-8">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
          <div key={n} className="h-80 rounded-3xl bg-white/70 dark:bg-[#24100c]/80 border-2 border-white dark:border-white/10 animate-pulse" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white/70 dark:bg-[#24100c] rounded-3xl border-2 border-white dark:border-white/10 my-6">
        <div className="w-14 h-14 rounded-2xl bg-[#F91914]/10 flex items-center justify-center text-[#F91914] mb-3">
          <Utensils size={28} />
        </div>
        <h4 className="text-xl font-bold text-[#1a0a06] dark:text-[#F5E3CD] mb-1">{t('noProductsFound')}</h4>
        <p className="text-sm text-[#6b4c3b] dark:text-[#F5E3CD]/70 mb-4">{t('noProductsSub')}</p>
        {onClearFilters && (
          <button
            onClick={onClearFilters}
            className="px-5 py-2 rounded-full bg-[#F91914] text-[#F5E3CD] text-xs font-bold hover:opacity-90 transition-opacity"
          >
            {t('clearFilters')}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-6">
      {products.map((prod) => (
        <ProductCard
          key={prod.id}
          product={prod}
          onAddToCart={onAddToCart}
          isAdding={addingId === prod.id}
          onOpenRating={onOpenRating}
        />
      ))}
    </div>
  );
};

export default ProductList;
