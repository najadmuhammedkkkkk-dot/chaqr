import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { MenuItem } from '../types';
import { ItemArtwork } from './ItemArtwork';

interface ProductDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (item: MenuItem, quantity: number, selectedOption?: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  item,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (item) {
      setQuantity(1);
      setSelectedOption(item.options?.[0]);
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isSoldOut =
    item.status === 'Sold Out' || (item.stockQuantity ?? 1) <= 0;
  const maxAllowed =
    typeof item.stockQuantity === 'number'
      ? Math.max(1, Math.min(15, item.stockQuantity))
      : 15;
  const effectiveQty = Math.min(quantity, maxAllowed);

  const handleConfirm = () => {
    if (isSoldOut) return;
    onAddToCart(item, effectiveQty, selectedOption);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#222222]/55 backdrop-blur-xs p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-2xl bg-[#FAF4E8] rounded-t-3xl sm:rounded-3xl shadow-xl border border-[#3B2418]/10 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-white">
          <span className="w-10 h-1.5 rounded-full bg-[#3B2418]/20" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3.5 right-3.5 z-10 min-w-[44px] min-h-[44px] rounded-full bg-white/90 text-[#3B2418] shadow-sm flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="overflow-y-auto flex-1 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-6 bg-[#F7EFE0]">
              <ItemArtwork item={item} className="aspect-[4/3] sm:h-full w-full" />
            </div>

            <div className="sm:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B4226]">
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.prepTime}</span>
                  <span aria-hidden="true">·</span>
                  {item.status === 'Available' && (
                    <span className="inline-flex items-center gap-1 text-[#6F8F45] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Available
                    </span>
                  )}
                  {item.status === 'Low Stock' && (
                    <span className="inline-flex items-center gap-1 text-[#B45309] font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      Low Stock
                    </span>
                  )}
                  {item.status === 'Sold Out' && (
                    <span className="inline-flex items-center gap-1 text-[#6B7280] font-semibold">
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Sold Out
                    </span>
                  )}
                </div>

                <div>
                  <h2
                    id="pdp-title"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[#3B2418] leading-tight"
                  >
                    {item.name}
                  </h2>
                  <p className="text-xl font-bold text-[#3B2418] tabular-nums mt-2">
                    ₹{item.price}
                  </p>
                </div>

                <p className="text-sm text-[#222222]/80 leading-relaxed">
                  {item.longDescription}
                </p>

                {item.options && item.options.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-semibold text-[#3B2418]">
                      Preparation Preference
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {item.options.map((opt) => {
                        const active = selectedOption === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSelectedOption(opt)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#6F8F45] text-white'
                                : 'bg-[#FAF4E8] text-[#3B2418] border border-[#3B2418]/15 hover:border-[#6F8F45]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#3B2418]/10 flex items-center gap-3">
                {isSoldOut ? (
                  <button
                    type="button"
                    disabled
                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#E5E0D5] text-[#6B7280] text-sm font-semibold cursor-not-allowed"
                  >
                    Currently Sold Out
                  </button>
                ) : (
                  <>
                    <div className="inline-flex items-center rounded-xl border border-[#3B2418]/15 bg-[#FAF4E8]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={effectiveQty <= 1}
                        aria-label="Decrease quantity"
                        className="min-w-[44px] min-h-[48px] flex items-center justify-center text-[#3B2418] hover:bg-[#3B2418]/8 disabled:opacity-40 rounded-l-xl cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-[#222222] tabular-nums">
                        {effectiveQty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) => Math.min(maxAllowed, q + 1))
                        }
                        disabled={effectiveQty >= maxAllowed}
                        aria-label="Increase quantity"
                        className="min-w-[44px] min-h-[48px] flex items-center justify-center text-[#3B2418] hover:bg-[#3B2418]/8 disabled:opacity-40 rounded-r-xl cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirm}
                      className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-sm font-semibold hover:bg-[#6B4226] active:scale-[0.98] transition-all cursor-pointer tabular-nums whitespace-nowrap"
                    >
                      Add to Cart · ₹{item.price * effectiveQty}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
