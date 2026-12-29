import React, { useMemo, useState } from 'react';
import { Minus, Plus, Search, X, RotateCcw } from 'lucide-react';
import { MENU_CATEGORIES } from '../../data/menuData';
import { Category, MenuItem, StockMap } from '../../types';

interface StaffStockTabProps {
  items: MenuItem[];
  stockMap: StockMap;
  onUpdateStock: (itemId: string, nextQuantity: number) => void;
}

export const StaffStockTab: React.FC<StaffStockTabProps> = ({
  items,
  stockMap,
  onUpdateStock,
}) => {
  const [category, setCategory] = useState<'All' | Category>('All');
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [items, category, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#3B2418]">
            Daily Stock Management
          </h2>
          <p className="text-xs text-[#6B4226]/85">
            Adjust item quantities. Reaching 0 automatically marks the item Sold Out on the customer menu.
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <Search
            className="w-4 h-4 text-[#6B4226]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu item..."
            aria-label="Search inventory items"
            className="w-full min-h-[40px] pl-9 pr-8 py-2 rounded-xl bg-white border border-[#3B2418]/15 text-xs text-[#222222] placeholder:text-[#6B4226]/55 focus:outline-none focus:border-[#6F8F45]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear stock search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6B4226] hover:text-[#3B2418] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {MENU_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#6F8F45] text-white'
                  : 'bg-white text-[#3B2418] border border-[#3B2418]/12 hover:border-[#6F8F45]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Inventory Rows */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-10 text-center space-y-2.5">
          <p className="font-display text-lg font-semibold text-[#3B2418]">
            No matching items found
          </p>
          <p className="text-xs text-[#6B4226]/80">
            Clear your search or switch back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold hover:bg-[#6B4226] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 divide-y divide-[#3B2418]/10">
          {filteredItems.map((item) => {
            const qty = stockMap[item.id] ?? 0;
            const isSoldOut = item.status === 'Sold Out';
            const isLow = item.status === 'Low Stock';

            return (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#222222]">
                      {item.name}
                    </span>
                    <span aria-hidden="true" className="text-[#6B4226]/45">
                      —
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        isSoldOut
                          ? 'text-[#6B7280]'
                          : isLow
                            ? 'text-[#B45309]'
                            : 'text-[#6F8F45]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B4226]/80 tabular-nums">
                    {item.category} · ₹{item.price}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <div className="inline-flex items-center rounded-xl border border-[#3B2418]/15 bg-[#FAF4E8]">
                    <button
                      type="button"
                      onClick={() => onUpdateStock(item.id, Math.max(0, qty - 1))}
                      aria-label={`Decrease stock for ${item.name}`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#3B2418] hover:bg-[#3B2418]/8 rounded-l-xl cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold text-[#222222] tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateStock(item.id, qty + 1)}
                      aria-label={`Increase stock for ${item.name}`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#3B2418] hover:bg-[#3B2418]/8 rounded-r-xl cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {qty > 0 ? (
                    <button
                      type="button"
                      onClick={() => onUpdateStock(item.id, 0)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#3B2418]/20 text-xs font-semibold text-[#3B2418] hover:bg-[#FEF2F2] hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Mark Sold Out
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onUpdateStock(item.id, 15)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#6F8F45] text-white text-xs font-semibold hover:bg-[#5f7c3a] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Restock (15)</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
