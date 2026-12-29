import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  LayoutGrid,
  PackageCheck,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import {
  MenuItem,
  Order,
  OrderStatus,
  StockMap,
  TableOverrideMap,
  TableStatus,
} from '../../types';
import { BrandLogo } from '../BrandLogo';
import { StaffOrdersTab } from './StaffOrdersTab';
import { StaffTablesTab } from './StaffTablesTab';
import { StaffStockTab } from './StaffStockTab';

type StaffTab = 'orders' | 'tables' | 'stock';

interface StaffDashboardProps {
  staffUser: string;
  orders: Order[];
  menuItems: MenuItem[];
  stockMap: StockMap;
  tableOverrides: TableOverrideMap;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onMarkOrderPaid: (orderId: string) => void;
  onSetTableStatus: (table: string, status: TableStatus | null) => void;
  onUpdateStock: (itemId: string, nextQuantity: number) => void;
  onLogout: () => void;
  onGoToCustomerSite: () => void;
}

export const StaffDashboard: React.FC<StaffDashboardProps> = ({
  staffUser,
  orders,
  menuItems,
  stockMap,
  tableOverrides,
  onUpdateOrderStatus,
  onMarkOrderPaid,
  onSetTableStatus,
  onUpdateStock,
  onLogout,
  onGoToCustomerSite,
}) => {
  const [activeTab, setActiveTab] = useState<StaffTab>('orders');

  const counts = useMemo(() => {
    return {
      newOrders: orders.filter(
        (o) => o.status === 'Order Received' || o.status === 'Accepted'
      ).length,
      preparing: orders.filter((o) => o.status === 'Preparing').length,
      ready: orders.filter((o) => o.status === 'Ready').length,
      completed: orders.filter((o) => o.status === 'Served').length,
    };
  }, [orders]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5E9D0] text-[#222222]">
      {/* Staff Top Navigation */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#3B2418] text-[#FAF4E8] border-b border-[#FAF4E8]/10">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <BrandLogo inverted size="sm" />
            <span className="text-xs font-medium text-[#F5E9D0]/75 whitespace-nowrap">
              Staff Panel
            </span>
          </div>

          <nav
            aria-label="Staff navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {(
              [
                { id: 'orders', label: 'Orders' },
                { id: 'tables', label: 'Tables' },
                { id: 'stock', label: 'Stock' },
              ] as { id: StaffTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-[#F5E9D0]/75 hover:text-white'
                  }`}
                >
                  {tab.label}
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

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onGoToCustomerSite}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FAF4E8]/10 text-[#FAF4E8] text-xs font-medium hover:bg-[#FAF4E8]/20 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Customer Site</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#6B4226] text-[#FAF4E8] text-xs font-semibold hover:bg-[#825130] transition-colors whitespace-nowrap cursor-pointer"
              aria-label={`Sign out ${staffUser}`}
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-12 space-y-6">
        {/* Compact Dashboard Header & 4 KPI Cards */}
        <section aria-label="Order summary metrics" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#3B2418]">
                Daily Shop Operations
              </h1>
              <p className="text-xs text-[#6B4226]">
                Signed in as <span className="font-semibold text-[#3B2418]">{staffUser}</span> · Orders, Payments &amp; Stock
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-4">
              <p className="text-xs text-[#6B4226]">New Orders</p>
              <p className="text-2xl font-bold text-[#3B2418] tabular-nums mt-1">
                {counts.newOrders}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-4">
              <p className="text-xs text-[#6B4226]">Preparing Orders</p>
              <p className="text-2xl font-bold text-[#B45309] tabular-nums mt-1">
                {counts.preparing}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-4">
              <p className="text-xs text-[#6B4226]">Ready Orders</p>
              <p className="text-2xl font-bold text-[#6F8F45] tabular-nums mt-1">
                {counts.ready}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-4">
              <p className="text-xs text-[#6B4226]">Completed Orders</p>
              <p className="text-2xl font-bold text-[#222222] tabular-nums mt-1">
                {counts.completed}
              </p>
            </div>
          </div>
        </section>

        {/* Tab Workspace */}
        {activeTab === 'orders' && (
          <StaffOrdersTab
            orders={orders}
            onUpdateStatus={onUpdateOrderStatus}
            onMarkPaid={onMarkOrderPaid}
          />
        )}

        {activeTab === 'tables' && (
          <StaffTablesTab
            orders={orders}
            tableOverrides={tableOverrides}
            onSetTableStatus={onSetTableStatus}
          />
        )}

        {activeTab === 'stock' && (
          <StaffStockTab
            items={menuItems}
            stockMap={stockMap}
            onUpdateStock={onUpdateStock}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile staff navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF4E8]/95 backdrop-blur-md border-t border-[#3B2418]/12 pb-safe"
      >
        <div className="grid grid-cols-3 h-[58px] max-w-lg mx-auto">
          {(
            [
              { id: 'orders', label: 'Orders', icon: ClipboardList },
              { id: 'tables', label: 'Tables', icon: LayoutGrid },
              { id: 'stock', label: 'Stock', icon: PackageCheck },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 cursor-pointer ${
                  active ? 'text-[#3B2418]' : 'text-[#6B4226]/70'
                }`}
              >
                <Icon
                  className={`w-[21px] h-[21px] ${
                    active ? 'text-[#6F8F45] stroke-[2.25]' : 'stroke-[1.75]'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`text-[11px] leading-none ${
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
    </div>
  );
};
