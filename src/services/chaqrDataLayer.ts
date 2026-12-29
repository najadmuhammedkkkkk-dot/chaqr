import {
  CartItem,
  ChaqrSharedState,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
  ShopSettings,
  StaffAccount,
  TableStatus,
} from '../types';
import {
  STORAGE_COUNTER_KEY,
  STORAGE_ORDERS_KEY,
  STORAGE_PRODUCTS_KEY,
  STORAGE_SHOP_SETTINGS_KEY,
  STORAGE_STAFF_ACCOUNTS_KEY,
  STORAGE_STOCK_KEY,
  STORAGE_TABLE_OVERRIDES_KEY,
  buildTableRecords,
  computeStatusFromStock,
  getInitialOrderCounter,
  getInitialOrders,
  getInitialProducts,
  getInitialShopSettings,
  getInitialStaffAccounts,
  getInitialStockMap,
  getInitialTableOverrides,
  getMenuItemsWithStock,
  isValidTableNumber,
} from '../store/chaqrStore';

const BROADCAST_CHANNEL_NAME = 'chaqr_realtime_sync_v1';

/**
 * Unified data access & real-time synchronization layer shared across
 * the Customer Website (/), Staff Panel (/staff), and Owner Dashboard (/owner).
 *
 * Currently backed by localStorage + BroadcastChannel for multi-tab real-time
 * updates; can be swapped to Firestore / WebSockets / REST APIs without
 * modifying any UI components.
 */
class ChaqrDataLayer {
  private channel: BroadcastChannel | null = null;
  private listeners = new Set<(state: ChaqrSharedState) => void>();

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        this.channel.onmessage = () => {
          this.notifyListeners();
        };
      } catch {
        this.channel = null;
      }
    }
  }

  loadSnapshot(): ChaqrSharedState {
    const rawProducts = getInitialProducts();
    const stockMap = getInitialStockMap(rawProducts);
    const products = getMenuItemsWithStock(stockMap, rawProducts);
    const orders = getInitialOrders();
    const tableOverrides = getInitialTableOverrides();
    const tables = buildTableRecords(orders, tableOverrides);
    const staffAccounts = getInitialStaffAccounts();
    const shopSettings = getInitialShopSettings();
    const orderCounter = getInitialOrderCounter();

    return {
      products,
      stockMap,
      orders,
      tables,
      tableOverrides,
      staffAccounts,
      shopSettings,
      orderCounter,
    };
  }

  private persistAndBroadcast(next: ChaqrSharedState): ChaqrSharedState {
    const normalizedProducts = getMenuItemsWithStock(next.stockMap, next.products);
    const tables = buildTableRecords(next.orders, next.tableOverrides);
    const finalState: ChaqrSharedState = {
      ...next,
      products: normalizedProducts,
      tables,
    };

    try {
      localStorage.setItem(
        STORAGE_PRODUCTS_KEY,
        JSON.stringify(finalState.products)
      );
      localStorage.setItem(
        STORAGE_STOCK_KEY,
        JSON.stringify(finalState.stockMap)
      );
      localStorage.setItem(
        STORAGE_ORDERS_KEY,
        JSON.stringify(finalState.orders)
      );
      localStorage.setItem(
        STORAGE_TABLE_OVERRIDES_KEY,
        JSON.stringify(finalState.tableOverrides)
      );
      localStorage.setItem(
        STORAGE_STAFF_ACCOUNTS_KEY,
        JSON.stringify(finalState.staffAccounts)
      );
      localStorage.setItem(
        STORAGE_SHOP_SETTINGS_KEY,
        JSON.stringify(finalState.shopSettings)
      );
      localStorage.setItem(
        STORAGE_COUNTER_KEY,
        String(finalState.orderCounter)
      );
    } catch {
      // Ignore storage quota issues
    }

    this.notifyListeners(finalState);
    try {
      this.channel?.postMessage({ type: 'SYNC', ts: Date.now() });
    } catch {
      // Ignore BroadcastChannel errors
    }

    return finalState;
  }

  private notifyListeners(snapshot?: ChaqrSharedState) {
    const current = snapshot ?? this.loadSnapshot();
    this.listeners.forEach((cb) => cb(current));
  }

  subscribe(callback: (state: ChaqrSharedState) => void): () => void {
    this.listeners.add(callback);

    const onStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_PRODUCTS_KEY ||
        e.key === STORAGE_STOCK_KEY ||
        e.key === STORAGE_ORDERS_KEY ||
        e.key === STORAGE_TABLE_OVERRIDES_KEY ||
        e.key === STORAGE_STAFF_ACCOUNTS_KEY ||
        e.key === STORAGE_SHOP_SETTINGS_KEY ||
        e.key === STORAGE_COUNTER_KEY
      ) {
        callback(this.loadSnapshot());
      }
    };

    window.addEventListener('storage', onStorage);
    return () => {
      this.listeners.delete(callback);
      window.removeEventListener('storage', onStorage);
    };
  }

  placeCustomerOrder(params: {
    tableNumber: string;
    items: CartItem[];
    paymentMethod: PaymentMethod;
    customerNote?: string;
  }): { state: ChaqrSharedState; createdOrder: Order } {
    if (!isValidTableNumber(params.tableNumber)) {
      throw new Error(
        'We could not verify your table. Please scan your table QR code again.'
      );
    }

    const current = this.loadSnapshot();

    if (!current.shopSettings.acceptingOrders) {
      throw new Error(
        'Table ordering is temporarily paused. Please check with our counter staff.'
      );
    }

    if (!params.items || params.items.length === 0) {
      throw new Error(
        'Your cart is empty. Please add at least one item before placing an order.'
      );
    }

    if (
      params.paymentMethod !== 'UPI / GPay' &&
      params.paymentMethod !== 'Cash at Counter'
    ) {
      throw new Error(
        'Please select a payment method before placing your order.'
      );
    }

    // Aggregate requested quantity per product across preparation options
    const requestedByProduct = new Map<
      string,
      { qty: number; name: string }
    >();
    for (const entry of params.items) {
      if (entry.quantity <= 0) continue;
      const prev = requestedByProduct.get(entry.product.id);
      requestedByProduct.set(entry.product.id, {
        qty: (prev?.qty ?? 0) + entry.quantity,
        name: entry.product.name,
      });
    }

    if (requestedByProduct.size === 0) {
      throw new Error(
        'Your cart is empty. Please add at least one item before placing an order.'
      );
    }

    for (const [productId, req] of requestedByProduct.entries()) {
      const liveProduct = current.products.find((p) => p.id === productId);
      const available = current.stockMap[productId] ?? 0;

      if (!liveProduct || liveProduct.status === 'Sold Out' || available <= 0) {
        throw new Error(
          `${req.name} is currently sold out. Please remove it from your cart to continue.`
        );
      }

      if (req.qty > available) {
        throw new Error(
          `Only ${available} of ${req.name} left in stock. Please adjust your cart quantity.`
        );
      }
    }

    const orderNum = `#${current.orderCounter}`;
    const now = new Date();
    const formattedTime = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const subtotal = params.items.reduce(
      (sum, entry) => sum + entry.product.price * entry.quantity,
      0
    );
    const hasQuickBite = params.items.some(
      (c) => c.product.category === 'Quick Bites'
    );
    const estimatedPrepMinutes = hasQuickBite ? '8–12 mins' : '5–8 mins';

    const createdOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      tableNumber: params.tableNumber,
      items: params.items,
      subtotal,
      total: subtotal,
      paymentMethod: params.paymentMethod,
      paymentStatus:
        params.paymentMethod === 'UPI / GPay' ? 'Paid' : 'Payment Pending',
      status: 'Order Received',
      createdAt: formattedTime,
      estimatedPrepMinutes,
      customerNote: params.customerNote,
    };

    // Automatically decrement stock quantity per ordered item
    const nextStockMap = { ...current.stockMap };
    for (const entry of params.items) {
      const existingStock = nextStockMap[entry.product.id] ?? 0;
      nextStockMap[entry.product.id] = Math.max(
        0,
        existingStock - entry.quantity
      );
    }

    // Clear manual table override so table automatically enters "Ordering"
    const nextOverrides = {
      ...current.tableOverrides,
      [params.tableNumber]: null,
    };

    const nextState = this.persistAndBroadcast({
      ...current,
      stockMap: nextStockMap,
      orders: [createdOrder, ...current.orders],
      tableOverrides: nextOverrides,
      orderCounter: current.orderCounter + 1,
    });

    return { state: nextState, createdOrder };
  }

  updateOrderStatus(orderId: string, status: OrderStatus): ChaqrSharedState {
    const current = this.loadSnapshot();
    let affectedTable: string | null = null;

    const nextOrders = current.orders.map((order) => {
      if (order.id !== orderId) return order;
      affectedTable = order.tableNumber;
      return { ...order, status };
    });

    const nextOverrides = { ...current.tableOverrides };
    if (affectedTable) {
      // Clear any manual override when order progresses so table reflects live order state
      // (e.g., Ready -> Available when Served)
      nextOverrides[affectedTable] = null;
    }

    return this.persistAndBroadcast({
      ...current,
      orders: nextOrders,
      tableOverrides: nextOverrides,
    });
  }

  markOrderPaid(orderId: string): ChaqrSharedState {
    const current = this.loadSnapshot();
    const nextOrders = current.orders.map((order) =>
      order.id === orderId ? { ...order, paymentStatus: 'Paid' as const } : order
    );
    return this.persistAndBroadcast({
      ...current,
      orders: nextOrders,
    });
  }

  setTableStatus(table: string, status: TableStatus | null): ChaqrSharedState {
    const current = this.loadSnapshot();
    return this.persistAndBroadcast({
      ...current,
      tableOverrides: {
        ...current.tableOverrides,
        [table]: status,
      },
    });
  }

  updateStock(itemId: string, nextQuantity: number): ChaqrSharedState {
    const current = this.loadSnapshot();
    const clamped = Math.max(0, nextQuantity);
    return this.persistAndBroadcast({
      ...current,
      stockMap: {
        ...current.stockMap,
        [itemId]: clamped,
      },
    });
  }

  addProduct(
    product: Omit<MenuItem, 'id' | 'status'>,
    initialStock: number
  ): ChaqrSharedState {
    const current = this.loadSnapshot();
    const newId = `prod-${Date.now()}`;
    const clamped = Math.max(0, initialStock);
    const newItem: MenuItem = {
      ...product,
      id: newId,
      stockQuantity: clamped,
      status: computeStatusFromStock(clamped),
    };
    return this.persistAndBroadcast({
      ...current,
      products: [newItem, ...current.products],
      stockMap: {
        ...current.stockMap,
        [newId]: clamped,
      },
    });
  }

  updateProduct(
    itemId: string,
    updates: Partial<MenuItem>,
    nextStock?: number
  ): ChaqrSharedState {
    const current = this.loadSnapshot();
    const nextStockMap =
      typeof nextStock === 'number'
        ? { ...current.stockMap, [itemId]: Math.max(0, nextStock) }
        : current.stockMap;

    const nextProducts = current.products.map((item) =>
      item.id === itemId ? { ...item, ...updates } : item
    );

    return this.persistAndBroadcast({
      ...current,
      products: nextProducts,
      stockMap: nextStockMap,
    });
  }

  removeProduct(itemId: string): ChaqrSharedState {
    const current = this.loadSnapshot();
    const nextStockMap = { ...current.stockMap };
    delete nextStockMap[itemId];

    return this.persistAndBroadcast({
      ...current,
      products: current.products.filter((item) => item.id !== itemId),
      stockMap: nextStockMap,
    });
  }

  addStaffAccount(staff: Omit<StaffAccount, 'id'>): ChaqrSharedState {
    const current = this.loadSnapshot();
    const created: StaffAccount = {
      ...staff,
      password: staff.password || 'chaqr123',
      id: `stf-${Date.now()}`,
    };
    return this.persistAndBroadcast({
      ...current,
      staffAccounts: [created, ...current.staffAccounts],
    });
  }

  updateStaffAccount(
    id: string,
    updates: Partial<StaffAccount>
  ): ChaqrSharedState {
    const current = this.loadSnapshot();
    return this.persistAndBroadcast({
      ...current,
      staffAccounts: current.staffAccounts.map((member) =>
        member.id === id ? { ...member, ...updates } : member
      ),
    });
  }

  saveShopSettings(nextSettings: ShopSettings): ChaqrSharedState {
    const current = this.loadSnapshot();
    return this.persistAndBroadcast({
      ...current,
      shopSettings: nextSettings,
    });
  }

  authenticateStaff(
    identifier: string,
    password: string
  ): { ok: true; staff: StaffAccount } | { ok: false; error: string } {
    const { staffAccounts } = this.loadSnapshot();
    const cleanId = identifier.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanId || !cleanPass) {
      return {
        ok: false,
        error: 'Please enter your username/email and password.',
      };
    }

    const matched = staffAccounts.find((account) => {
      const emailMatch = account.email.toLowerCase() === cleanId;
      const aliasMatch =
        cleanId === 'staff' && account.email.toLowerCase() === 'staff@chaqr.in';
      return emailMatch || aliasMatch;
    });

    if (!matched) {
      return {
        ok: false,
        error: 'Invalid credentials. Use the demo credentials below to sign in.',
      };
    }

    const expectedPass = matched.password || 'chaqr123';
    if (cleanPass !== expectedPass) {
      return {
        ok: false,
        error: 'Invalid credentials. Use the demo credentials below to sign in.',
      };
    }

    if (!matched.active) {
      return {
        ok: false,
        error:
          'This staff account is currently deactivated. Contact the shop owner.',
      };
    }

    return { ok: true, staff: matched };
  }
}

export const chaqrDataLayer = new ChaqrDataLayer();
