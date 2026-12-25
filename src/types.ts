export type ViewTab = 'pos' | 'orders' | 'menu' | 'inventory' | 'revenue';

export type DrinkCategory =
  | 'Trà sữa'
  | 'Trà trái cây'
  | 'Matcha & Sữa tươi'
  | 'Kem cheese';

export type DrinkSize = 'M' | 'L';
export type SugarLevel = '0%' | '30%' | '50%' | '70%' | '100%';
export type IceLevel = '0%' | '50%' | '100%';

export type OrderStatus = 'pending' | 'preparing' | 'completed' | 'cancelled';
export type OrderType = 'dine_in' | 'takeaway' | 'delivery';
export type PaymentMethod = 'cash' | 'transfer';

export type InventoryCategory = 'Trà & Bột' | 'Sữa & Kem' | 'Topping & Mứt' | 'Đường & Syrup' | 'Bao bì';
export type StockLogType = 'in' | 'out' | 'sale' | 'return';

export interface RecipeItem {
  inventoryId: string;
  amount: number; // quantity consumed per cup (size M)
}

export interface DrinkVisualTheme {
  topColor: string;
  midColor: string;
  bottomColor: string;
  hasPearls?: boolean;
  hasFoam?: boolean;
  hasFruit?: boolean;
}

export interface Drink {
  id: string;
  name: string;
  category: DrinkCategory;
  priceM: number;
  priceL: number;
  description: string;
  image?: string;
  theme: DrinkVisualTheme;
  available: boolean;
  featured?: boolean;
  recipe: RecipeItem[];
}

export interface Topping {
  id: string;
  name: string;
  price: number;
  available: boolean;
  inventoryId?: string;
  inventoryAmount?: number;
}

export interface CartItem {
  cartId: string;
  drinkId: string;
  drinkName: string;
  size: DrinkSize;
  sugar: SugarLevel;
  ice: IceLevel;
  toppings: { id: string; name: string; price: number }[];
  quantity: number;
  unitPrice: number; // base size price + toppings
  note: string;
}

export interface Order {
  id: string;
  code: string;
  createdAt: string; // ISO string
  dateKey: string; // YYYY-MM-DD local
  customerName: string;
  orderType: OrderType;
  tableOrPhone: string;
  items: CartItem[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  note: string;
  inventoryDeducted?: boolean;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: InventoryCategory;
  unit: string;
  quantity: number;
  minQuantity: number;
  unitCost: number;
  supplier: string;
  updatedAt: string;
}

export interface StockLog {
  id: string;
  inventoryId: string;
  itemName: string;
  unit: string;
  type: StockLogType;
  amount: number; // positive number
  balanceAfter: number;
  reason: string;
  createdAt: string;
}

export interface DailyRevenuePoint {
  dateKey: string;
  label: string;
  fullLabel: string;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  cupsSold: number;
  cashRevenue: number;
  transferRevenue: number;
  revenue: number;
}
