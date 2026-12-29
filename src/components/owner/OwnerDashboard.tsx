import React, { useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  LayoutGrid,
  QrCode,
  Boxes,
  Tag,
  BarChart3,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import {
  MenuItem,
  Order,
  OrderStatus,
  ShopSettings,
  StaffAccount,
  StockMap,
  TableOverrideMap,
  TableStatus,
} from '../../types';
import { BrandLogo } from '../BrandLogo';
import { OwnerOverviewTab } from './OwnerOverviewTab';
import { OwnerOrdersTab } from './OwnerOrdersTab';
import { StaffTablesTab } from '../staff/StaffTablesTab';
import { OwnerInventoryTab } from './OwnerInventoryTab';
import { OwnerProductsTab } from './OwnerProductsTab';
import { OwnerAnalyticsTab } from './OwnerAnalyticsTab';
import { OwnerStaffTab } from './OwnerStaffTab';
import { OwnerSettingsTab } from './OwnerSettingsTab';
import { OwnerQrTablesTab } from './OwnerQrTablesTab';

type OwnerSection =
  | 'dashboard'
  | 'orders'
  | 'tables'
  | 'qr-tables'
  | 'inventory'
  | 'products'
  | 'analytics'
  | 'staff'
  | 'settings';

interface OwnerDashboardProps {
  ownerUser: string;
  orders: Order[];
  menuItems: MenuItem[];
  stockMap: StockMap;
  tableOverrides: TableOverrideMap;
  staffAccounts: StaffAccount[];
  shopSettings: ShopSettings;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onMarkOrderPaid: (orderId: string) => void;
  onSetTableStatus: (table: string, status: TableStatus | null) => void;
  onUpdateStock: (itemId: string, nextQuantity: number) => void;
  onAddProduct: (
    product: Omit<MenuItem, 'id' | 'status'>,
    initialStock: number
  ) => void;
  onUpdateProduct: (
    itemId: string,
    updates: Partial<MenuItem>,
    nextStock?: number
  ) => void;
  onRemoveProduct: (itemId: string) => void;
  onAddStaff: (staff: Omit<StaffAccount, 'id'>) => void;
  onUpdateStaff: (id: string, updates: Partial<StaffAccount>) => void;
  onSaveSettings: (next: ShopSettings) => void;
  onLogout: () => void;
  onNavigateRoute: (path: '/' | '/staff') => void;
  onOpenTableQr: (code: string) => void;
}

const NAV_ITEMS: {
  id: OwnerSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'tables', label: 'Tables', icon: LayoutGrid },
  { id: 'qr-tables', label: 'QR Tables', icon: QrCode },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'products', label: 'Products', icon: Tag },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'staff', label: 'Staff', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  ownerUser,
  orders,
  menuItems,
  stockMap,
  tableOverrides,
  staffAccounts,
  shopSettings,
  onUpdateOrderStatus,
  onMarkOrderPaid,
  onSetTableStatus,
  onUpdateStock,
  onAddProduct,
  onUpdateProduct,
  onRemoveProduct,
  onAddStaff,
  onUpdateStaff,
  onSaveSettings,
  onLogout,
  onNavigateRoute,
  onOpenTableQr,
}) => {
  const [activeSection, setActiveSection] = useState<OwnerSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectSection = (section: OwnerSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentLabel =
    NAV_ITEMS.find((n) => n.id === activeSection)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen flex bg-[#F5E9D0] text-[#222222]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#3B2418] text-[#FAF4E8] border-r border-[#FAF4E8]/10 sticky top-0 h-screen">
        <div className="p-6 border-b border-[#FAF4E8]/10 space-y-1">
          <BrandLogo inverted size="sm" />
          <p className="text-xs text-[#F5E9D0]/70">Owner Dashboard</p>
        </div>

        <nav
          aria-label="Owner sidebar navigation"
          className="flex-1 p-3 space-y-1 overflow-y-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSection(item.id)}
                className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#6F8F45] text-white font-semibold'
                    : 'text-[#F5E9D0]/80 hover:bg-[#FAF4E8]/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#FAF4E8]/10 space-y-2">
          <button
            type="button"
            onClick={() => onNavigateRoute('/')}
            className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF4E8]/10 text-[#FAF4E8] text-xs font-medium hover:bg-[#FAF4E8]/20 inline-flex items-center justify-between cursor-pointer"
          >
            <span>Customer Site</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigateRoute('/staff')}
            className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF4E8]/10 text-[#FAF4E8] text-xs font-medium hover:bg-[#FAF4E8]/20 inline-flex items-center justify-between cursor-pointer"
          >
            <span>Staff Panel</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#6B4226] text-[#FAF4E8] text-xs font-semibold hover:bg-[#825130] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#FAF4E8]/95 backdrop-blur-md border-b border-[#3B2418]/10">
          <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open owner navigation menu"
                className="lg:hidden min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#3B2418] hover:bg-[#F5E9D0] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <p className="text-xs text-[#6B4226] hidden sm:block">
                  ChaQR Owner Portal
                </p>
                <h1 className="font-display text-lg sm:text-xl font-semibold text-[#3B2418] truncate">
                  {currentLabel}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline text-xs font-medium text-[#6B4226]">
                {ownerUser}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="lg:hidden inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Quick Horizontal Nav on Mobile/Tablet */}
        <div className="lg:hidden bg-[#FAF4E8] border-b border-[#3B2418]/10 px-4 py-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#3B2418] text-[#FAF4E8]'
                      : 'bg-white text-[#3B2418] border border-[#3B2418]/10'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {activeSection === 'dashboard' && (
            <OwnerOverviewTab
              orders={orders}
              tableOverrides={tableOverrides}
              onNavigateSection={(sec) => selectSection(sec)}
            />
          )}

          {activeSection === 'orders' && (
            <OwnerOrdersTab
              orders={orders}
              onUpdateStatus={onUpdateOrderStatus}
              onMarkPaid={onMarkOrderPaid}
            />
          )}

          {activeSection === 'tables' && (
            <StaffTablesTab
              orders={orders}
              tableOverrides={tableOverrides}
              onSetTableStatus={onSetTableStatus}
            />
          )}

          {activeSection === 'qr-tables' && (
            <OwnerQrTablesTab onOpenTableQr={onOpenTableQr} />
          )}

          {activeSection === 'inventory' && (
            <OwnerInventoryTab
              items={menuItems}
              stockMap={stockMap}
              onUpdateStock={onUpdateStock}
            />
          )}

          {activeSection === 'products' && (
            <OwnerProductsTab
              items={menuItems}
              stockMap={stockMap}
              onAddProduct={onAddProduct}
              onUpdateProduct={onUpdateProduct}
              onRemoveProduct={onRemoveProduct}
            />
          )}

          {activeSection === 'analytics' && <OwnerAnalyticsTab orders={orders} />}

          {activeSection === 'staff' && (
            <OwnerStaffTab
              staffList={staffAccounts}
              onAddStaff={onAddStaff}
              onUpdateStaff={onUpdateStaff}
            />
          )}

          {activeSection === 'settings' && (
            <OwnerSettingsTab
              settings={shopSettings}
              onSaveSettings={onSaveSettings}
            />
          )}
        </main>
      </div>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#222222]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Owner menu"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 max-w-[82vw] h-full bg-[#3B2418] text-[#FAF4E8] flex flex-col justify-between p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#FAF4E8]/10">
                <BrandLogo inverted size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#FAF4E8] hover:bg-[#FAF4E8]/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectSection(item.id)}
                      className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl flex items-center gap-3 text-sm font-medium cursor-pointer ${
                        active
                          ? 'bg-[#6F8F45] text-white font-semibold'
                          : 'text-[#F5E9D0]/80 hover:bg-[#FAF4E8]/10'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#FAF4E8]/10 space-y-2">
              <button
                type="button"
                onClick={() => onNavigateRoute('/')}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF4E8]/10 text-xs font-medium text-[#FAF4E8] inline-flex items-center justify-between cursor-pointer"
              >
                <span>Customer Site</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateRoute('/staff')}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF4E8]/10 text-xs font-medium text-[#FAF4E8] inline-flex items-center justify-between cursor-pointer"
              >
                <span>Staff Panel</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
