import React from 'react';
import { Home, UtensilsCrossed, ClipboardList, ShoppingBag, QrCode } from 'lucide-react';
import { CustomerView } from '../types';
import { BrandLogo } from './BrandLogo';

interface HeaderNavProps {
  activeView: CustomerView;
  onNavigate: (view: CustomerView) => void;
  tableNumber: string;
  onOpenTableModal: () => void;
  cartCount: number;
  activeOrderCount: number;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeView,
  onNavigate,
  tableNumber,
  onOpenTableModal,
  cartCount,
  activeOrderCount,
}) => {
  const isNavActive = (view: CustomerView) => {
    if (view === 'cart' && activeView === 'checkout') return true;
    if (view === 'orders' && activeView === 'confirmation') return true;
    return activeView === view;
  };

  return (
    <>
      {/* Top Header Bar: 52px compact on mobile, clean 3-zone contract on desktop */}
      <header className="sticky top-0 z-30 h-[52px] md:h-16 bg-[#FAF4E8]/92 backdrop-blur-md border-b border-[#3B2418]/10">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6F8F45] rounded-md cursor-pointer"
            aria-label="ChaQR Home"
          >
            <BrandLogo size="sm" />
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'menu', label: 'Menu' },
                {
                  id: 'orders',
                  label: activeOrderCount > 0 ? `Orders (${activeOrderCount})` : 'Orders',
                },
                {
                  id: 'cart',
                  label: cartCount > 0 ? `Cart (${cartCount})` : 'Cart',
                },
              ] as { id: CustomerView; label: string }[]
            ).map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6F8F45] ${
                    active
                      ? 'text-[#3B2418] font-semibold'
                      : 'text-[#6B4226]/80 hover:text-[#3B2418]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#6F8F45] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Detected Table QR Indicator */}
          <div
            className="inline-flex items-center gap-1.5 min-h-[36px] md:min-h-[40px] px-3 py-1.5 rounded-lg bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold tracking-tight whitespace-nowrap shrink-0"
            aria-label={`Detected ${tableNumber}`}
          >
            <QrCode className="w-3.5 h-3.5 text-[#6F8F45]" aria-hidden="true" />
            <span>{tableNumber}</span>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar (58px tall, >=44px touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF4E8]/95 backdrop-blur-md border-t border-[#3B2418]/12 pb-safe"
      >
        <div className="grid grid-cols-4 h-[58px] max-w-lg mx-auto">
          {(
            [
              { id: 'home', label: 'Home', icon: Home, badge: 0 },
              { id: 'menu', label: 'Menu', icon: UtensilsCrossed, badge: 0 },
              { id: 'orders', label: 'Orders', icon: ClipboardList, badge: activeOrderCount },
              { id: 'cart', label: 'Cart', icon: ShoppingBag, badge: cartCount },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = isNavActive(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] gap-0.5 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#6F8F45] ${
                  active ? 'text-[#3B2418]' : 'text-[#6B4226]/70'
                }`}
              >
                <span className="relative inline-flex items-center justify-center">
                  <Icon
                    className={`w-[21px] h-[21px] transition-transform duration-150 ${
                      active ? 'stroke-[2.3] text-[#6F8F45]' : 'stroke-[1.75]'
                    }`}
                    aria-hidden="true"
                  />
                  {tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#3B2418] text-[#FAF4E8] text-[10px] font-bold tabular-nums flex items-center justify-center">
                      {tab.badge}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[11px] leading-none tracking-tight whitespace-nowrap ${
                    active ? 'font-semibold text-[#3B2418]' : 'font-medium'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
