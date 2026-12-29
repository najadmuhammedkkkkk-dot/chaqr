/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  CartItem,
  Category,
  ChaqrSharedState,
  CustomerView,
  MenuItem,
  OrderStatus,
  PaymentMethod,
  ShopSettings,
  StaffAccount,
  TableStatus,
} from './types';
import {
  STORAGE_CART_KEY,
  STORAGE_OWNER_SESSION_KEY,
  STORAGE_STAFF_SESSION_KEY,
  getTableQrPath,
  isValidTableCode,
} from './store/chaqrStore';
import { chaqrDataLayer } from './services/chaqrDataLayer';
import { HeaderNav } from './components/HeaderNav';
import { WelcomeView } from './components/WelcomeView';
import { MenuView } from './components/MenuView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartView } from './components/CartView';
import { CheckoutView } from './components/CheckoutView';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { FloatingCartBar } from './components/FloatingCartBar';
import { ScanTableNotice } from './components/ScanTableNotice';
import { BrandLogo } from './components/BrandLogo';
import { StaffLogin } from './components/staff/StaffLogin';
import { StaffDashboard } from './components/staff/StaffDashboard';
import { OwnerLogin } from './components/owner/OwnerLogin';
import { OwnerDashboard } from './components/owner/OwnerDashboard';
import { OrderSubmitResult } from './components/CheckoutView';
import { AlertCircle, X } from 'lucide-react';

type AppRouteMode = 'customer' | 'staff' | 'owner';

type TableDetection =
  | { valid: true; code: string; tableNumber: string }
  | { valid: false; reason: 'missing' | 'invalid'; rawValue?: string };

const NEXT_CUSTOMER_DEMO_STATUS: Record<OrderStatus, OrderStatus | null> = {
  'Order Received': 'Preparing',
  Accepted: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Served',
  Served: null,
};

function detectRouteMode(): AppRouteMode {
  try {
    const clean = window.location.pathname.replace(/\/+$/, '');
    const hash = window.location.hash.replace(/^#/, '').replace(/\/+$/, '');
    const params = new URLSearchParams(window.location.search);
    const routeParam = params.get('route')?.trim().toLowerCase();

    if (
      clean === '/staff' ||
      clean.startsWith('/staff/') ||
      hash === '/staff' ||
      routeParam === 'staff'
    ) {
      return 'staff';
    }
    if (
      clean === '/owner' ||
      clean.startsWith('/owner/') ||
      hash === '/owner' ||
      routeParam === 'owner'
    ) {
      return 'owner';
    }
  } catch {
    // Ignore URL errors
  }
  return 'customer';
}

function parseTableFromUrl(): TableDetection {
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('table')) {
      return { valid: false, reason: 'missing' };
    }
    const raw = (params.get('table') ?? '').trim();
    if (!raw) {
      return { valid: false, reason: 'missing' };
    }
    if (isValidTableCode(raw)) {
      return {
        valid: true,
        code: raw,
        tableNumber: `Table ${raw}`,
      };
    }
    return { valid: false, reason: 'invalid', rawValue: raw };
  } catch {
    return { valid: false, reason: 'missing' };
  }
}

export default function App() {
  const [routeMode, setRouteMode] = useState<AppRouteMode>(() => detectRouteMode());
  const [tableDetection, setTableDetection] = useState<TableDetection>(() =>
    parseTableFromUrl()
  );

  const [staffUser, setStaffUser] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_STAFF_SESSION_KEY);
    } catch {
      return null;
    }
  });

  const [ownerUser, setOwnerUser] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_OWNER_SESSION_KEY);
    } catch {
      return null;
    }
  });

  // Single unified shared data state across Customer, Staff, and Owner
  const [sharedState, setSharedState] = useState<ChaqrSharedState>(() =>
    chaqrDataLayer.loadSnapshot()
  );

  const [activeView, setActiveView] = useState<CustomerView>('home');
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [latestOrderId, setLatestOrderId] = useState<string | null>(null);
  const [customerNotice, setCustomerNotice] = useState<string>('');

  // Sync browser back/forward and hash navigation across /, /staff, and /owner
  useEffect(() => {
    const handleRouteSync = () => {
      setRouteMode(detectRouteMode());
      setTableDetection(parseTableFromUrl());
    };
    window.addEventListener('popstate', handleRouteSync);
    window.addEventListener('hashchange', handleRouteSync);
    return () => {
      window.removeEventListener('popstate', handleRouteSync);
      window.removeEventListener('hashchange', handleRouteSync);
    };
  }, []);

  // Subscribe to real-time updates from BroadcastChannel + localStorage across tabs
  useEffect(() => {
    return chaqrDataLayer.subscribe((nextState) => {
      setSharedState(nextState);
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const {
    products: liveMenuItems,
    stockMap,
    orders,
    tableOverrides,
    staffAccounts,
    shopSettings,
  } = sharedState;

  const detectedTableNumber = tableDetection.valid
    ? tableDetection.tableNumber
    : '';

  // Keep cart entries synchronized with latest live prices/products
  const syncedCart = useMemo(() => {
    return cart
      .map((entry) => {
        const latestProduct = liveMenuItems.find(
          (p) => p.id === entry.product.id
        );
        if (!latestProduct) return null;
        return { ...entry, product: latestProduct };
      })
      .filter((entry): entry is CartItem => entry !== null);
  }, [cart, liveMenuItems]);

  const selectedProduct = useMemo(
    () => liveMenuItems.find((item) => item.id === selectedProductId) ?? null,
    [liveMenuItems, selectedProductId]
  );

  const customerTableOrders = useMemo(
    () =>
      detectedTableNumber
        ? orders.filter((o) => o.tableNumber === detectedTableNumber)
        : [],
    [orders, detectedTableNumber]
  );

  const cartCount = useMemo(
    () => syncedCart.reduce((sum, item) => sum + item.quantity, 0),
    [syncedCart]
  );

  const cartTotal = useMemo(
    () =>
      syncedCart.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
    [syncedCart]
  );

  const activeOrderCount = useMemo(
    () => customerTableOrders.filter((o) => o.status !== 'Served').length,
    [customerTableOrders]
  );

  const featuredItems = useMemo(
    () => liveMenuItems.filter((item) => item.featured),
    [liveMenuItems]
  );

  const navigateRoute = (path: '/' | '/staff' | '/owner') => {
    try {
      window.history.pushState({}, '', path);
    } catch {
      // Ignore history errors
    }
    setRouteMode(
      path === '/staff' ? 'staff' : path === '/owner' ? 'owner' : 'customer'
    );
    setTableDetection(parseTableFromUrl());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showNotice = (message: string) => {
    setCustomerNotice(message);
    window.setTimeout(() => {
      setCustomerNotice((prev) => (prev === message ? '' : prev));
    }, 4000);
  };

  const openTableQr = (code: string) => {
    if (!isValidTableCode(code)) return;
    const targetUrl = getTableQrPath(code);
    try {
      window.history.pushState({}, '', targetUrl);
    } catch {
      // Ignore history errors
    }
    setRouteMode('customer');
    setTableDetection({
      valid: true,
      code,
      tableNumber: `Table ${code}`,
    });
    setLatestOrderId(null);
    setCustomerNotice('');
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (view: CustomerView) => {
    setCustomerNotice('');
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartOrdering = (category: 'All' | Category = 'All') => {
    setSelectedCategory(category);
    navigateTo('menu');
  };

  const handleAddToCart = (
    product: MenuItem,
    quantity: number,
    selectedOption?: string
  ) => {
    if (!tableDetection.valid) {
      showNotice('Please scan a valid table QR code before ordering.');
      return;
    }
    const availableStock = product.stockQuantity ?? 20;
    if (product.status === 'Sold Out' || availableStock <= 0) {
      showNotice(`${product.name} is currently sold out.`);
      return;
    }
    if (quantity <= 0) return;

    const alreadyInCart = syncedCart
      .filter((entry) => entry.product.id === product.id)
      .reduce((sum, entry) => sum + entry.quantity, 0);
    const remaining = availableStock - alreadyInCart;

    if (remaining <= 0) {
      showNotice(
        `You already have all ${availableStock} available ${product.name} in your cart.`
      );
      return;
    }

    const qtyToAdd = Math.min(quantity, remaining);
    if (qtyToAdd < quantity) {
      showNotice(
        `Added ${qtyToAdd} ${product.name} (maximum ${availableStock} available in stock).`
      );
    }

    const optionKey = selectedOption ?? product.options?.[0];
    const cartItemId = `${product.id}__${optionKey ?? 'default'}`;

    setCart((prev) => {
      const existing = prev.find((entry) => entry.cartItemId === cartItemId);
      if (existing) {
        return prev.map((entry) =>
          entry.cartItemId === cartItemId
            ? { ...entry, quantity: Math.min(20, entry.quantity + qtyToAdd) }
            : entry
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          product,
          quantity: qtyToAdd,
          selectedOption: optionKey,
        },
      ];
    });
  };

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    if (delta > 0) {
      const target = syncedCart.find((entry) => entry.cartItemId === cartItemId);
      if (target) {
        const availableStock = target.product.stockQuantity ?? 20;
        const totalForProduct = syncedCart
          .filter((entry) => entry.product.id === target.product.id)
          .reduce((sum, entry) => sum + entry.quantity, 0);
        if (target.product.status === 'Sold Out' || availableStock <= 0) {
          showNotice(`${target.product.name} is currently sold out.`);
          return;
        }
        if (totalForProduct + delta > availableStock) {
          showNotice(
            `Only ${availableStock} of ${target.product.name} available in stock.`
          );
          return;
        }
      }
    }

    setCart((prev) =>
      prev
        .map((entry) =>
          entry.cartItemId === cartItemId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((entry) => entry.cartItemId !== cartItemId));
  };

  const handlePlaceOrder = (
    paymentMethod: PaymentMethod,
    customerNote?: string
  ): OrderSubmitResult => {
    if (!tableDetection.valid) {
      return {
        ok: false,
        error: 'We could not verify your table. Please scan your table QR code again.',
      };
    }
    if (syncedCart.length === 0) {
      return {
        ok: false,
        error: 'Your cart is empty. Please add items before placing an order.',
      };
    }

    try {
      const { state, createdOrder } = chaqrDataLayer.placeCustomerOrder({
        tableNumber: tableDetection.tableNumber,
        items: syncedCart,
        paymentMethod,
        customerNote,
      });

      setSharedState(state);
      setCart([]);
      setLatestOrderId(createdOrder.id);
      setCustomerNotice('');
      navigateTo('confirmation');
      return { ok: true };
    } catch (err) {
      const safeMessage =
        err instanceof Error &&
        (err.message.includes('table') ||
          err.message.includes('cart') ||
          err.message.includes('payment') ||
          err.message.includes('sold out') ||
          err.message.includes('stock') ||
          err.message.includes('paused'))
          ? err.message
          : 'We could not submit your order right now. Please try again or check with our counter staff.';
      return { ok: false, error: safeMessage };
    }
  };

  const handleAdvanceCustomerOrderStatus = (orderId: string) => {
    const currentOrder = orders.find((o) => o.id === orderId);
    if (!currentOrder) return;
    const next = NEXT_CUSTOMER_DEMO_STATUS[currentOrder.status];
    if (!next) return;
    setSharedState(chaqrDataLayer.updateOrderStatus(orderId, next));
  };

  // Shared Operations Handlers (Staff & Owner)
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setSharedState(chaqrDataLayer.updateOrderStatus(orderId, status));
  };

  const handleMarkOrderPaid = (orderId: string) => {
    setSharedState(chaqrDataLayer.markOrderPaid(orderId));
  };

  const handleSetTableStatus = (table: string, status: TableStatus | null) => {
    setSharedState(chaqrDataLayer.setTableStatus(table, status));
  };

  const handleUpdateStock = (itemId: string, nextQuantity: number) => {
    setSharedState(chaqrDataLayer.updateStock(itemId, nextQuantity));
  };

  // Staff Session Handlers
  const handleStaffLogin = (user: string) => {
    setStaffUser(user);
    try {
      localStorage.setItem(STORAGE_STAFF_SESSION_KEY, user);
    } catch {
      // Ignore storage errors
    }
  };

  const handleStaffLogout = () => {
    setStaffUser(null);
    try {
      localStorage.removeItem(STORAGE_STAFF_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  // Owner Session & Management Handlers
  const handleOwnerLogin = (user: string) => {
    setOwnerUser(user);
    try {
      localStorage.setItem(STORAGE_OWNER_SESSION_KEY, user);
    } catch {
      // Ignore storage errors
    }
  };

  const handleOwnerLogout = () => {
    setOwnerUser(null);
    try {
      localStorage.removeItem(STORAGE_OWNER_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleAddProduct = (
    product: Omit<MenuItem, 'id' | 'status'>,
    initialStock: number
  ) => {
    setSharedState(chaqrDataLayer.addProduct(product, initialStock));
  };

  const handleUpdateProduct = (
    itemId: string,
    updates: Partial<MenuItem>,
    nextStock?: number
  ) => {
    setSharedState(chaqrDataLayer.updateProduct(itemId, updates, nextStock));
  };

  const handleRemoveProduct = (itemId: string) => {
    setSharedState(chaqrDataLayer.removeProduct(itemId));
    setCart((prev) => prev.filter((entry) => entry.product.id !== itemId));
  };

  const handleAddStaff = (staff: Omit<StaffAccount, 'id'>) => {
    setSharedState(chaqrDataLayer.addStaffAccount(staff));
  };

  const handleUpdateStaff = (id: string, updates: Partial<StaffAccount>) => {
    setSharedState(chaqrDataLayer.updateStaffAccount(id, updates));
  };

  const handleSaveSettings = (nextSettings: ShopSettings) => {
    setSharedState(chaqrDataLayer.saveShopSettings(nextSettings));
  };

  // Route 1: /staff
  if (routeMode === 'staff') {
    if (!staffUser) {
      return (
        <StaffLogin
          onLoginSuccess={handleStaffLogin}
          onGoToCustomerSite={() => openTableQr('04')}
        />
      );
    }

    return (
      <StaffDashboard
        staffUser={staffUser}
        orders={orders}
        menuItems={liveMenuItems}
        stockMap={stockMap}
        tableOverrides={tableOverrides}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onMarkOrderPaid={handleMarkOrderPaid}
        onSetTableStatus={handleSetTableStatus}
        onUpdateStock={handleUpdateStock}
        onLogout={handleStaffLogout}
        onGoToCustomerSite={() => openTableQr('04')}
      />
    );
  }

  // Route 2: /owner
  if (routeMode === 'owner') {
    if (!ownerUser) {
      return (
        <OwnerLogin
          onLoginSuccess={handleOwnerLogin}
          onGoToCustomerSite={() => openTableQr('04')}
        />
      );
    }

    return (
      <OwnerDashboard
        ownerUser={ownerUser}
        orders={orders}
        menuItems={liveMenuItems}
        stockMap={stockMap}
        tableOverrides={tableOverrides}
        staffAccounts={staffAccounts}
        shopSettings={shopSettings}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onMarkOrderPaid={handleMarkOrderPaid}
        onSetTableStatus={handleSetTableStatus}
        onUpdateStock={handleUpdateStock}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onRemoveProduct={handleRemoveProduct}
        onAddStaff={handleAddStaff}
        onUpdateStaff={handleUpdateStaff}
        onSaveSettings={handleSaveSettings}
        onLogout={handleOwnerLogout}
        onNavigateRoute={navigateRoute}
        onOpenTableQr={openTableQr}
      />
    );
  }

  // Route 3a: Customer visited without a valid table QR code (01–12)
  if (!tableDetection.valid) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5E9D0] text-[#222222]">
        <header className="h-[52px] md:h-16 bg-[#FAF4E8]/92 backdrop-blur-md border-b border-[#3B2418]/10">
          <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between">
            <BrandLogo size="sm" />
            <span className="text-xs font-medium text-[#6B4226]">
              Scan Table QR
            </span>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <ScanTableNotice
            reason={tableDetection.reason}
            rawValue={tableDetection.rawValue}
            onOpenDemoQr={openTableQr}
          />
        </main>

        <footer className="border-t border-[#3B2418]/10 bg-[#FAF4E8]/70 py-5">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B4226]/85">
            <span>ChaQR · Smart Tea Shop Table Ordering</span>
            <div className="flex items-center gap-3">
              <a
                href="/staff"
                onClick={(e) => {
                  e.preventDefault();
                  navigateRoute('/staff');
                }}
                className="hover:text-[#3B2418] underline-offset-4 hover:underline"
              >
                Staff Panel
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="/owner"
                onClick={(e) => {
                  e.preventDefault();
                  navigateRoute('/owner');
                }}
                className="font-semibold text-[#3B2418] hover:text-[#6F8F45] underline-offset-4 hover:underline"
              >
                Owner Dashboard
              </a>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // Route 3b: Customer Website with valid QR table (/?table=01 .. /?table=12)
  const confirmedOrder =
    customerTableOrders.find((o) => o.id === latestOrderId) ??
    customerTableOrders[0] ??
    null;

  const showFloatingCart =
    (activeView === 'home' || activeView === 'menu') && cartCount > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5E9D0] text-[#222222]">
      <HeaderNav
        activeView={activeView}
        onNavigate={navigateTo}
        tableNumber={detectedTableNumber}
        onOpenTableModal={() => {}}
        cartCount={cartCount}
        activeOrderCount={activeOrderCount}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-28 md:pb-14">
        {customerNotice && (
          <div
            role="status"
            className="mb-5 rounded-2xl bg-[#FEF3C7] border border-[#F59E0B]/40 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-[#92400E]"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle
                className="w-4 h-4 text-[#B45309] shrink-0"
                aria-hidden="true"
              />
              <span>{customerNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setCustomerNotice('')}
              aria-label="Dismiss notice"
              className="p-1 text-[#92400E] hover:text-[#3B2418] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeView === 'home' && (
          <WelcomeView
            tableNumber={detectedTableNumber}
            onStartOrdering={handleStartOrdering}
            onSelectProduct={(item) => setSelectedProductId(item.id)}
            featuredItems={featuredItems}
            onOpenTableModal={() => {}}
            hasActiveOrders={customerTableOrders.length > 0}
            onViewOrders={() => navigateTo('orders')}
          />
        )}

        {activeView === 'menu' && (
          <MenuView
            items={liveMenuItems}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={(item) => setSelectedProductId(item.id)}
            onAddToCart={handleAddToCart}
            tableNumber={detectedTableNumber}
          />
        )}

        {activeView === 'cart' && (
          <CartView
            items={syncedCart}
            tableNumber={detectedTableNumber}
            onUpdateQuantity={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onProceedToCheckout={() => navigateTo('checkout')}
            onBrowseMenu={() => navigateTo('menu')}
          />
        )}

        {activeView === 'checkout' && (
          <CheckoutView
            items={syncedCart}
            tableNumber={detectedTableNumber}
            onBackToCart={() => navigateTo('cart')}
            onBrowseMenu={() => navigateTo('menu')}
            onPlaceOrder={handlePlaceOrder}
          />
        )}

        {activeView === 'confirmation' &&
          (confirmedOrder ? (
            <OrderConfirmationView
              order={confirmedOrder}
              onTrackOrder={() => navigateTo('orders')}
              onOrderMore={() => navigateTo('menu')}
            />
          ) : (
            <OrderTrackingView
              orders={customerTableOrders}
              tableNumber={detectedTableNumber}
              onAdvanceOrderStatus={handleAdvanceCustomerOrderStatus}
              onBrowseMenu={() => navigateTo('menu')}
            />
          ))}

        {activeView === 'orders' && (
          <OrderTrackingView
            orders={customerTableOrders}
            tableNumber={detectedTableNumber}
            onAdvanceOrderStatus={handleAdvanceCustomerOrderStatus}
            onBrowseMenu={() => navigateTo('menu')}
          />
        )}
      </main>

      <footer className="border-t border-[#3B2418]/10 bg-[#FAF4E8]/70 py-5 pb-24 md:pb-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B4226]/85">
          <span>
            ChaQR · Smart Tea Shop Table Ordering · {detectedTableNumber}
          </span>
          <div className="flex items-center gap-3">
            <a
              href="/staff"
              onClick={(e) => {
                e.preventDefault();
                navigateRoute('/staff');
              }}
              className="hover:text-[#3B2418] underline-offset-4 hover:underline"
            >
              Staff Panel
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/owner"
              onClick={(e) => {
                e.preventDefault();
                navigateRoute('/owner');
              }}
              className="font-semibold text-[#3B2418] hover:text-[#6F8F45] underline-offset-4 hover:underline"
            >
              Owner Dashboard
            </a>
          </div>
        </div>
      </footer>

      {showFloatingCart && (
        <FloatingCartBar
          itemCount={cartCount}
          totalAmount={cartTotal}
          onClick={() => navigateTo('cart')}
        />
      )}

      <ProductDetailModal
        item={selectedProduct}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
