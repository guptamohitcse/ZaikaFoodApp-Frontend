import React from 'react';
import { useTranslation } from 'react-i18next';
import { translateCategory } from '../../../i18n/foodTranslations';

export const CategoryNavigation = ({ categories = [], activeCategory = '', onSelectCategory }) => {
  const { i18n } = useTranslation();

  return (
    <nav className="w-full overflow-x-auto no-scrollbar py-4" aria-label="Menu categories">
      <div className="flex items-center gap-3 min-w-max pb-1">
        {categories.map((cat) => {
          const isActive = cat.toLowerCase() === activeCategory.toLowerCase();
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 border ${
                isActive
                  ? 'bg-[#F91914] text-white border-[#F91914] shadow-md'
                  : 'bg-white dark:bg-[#24100c] text-[#1a0a06] dark:text-[#F5E3CD] border-[#1a0a06]/12 dark:border-white/12 hover:border-[#F91914] hover:text-[#F91914] dark:hover:text-[#FFD750]'
              }`}
            >
              {translateCategory(cat, i18n.language)}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default CategoryNavigation;
