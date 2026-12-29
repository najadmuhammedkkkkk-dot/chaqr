import React from 'react';
import { ArrowRight, QrCode, Sparkles, Clock } from 'lucide-react';
import { Category, MenuItem } from '../types';
import { BrandLogo } from './BrandLogo';
import { ItemArtwork } from './ItemArtwork';

interface WelcomeViewProps {
  tableNumber: string;
  onStartOrdering: (category?: 'All' | Category) => void;
  onSelectProduct: (item: MenuItem) => void;
  featuredItems: MenuItem[];
  onOpenTableModal: () => void;
  hasActiveOrders: boolean;
  onViewOrders: () => void;
}

const CATEGORIES: { label: Category; note: string }[] = [
  { label: 'Tea & Hot Drinks', note: 'Normal tea, ginger chai, coffee & Boost' },
  { label: 'Snacks', note: 'Pazhampori, samosa, vada & hot puffs' },
  { label: 'Quick Bites', note: 'Sandwiches & hot bread omelette' },
  { label: 'Cold Drinks', note: 'Lime juice, mint lime, soda & water' },
  { label: 'Desserts', note: 'Fresh cake slice & biscuit combo' },
];

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  tableNumber,
  onStartOrdering,
  onSelectProduct,
  featuredItems,
  onOpenTableModal,
  hasActiveOrders,
  onViewOrders,
}) => {
  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Hero Section: Balanced 2-Column Split on Desktop, Clean Focused Stack on Mobile */}
      <section className="bg-white rounded-3xl shadow-sm border border-[#3B2418]/10 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <BrandLogo size="lg" />
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5E9D0] text-[#3B2418] text-xs font-semibold whitespace-nowrap shrink-0">
                  <QrCode className="w-3.5 h-3.5 text-[#6F8F45]" aria-hidden="true" />
                  <span>{tableNumber}</span>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-[#6F8F45]">
                  Smart Tea Shop Ordering
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#3B2418] leading-[1.08] text-balance">
                  Scan. Order. Enjoy.
                </h1>
                <p className="text-base text-[#222222]/80 max-w-md leading-relaxed">
                  Freshly brewed tea, frothy filter coffee, crispy snacks, and quick bites
                  brought straight to <span className="font-semibold text-[#3B2418]">{tableNumber}</span>.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onStartOrdering('All')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-sm font-semibold hover:bg-[#6B4226] active:scale-[0.98] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F8F45]"
                >
                  <span>Start Ordering</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                {hasActiveOrders && (
                  <button
                    type="button"
                    onClick={onViewOrders}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl border border-[#3B2418]/20 text-[#3B2418] text-sm font-semibold hover:bg-[#F5E9D0]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Clock className="w-4 h-4 text-[#6F8F45]" aria-hidden="true" />
                    <span>Track My Order</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B4226]">
                <span>{tableNumber} Active</span>
                <span aria-hidden="true">·</span>
                <span>Freshly brewed per order</span>
                <span aria-hidden="true">·</span>
                <span>UPI or Cash at Counter</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[240px] sm:min-h-[320px] lg:min-h-[420px] bg-[#3B2418]">
            <img
              src="/src/assets/images/hero_teaqr_table_1797231366430.jpg"
              alt="Steaming ceramic cup of masala chai and crisp golden samosa on a wooden tea house table"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:absolute lg:inset-0 object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#3B2418]/65 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#3B2418]/20 lg:via-transparent lg:to-transparent"
            />
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 flex items-center justify-between text-xs text-[#FAF4E8]">
              <span className="font-medium tracking-tight">
                {tableNumber} · House Normal Tea &amp; Samosa
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Category Entry */}
      <section aria-labelledby="browse-categories-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="browse-categories-heading"
            className="font-display text-2xl font-semibold text-[#3B2418]"
          >
            Browse by Category
          </h2>
          <button
            type="button"
            onClick={() => onStartOrdering('All')}
            className="text-sm font-semibold text-[#6B4226] hover:text-[#3B2418] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Full Menu
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => onStartOrdering(cat.label)}
              className="group text-left p-4 rounded-2xl bg-white border border-[#3B2418]/10 hover:border-[#6F8F45] shadow-sm hover:-translate-y-0.5 transition-all duration-150 cursor-pointer min-h-[84px] flex flex-col justify-between"
            >
              <span className="text-base font-semibold text-[#3B2418] group-hover:text-[#6F8F45] transition-colors">
                {cat.label}
              </span>
              <span className="text-xs text-[#6B4226]/80 line-clamp-2 mt-1">
                {cat.note}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Signature Picks */}
      <section aria-labelledby="signatures-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2
              id="signatures-heading"
              className="font-display text-2xl font-semibold text-[#3B2418]"
            >
              Customer Favourites Today
            </h2>
            <p className="text-sm text-[#6B4226]/85 mt-0.5">
              Tap any item to customize or add straight to your table order
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartOrdering('All')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#6F8F45] hover:text-[#3B2418] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>See all</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredItems.slice(0, 3).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectProduct(item)}
              className="group text-left bg-white rounded-2xl border border-[#3B2418]/10 shadow-sm overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all duration-150 cursor-pointer flex flex-col"
            >
              <ItemArtwork item={item} className="aspect-[4/3] w-full" />
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-[#6B4226]/80">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.prepTime}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#6F8F45] font-medium">{item.status}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#222222] group-hover:text-[#3B2418]">
                    {item.name}
                  </h3>
                  <p className="text-sm text-[#222222]/70 line-clamp-2">
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#3B2418]/8">
                  <span className="text-base font-bold text-[#3B2418] tabular-nums">
                    ₹{item.price}
                  </span>
                  <span className="text-xs font-semibold text-[#6F8F45] group-hover:underline">
                    View details
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
