import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';

interface FloatingCartBarProps {
  itemCount: number;
  totalAmount: number;
  onClick: () => void;
}

export const FloatingCartBar: React.FC<FloatingCartBarProps> = ({
  itemCount,
  totalAmount,
  onClick,
}) => {
  if (itemCount <= 0) return null;

  return (
    <div className="fixed bottom-[70px] right-4 md:bottom-7 md:right-8 z-30">
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center gap-3 min-h-[46px] pl-4 pr-3.5 py-2.5 rounded-2xl bg-[#3B2418] text-[#FAF4E8] shadow-lg shadow-[#3B2418]/25 border border-[#FAF4E8]/15 hover:bg-[#6B4226] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F8F45]"
        aria-label={`View cart with ${itemCount} items, total ₹${totalAmount}`}
      >
        <span className="relative inline-flex items-center justify-center">
          <ShoppingBag className="w-4 h-4 text-[#6F8F45]" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold tabular-nums whitespace-nowrap">
          {itemCount} {itemCount === 1 ? 'item' : 'items'} · ₹{totalAmount}
        </span>
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#6F8F45] text-white">
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
};
