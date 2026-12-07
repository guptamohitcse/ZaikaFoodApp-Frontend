import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export const CartIcon = ({ count = 0 }) => {
  return (
    <Link
      to="/cart"
      className="relative p-2.5 rounded-full bg-white border-2 border-[#1a0a06]/15 hover:border-[#F91914] text-[#1a0a06] transition-all duration-200 flex items-center justify-center group shadow-sm"
      aria-label="View shopping cart"
    >
      <ShoppingBag size={20} className="text-[#1a0a06] group-hover:text-[#F91914] transition-colors" />
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[21px] h-5 px-1 rounded-full bg-[#F91914] text-[#F5E3CD] text-[11px] font-black flex items-center justify-center border-2 border-white shadow-md">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
};

export default CartIcon;
