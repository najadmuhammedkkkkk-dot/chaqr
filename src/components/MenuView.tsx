import React, { useMemo, useState } from 'react';
import { Search, Plus, Minus, CheckCircle2, AlertTriangle, XCircle, X } from 'lucide-react';
import { MENU_CATEGORIES } from '../data/menuData';
import { AvailabilityStatus, Category, MenuItem } from '../types';
import { ItemArtwork } from './ItemArtwork';

interface MenuViewProps {
  items: MenuItem[];
  selectedCategory: 'All' | Category;
  onSelectCategory: (category: 'All' | Category) => void;
  onSelectProduct: (item: MenuItem) => void;
  onAddToCart: (item: MenuItem, quantity: number) => void;
  tableNumber: string;
}

const renderStatusIndicator = (status: AvailabilityStatus) => {
  if (status === 'Available') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6F8F45]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Available</span>
      </span>
    );
  }
  if (status === 'Low Stock') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B45309]">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Low Stock</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7280]">
      <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Sold Out</span>
    </span>
  );
};

export const MenuView: React.FC<MenuViewProps> = ({
  items,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
  tableNumber,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [items, selectedCategory, searchQuery]);

  const getMaxQty = (item: MenuItem) => {
    if (typeof item.stockQuantity === 'number') {
      return Math.max(1, Math.min(15, item.stockQuantity));
    }
    return 15;
  };

  const getQty = (item: MenuItem) =>
    Math.min(cardQuantities[item.id] ?? 1, getMaxQty(item));

  const updateQty = (item: MenuItem, delta: number) => {
    const maxAllowed = getMaxQty(item);
    setCardQuantities((prev) => {
      const current = prev[item.id] ?? 1;
      const next = Math.max(1, Math.min(maxAllowed, current + delta));
      return { ...prev, [item.id]: next };
    });
  };

  const handleAdd = (item: MenuItem) => {
    if (item.status === 'Sold Out' || (item.stockQuantity ?? 1) <= 0) return;
    const qty = getQty(item);
    onAddToCart(item, qty);
    setCardQuantities((prev) => ({ ...prev, [item.id]: 1 }));
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === item.id ? null : prev));
    }, 1100);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Search Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#6B4226] mb-1">
            {tableNumber} · Freshly prepared to order
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3B2418] tracking-tight">
            Today&apos;s Available Items
          </h1>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-[#6B4226]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chai, samosa, coffee..."
            aria-label="Search menu items"
            className="w-full min-h-[44px] pl-10 pr-9 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm text-[#222222] placeholder:text-[#6B4226]/55 focus:outline-none focus:border-[#6F8F45] focus:ring-2 focus:ring-[#6F8F45]/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-[#6B4226] hover:text-[#3B2418] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Menu categories"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {MENU_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectCategory(category)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F8F45] ${
                active
                  ? 'bg-[#6F8F45] text-white shadow-sm'
                  : 'bg-white text-[#3B2418] border border-[#3B2418]/12 hover:border-[#6F8F45]/60'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Menu Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-10 text-center space-y-3">
          <p className="font-display text-xl font-semibold text-[#3B2418]">
            No matching items found
          </p>
          <p className="text-sm text-[#6B4226]/80">
            Try clearing your search or switching to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onSelectCategory('All');
            }}
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-sm font-semibold hover:bg-[#6B4226] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const isSoldOut =
              item.status === 'Sold Out' || (item.stockQuantity ?? 1) <= 0;
            const maxAllowed = getMaxQty(item);
            const qty = getQty(item);
            const justAdded = recentlyAddedId === item.id;

            return (
              <article
                key={item.id}
                className={`group bg-white rounded-2xl border border-[#3B2418]/10 shadow-sm overflow-hidden flex flex-col transition-shadow duration-150 ${
                  isSoldOut ? 'opacity-80' : 'hover:shadow-md'
                }`}
              >
                {/* Clickable Image -> Product Details */}
                <button
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="relative w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#6F8F45]"
                  aria-label={`View details for ${item.name}`}
                >
                  <ItemArtwork
                    item={item}
                    className={`aspect-[4/3] w-full ${isSoldOut ? 'grayscale-[45%]' : ''}`}
                  />
                </button>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    {/* Unboxed Metadata Row */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-[#6B4226]/80 truncate">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.prepTime}</span>
                      </div>
                      {renderStatusIndicator(item.status)}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="text-left block w-full cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 className="text-lg font-semibold text-[#222222] group-hover:text-[#3B2418] transition-colors">
                          {item.name}
                        </h2>
                        <span className="text-base font-bold text-[#3B2418] tabular-nums shrink-0">
                          ₹{item.price}
                        </span>
                      </div>
                      <p className="text-sm text-[#222222]/70 mt-1 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                      {item.status === 'Low Stock' &&
                        typeof item.stockQuantity === 'number' &&
                        item.stockQuantity > 0 && (
                          <p className="text-xs font-medium text-[#B45309] mt-1 tabular-nums">
                            Only {item.stockQuantity} left
                          </p>
                        )}
                    </button>
                  </div>

                  {/* Quantity Selector & Add to Cart Row */}
                  <div className="pt-3 border-t border-[#3B2418]/8 flex items-center gap-2.5">
                    {isSoldOut ? (
                      <button
                        type="button"
                        disabled
                        className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#E5E0D5] text-[#6B7280] text-sm font-semibold cursor-not-allowed"
                      >
                        Currently Sold Out
                      </button>
                    ) : (
                      <>
                        <div
                          className="inline-flex items-center rounded-xl border border-[#3B2418]/15 bg-[#FAF4E8]"
                          aria-label={`Quantity for ${item.name}`}
                        >
                          <button
                            type="button"
                            onClick={() => updateQty(item, -1)}
                            disabled={qty <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="min-w-[40px] min-h-[44px] flex items-center justify-center text-[#3B2418] hover:bg-[#3B2418]/8 disabled:opacity-40 rounded-l-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-7 text-center text-sm font-semibold text-[#222222] tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item, 1)}
                            disabled={qty >= maxAllowed}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="min-w-[40px] min-h-[44px] flex items-center justify-center text-[#3B2418] hover:bg-[#3B2418]/8 disabled:opacity-40 rounded-r-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdd(item)}
                          className={`flex-1 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                            justAdded
                              ? 'bg-[#6F8F45] text-white'
                              : 'bg-[#3B2418] text-[#FAF4E8] hover:bg-[#6B4226]'
                          }`}
                        >
                          {justAdded ? 'Added' : 'Add to Cart'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
