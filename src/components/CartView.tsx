import React from 'react';
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ShoppingBag,
  AlertTriangle,
} from 'lucide-react';
import { CartItem } from '../types';
import { ItemArtwork } from './ItemArtwork';

interface CartViewProps {
  items: CartItem[];
  tableNumber: string;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedToCheckout: () => void;
  onBrowseMenu: () => void;
}

export const CartView: React.FC<CartViewProps> = ({
  items,
  tableNumber,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onBrowseMenu,
}) => {
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Aggregate quantities per product to check against live stock
  const productTotals = items.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.product.id] = (acc[entry.product.id] ?? 0) + entry.quantity;
    return acc;
  }, {});

  const hasUnavailableItems = items.some((entry) => {
    const stock = entry.product.stockQuantity ?? 20;
    const totalForProduct = productTotals[entry.product.id] ?? entry.quantity;
    return (
      entry.product.status === 'Sold Out' ||
      stock <= 0 ||
      totalForProduct > stock
    );
  });

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#3B2418]/10 shadow-sm p-8 sm:p-12 text-center max-w-xl mx-auto space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#F5E9D0] text-[#3B2418] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#3B2418]">
            Your cart is empty
          </h1>
          <p className="text-sm text-[#6B4226]/85 max-w-sm mx-auto">
            Pick freshly brewed tea, filter coffee, or hot snacks from today&apos;s menu for{' '}
            <span className="font-semibold text-[#3B2418]">{tableNumber}</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseMenu}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-sm font-semibold hover:bg-[#6B4226] transition-colors cursor-pointer"
        >
          <span>Explore Menu</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#6B4226] mb-1">
            {tableNumber} · {totalCount} {totalCount === 1 ? 'item' : 'items'} selected
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3B2418]">
            Your Order Cart
          </h1>
        </div>
        <button
          type="button"
          onClick={onBrowseMenu}
          className="text-sm font-semibold text-[#6F8F45] hover:text-[#3B2418] cursor-pointer"
        >
          + Add more items
        </button>
      </div>

      {hasUnavailableItems && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FEF3C7] border border-[#F59E0B]/40 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#92400E]"
        >
          <AlertTriangle
            className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>
            Some items in your cart are sold out or exceed available stock. Please update or remove them before checking out.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#3B2418]/10 shadow-sm divide-y divide-[#3B2418]/10">
          {items.map((entry) => {
            const lineTotal = entry.product.price * entry.quantity;
            const stock = entry.product.stockQuantity ?? 20;
            const isSoldOut = entry.product.status === 'Sold Out' || stock <= 0;
            const totalForProduct =
              productTotals[entry.product.id] ?? entry.quantity;
            const exceedsStock = !isSoldOut && totalForProduct > stock;
            const atMaxStock = isSoldOut || totalForProduct >= stock;

            return (
              <div
                key={entry.cartItemId}
                className={`p-4 sm:p-5 flex items-start sm:items-center gap-4 ${
                  isSoldOut ? 'bg-[#FAF4E8]/45' : ''
                }`}
              >
                <ItemArtwork
                  item={entry.product}
                  className={`w-20 h-16 sm:w-24 sm:h-20 rounded-xl shrink-0 ${
                    isSoldOut ? 'grayscale-[55%] opacity-75' : ''
                  }`}
                />

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-[#222222] truncate">
                        {entry.product.name}
                      </h2>
                      <p className="text-xs text-[#6B4226]/80">
                        ₹{entry.product.price} each
                        {entry.selectedOption ? ` · ${entry.selectedOption}` : ''}
                      </p>
                      {isSoldOut && (
                        <p className="text-xs font-semibold text-[#B91C1C] mt-0.5">
                          Sold Out — please remove to continue
                        </p>
                      )}
                      {exceedsStock && (
                        <p className="text-xs font-semibold text-[#B45309] mt-0.5 tabular-nums">
                          Only {stock} available in stock — please reduce quantity
                        </p>
                      )}
                    </div>
                    <span className="text-base font-bold text-[#3B2418] tabular-nums shrink-0">
                      ₹{lineTotal}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-xl border border-[#3B2418]/15 bg-[#FAF4E8]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(entry.cartItemId, -1)}
                        aria-label={`Decrease ${entry.product.name} quantity`}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#3B2418] hover:bg-[#3B2418]/8 rounded-l-xl cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold text-[#222222] tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(entry.cartItemId, 1)}
                        disabled={atMaxStock}
                        aria-label={`Increase ${entry.product.name} quantity`}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#3B2418] hover:bg-[#3B2418]/8 disabled:opacity-40 rounded-r-xl cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(entry.cartItemId)}
                      aria-label={`Remove ${entry.product.name}`}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 text-xs font-medium text-[#6B4226]/75 hover:text-[#B91C1C] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span className="hidden sm:inline">Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary & Checkout Action */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#3B2418]/10 shadow-sm p-5 sm:p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#3B2418]">
            Bill Summary
          </h2>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-[#222222]/80">
              <span>Table</span>
              <span className="font-semibold text-[#3B2418]">{tableNumber}</span>
            </div>
            <div className="flex items-center justify-between text-[#222222]/80">
              <span>Subtotal ({totalCount} items)</span>
              <span className="font-medium tabular-nums">₹{subtotal}</span>
            </div>
            <div className="flex items-center justify-between text-[#222222]/80">
              <span>Table Service</span>
              <span className="font-medium text-[#6F8F45]">Included</span>
            </div>
            <div className="pt-3 border-t border-[#3B2418]/10 flex items-center justify-between">
              <span className="text-base font-semibold text-[#3B2418]">Total</span>
              <span className="text-xl font-bold text-[#3B2418] tabular-nums">
                ₹{subtotal}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={hasUnavailableItems}
            onClick={onProceedToCheckout}
            className={`w-full min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 ${
              hasUnavailableItems
                ? 'bg-[#3B2418]/25 text-[#3B2418]/60 cursor-not-allowed'
                : 'bg-[#3B2418] text-[#FAF4E8] hover:bg-[#6B4226] active:scale-[0.98] cursor-pointer'
            }`}
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </div>
  );
};
