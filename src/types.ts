export type Category =
  | 'Tea & Hot Drinks'
  | 'Snacks'
  | 'Quick Bites'
  | 'Cold Drinks'
  | 'Desserts';

export type AvailabilityStatus = 'Available' | 'Low Stock' | 'Sold Out';

export type IllustrationKey =
  | 'milk-tea'
  | 'black-tea'
  | 'ginger-tea'
  | 'cardamom-tea'
  | 'boost'
  | 'horlicks'
  | 'black-coffee'
  | 'vada'
  | 'parippu-vada'
  | 'pazhampori'
  | 'unniyappam'
  | 'bonda'
  | 'puffs'
  | 'sandwich'
  | 'omelette'
  | 'lime-drink'
  | 'water-bottle'
  | 'cake-slice'
  | 'biscuit-combo';

export interface MenuItem {
  id: string;
  name: string;
  category: Category;
  description: string;
  longDescription: string;
  price: number;
  stockQuantity?: number;
  status: AvailabilityStatus;
  prepTime: string;
  image?: string;
  illustration?: IllustrationKey;
  options?: string[];
  featured?: boolean;
}

export interface CartItem {
  cartItemId: string;
  product: MenuItem;
  quantity: number;
  selectedOption?: string;
}

export type PaymentMethod = 'UPI / GPay' | 'Cash at Counter';

export type OrderStatus =
  | 'Order Received'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Served';

export type PaymentStatus = 'Paid' | 'Payment Pending';

export interface Order {
  id: string;
  orderNumber: string;
  tableNumber: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  estimatedPrepMinutes: string;
  customerNote?: string;
}

export type CustomerView =
  | 'home'
  | 'menu'
  | 'cart'
  | 'checkout'
  | 'confirmation'
  | 'orders';

export type TableStatus = 'Available' | 'Ordering' | 'Preparing' | 'Ready';

export interface TableRecord {
  id: string;
  tableNumber: string;
  status: TableStatus;
}

export type StockMap = Record<string, number>;

export type TableOverrideMap = Record<string, TableStatus | null>;

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'Counter Staff' | 'Tea Maker' | 'Kitchen Prep';
  shift: 'Morning (7am–3pm)' | 'Evening (3pm–11pm)';
  active: boolean;
  phone: string;
}

export interface ShopSettings {
  shopName: string;
  tagline: string;
  upiHandle: string;
  defaultPrepMinutes: string;
  acceptingOrders: boolean;
}

export interface ChaqrSharedState {
  products: MenuItem[];
  stockMap: StockMap;
  orders: Order[];
  tables: TableRecord[];
  tableOverrides: TableOverrideMap;
  staffAccounts: StaffAccount[];
  shopSettings: ShopSettings;
  orderCounter: number;
}
