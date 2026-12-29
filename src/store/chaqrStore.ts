import { MENU_ITEMS } from '../data/menuData';
import {
  AvailabilityStatus,
  MenuItem,
  Order,
  ShopSettings,
  StaffAccount,
  StockMap,
  TableOverrideMap,
  TableRecord,
  TableStatus,
} from '../types';

export const STORAGE_CART_KEY = 'chaqr_customer_cart_v1';
export const STORAGE_ORDERS_KEY = 'chaqr_customer_orders_v1';
export const STORAGE_COUNTER_KEY = 'chaqr_order_counter_v1';
export const STORAGE_PRODUCTS_KEY = 'chaqr_products_v1';
export const STORAGE_STOCK_KEY = 'chaqr_inventory_v1';
export const STORAGE_TABLE_OVERRIDES_KEY = 'chaqr_table_overrides_v1';
export const STORAGE_STAFF_SESSION_KEY = 'chaqr_staff_session_v1';
export const STORAGE_OWNER_SESSION_KEY = 'chaqr_owner_session_v1';
export const STORAGE_STAFF_ACCOUNTS_KEY = 'chaqr_staff_accounts_v1';
export const STORAGE_SHOP_SETTINGS_KEY = 'chaqr_shop_settings_v1';
export const STORAGE_SEEDED_KEY = 'chaqr_demo_seeded_v1';

export const ALLOWED_TABLE_CODES = [
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '10',
  '11',
  '12',
] as const;

export type AllowedTableCode = (typeof ALLOWED_TABLE_CODES)[number];

export const SHOP_TABLES = ALLOWED_TABLE_CODES.map(
  (code) => `Table ${code}`
) as readonly string[];

export function isValidTableCode(code: string): code is AllowedTableCode {
  return (ALLOWED_TABLE_CODES as readonly string[]).includes(code);
}

export function isValidTableNumber(tableNumber: string): boolean {
  return SHOP_TABLES.includes(tableNumber);
}

export function getTableQrPath(code: string): string {
  return `/?table=${code}`;
}

export const LOW_STOCK_THRESHOLD = 5;

export function computeStatusFromStock(stock: number): AvailabilityStatus {
  if (stock <= 0) return 'Sold Out';
  if (stock <= LOW_STOCK_THRESHOLD) return 'Low Stock';
  return 'Available';
}

export function defaultStockForItem(item: MenuItem): number {
  if (typeof item.stockQuantity === 'number') {
    return Math.max(0, item.stockQuantity);
  }
  if (item.status === 'Sold Out') return 0;
  if (item.status === 'Low Stock') return 4;
  return 24;
}

export function getInitialProducts(): MenuItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_PRODUCTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as MenuItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return MENU_ITEMS;
}

export function getInitialStockMap(products: MenuItem[] = MENU_ITEMS): StockMap {
  try {
    const saved = localStorage.getItem(STORAGE_STOCK_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as StockMap;
      if (parsed && typeof parsed === 'object') {
        const complete: StockMap = {};
        for (const item of products) {
          complete[item.id] =
            typeof parsed[item.id] === 'number'
              ? Math.max(0, parsed[item.id])
              : defaultStockForItem(item);
        }
        return complete;
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const initial: StockMap = {};
  for (const item of products) {
    initial[item.id] = defaultStockForItem(item);
  }
  return initial;
}

export function getMenuItemsWithStock(
  stockMap: StockMap,
  products: MenuItem[] = MENU_ITEMS
): MenuItem[] {
  return products.map((item) => {
    const qty =
      typeof stockMap[item.id] === 'number'
        ? Math.max(0, stockMap[item.id])
        : defaultStockForItem(item);
    return {
      ...item,
      stockQuantity: qty,
      status: computeStatusFromStock(qty),
    };
  });
}

function createDemoSeedOrders(): Order[] {
  const findItem = (id: string) =>
    MENU_ITEMS.find((m) => m.id === id) ?? MENU_ITEMS[0];

  return [
    {
      id: 'ord-demo-1024',
      orderNumber: '#1024',
      tableNumber: 'Table 02',
      items: [
        {
          cartItemId: 'tea-normal__Regular Sugar',
          product: findItem('tea-normal'),
          quantity: 2,
          selectedOption: 'Regular Sugar',
        },
        {
          cartItemId: 'snack-samosa__With Mint Chutney',
          product: findItem('snack-samosa'),
          quantity: 2,
          selectedOption: 'With Mint Chutney',
        },
      ],
      subtotal: 60,
      total: 60,
      paymentMethod: 'Cash at Counter',
      paymentStatus: 'Payment Pending',
      status: 'Order Received',
      createdAt: '10:42 AM',
      estimatedPrepMinutes: '5–8 mins',
    },
    {
      id: 'ord-demo-1023',
      orderNumber: '#1023',
      tableNumber: 'Table 05',
      items: [
        {
          cartItemId: 'coffee-milk__Strong',
          product: findItem('coffee-milk'),
          quantity: 2,
          selectedOption: 'Strong',
        },
        {
          cartItemId: 'bite-egg-sandwich__Toasted',
          product: findItem('bite-egg-sandwich'),
          quantity: 1,
          selectedOption: 'Toasted',
        },
      ],
      subtotal: 80,
      total: 80,
      paymentMethod: 'UPI / GPay',
      paymentStatus: 'Paid',
      status: 'Preparing',
      createdAt: '10:36 AM',
      estimatedPrepMinutes: '8–12 mins',
    },
    {
      id: 'ord-demo-1022',
      orderNumber: '#1022',
      tableNumber: 'Table 01',
      items: [
        {
          cartItemId: 'drink-mint-lime__Normal Ice',
          product: findItem('drink-mint-lime'),
          quantity: 1,
          selectedOption: 'Normal Ice',
        },
        {
          cartItemId: 'snack-egg-puffs__Warmed Up',
          product: findItem('snack-egg-puffs'),
          quantity: 2,
          selectedOption: 'Warmed Up',
        },
      ],
      subtotal: 70,
      total: 70,
      paymentMethod: 'UPI / GPay',
      paymentStatus: 'Paid',
      status: 'Ready',
      createdAt: '10:29 AM',
      estimatedPrepMinutes: '5–8 mins',
    },
    {
      id: 'ord-demo-1021',
      orderNumber: '#1021',
      tableNumber: 'Table 03',
      items: [
        {
          cartItemId: 'tea-ginger__Less Sugar',
          product: findItem('tea-ginger'),
          quantity: 3,
          selectedOption: 'Less Sugar',
        },
        {
          cartItemId: 'snack-unniyappam__Warm Batch',
          product: findItem('snack-unniyappam'),
          quantity: 3,
          selectedOption: 'Warm Batch',
        },
      ],
      subtotal: 90,
      total: 90,
      paymentMethod: 'Cash at Counter',
      paymentStatus: 'Paid',
      status: 'Served',
      createdAt: '10:15 AM',
      estimatedPrepMinutes: '5–8 mins',
    },
  ];
}

function normalizeOrderPaymentStatus(order: Order): Order {
  const raw = order.paymentStatus as string;
  if (raw === 'Payment Completed') {
    return { ...order, paymentStatus: 'Paid' };
  }
  return order;
}

export function getInitialOrders(): Order[] {
  try {
    const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
    const alreadySeeded = localStorage.getItem(STORAGE_SEEDED_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Order[];
      if (Array.isArray(parsed) && (parsed.length > 0 || alreadySeeded)) {
        return parsed.map(normalizeOrderPaymentStatus);
      }
    }
    const seed = createDemoSeedOrders();
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(seed));
    localStorage.setItem(STORAGE_SEEDED_KEY, '1');
    return seed;
  } catch {
    return createDemoSeedOrders();
  }
}

export function getInitialTableOverrides(): TableOverrideMap {
  try {
    const saved = localStorage.getItem(STORAGE_TABLE_OVERRIDES_KEY);
    return saved ? (JSON.parse(saved) as TableOverrideMap) : {};
  } catch {
    return {};
  }
}

export function deriveTableStatus(
  table: string,
  orders: Order[],
  overrides: TableOverrideMap
): TableStatus {
  const manual = overrides[table];
  if (manual) return manual;

  const active = orders.filter(
    (o) => o.tableNumber === table && o.status !== 'Served'
  );
  if (active.some((o) => o.status === 'Ready')) return 'Ready';
  if (active.some((o) => o.status === 'Preparing')) return 'Preparing';
  if (
    active.some(
      (o) => o.status === 'Order Received' || o.status === 'Accepted'
    )
  ) {
    return 'Ordering';
  }
  return 'Available';
}

export function buildTableRecords(
  orders: Order[],
  overrides: TableOverrideMap
): TableRecord[] {
  return SHOP_TABLES.map((tableNumber, idx) => ({
    id: `tbl-${String(idx + 1).padStart(2, '0')}`,
    tableNumber,
    status: deriveTableStatus(tableNumber, orders, overrides),
  }));
}

const DEFAULT_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: 'stf-1',
    name: 'Arjun Menon',
    email: 'staff@chaqr.in',
    password: 'chaqr123',
    role: 'Counter Staff',
    shift: 'Morning (7am–3pm)',
    active: true,
    phone: '+91 98470 11223',
  },
  {
    id: 'stf-2',
    name: 'Fathima Beevi',
    email: 'fathima@chaqr.in',
    password: 'chaqr123',
    role: 'Tea Maker',
    shift: 'Morning (7am–3pm)',
    active: true,
    phone: '+91 98470 44556',
  },
  {
    id: 'stf-3',
    name: 'Rahul Krishnan',
    email: 'rahul@chaqr.in',
    password: 'chaqr123',
    role: 'Kitchen Prep',
    shift: 'Evening (3pm–11pm)',
    active: true,
    phone: '+91 98470 77889',
  },
  {
    id: 'stf-4',
    name: 'Nikhil Varma',
    email: 'nikhil@chaqr.in',
    password: 'chaqr123',
    role: 'Counter Staff',
    shift: 'Evening (3pm–11pm)',
    active: false,
    phone: '+91 98470 99001',
  },
];

export function getInitialStaffAccounts(): StaffAccount[] {
  try {
    const saved = localStorage.getItem(STORAGE_STAFF_ACCOUNTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as StaffAccount[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_STAFF_ACCOUNTS;
}

export const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  shopName: 'ChaQR',
  tagline: 'Scan. Order. Enjoy.',
  upiHandle: 'chaqr.teahouse@okicici',
  defaultPrepMinutes: '5–8 mins',
  acceptingOrders: true,
};

export function getInitialShopSettings(): ShopSettings {
  try {
    const saved = localStorage.getItem(STORAGE_SHOP_SETTINGS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as ShopSettings;
      if (parsed && parsed.shopName) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_SHOP_SETTINGS;
}

export function getInitialOrderCounter(): number {
  try {
    const saved = localStorage.getItem(STORAGE_COUNTER_KEY);
    const parsed = saved ? parseInt(saved, 10) : 1025;
    return Number.isNaN(parsed) ? 1025 : parsed;
  } catch {
    return 1025;
  }
}
