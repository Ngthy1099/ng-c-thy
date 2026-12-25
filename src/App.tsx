import React, { useEffect, useMemo, useState } from 'react';
import { Menu as MenuIcon, ShoppingBag } from 'lucide-react';
import type {
  CartItem,
  Drink,
  InventoryItem,
  Order,
  OrderStatus,
  OrderType,
  PaymentMethod,
  StockLog,
  Topping,
  ViewTab,
} from './types';
import {
  INITIAL_DRINKS,
  INITIAL_INVENTORY,
  INITIAL_STOCK_LOGS,
  INITIAL_TOPPINGS,
  generateSeedOrders,
} from './data/seedData';
import { Sidebar } from './components/Sidebar';
import { PosView } from './components/PosView';
import { OrdersView } from './components/OrdersView';
import { MenuView } from './components/MenuView';
import { InventoryView } from './components/InventoryView';
import { RevenueView } from './components/RevenueView';
import { ReceiptModal } from './components/ReceiptModal';
import { formatTodayHeader, formatVND, getLocalDateKey } from './utils/format';

const STORAGE_KEYS = {
  drinks: 'milktea_drinks_v1',
  toppings: 'milktea_toppings_v1',
  inventory: 'milktea_inventory_v1',
  orders: 'milktea_orders_v1',
  stockLogs: 'milktea_stock_logs_v1',
};

function readStorage<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

const VIEW_TITLE: Record<ViewTab, { title: string; subtitle: string }> = {
  pos: { title: 'Gọi món tại quầy', subtitle: 'Chọn đồ uống, tùy chỉnh size, đường, đá và topping' },
  orders: { title: 'Quản lý đơn hàng', subtitle: 'Theo dõi tiến độ pha chế, hoàn thành và in hóa đơn' },
  menu: { title: 'Quản lý menu', subtitle: 'Chỉnh sửa đồ uống, topping và định lượng trừ kho' },
  inventory: { title: 'Quản lý kho nguyên liệu', subtitle: 'Kiểm soát tồn kho, cảnh báo sắp hết và lịch sử nhập xuất' },
  revenue: { title: 'Thống kê doanh thu', subtitle: 'Báo cáo doanh thu theo ngày, kênh thanh toán và món bán chạy' },
};

interface ToastState {
  message: string;
  tone: 'success' | 'warning' | 'error';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('pos');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [drinks, setDrinks] = useState<Drink[]>(() =>
    readStorage(STORAGE_KEYS.drinks, () => INITIAL_DRINKS)
  );
  const [toppings, setToppings] = useState<Topping[]>(() =>
    readStorage(STORAGE_KEYS.toppings, () => INITIAL_TOPPINGS)
  );
  const [inventory, setInventory] = useState<InventoryItem[]>(() =>
    readStorage(STORAGE_KEYS.inventory, () => INITIAL_INVENTORY)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, () => generateSeedOrders())
  );
  const [stockLogs, setStockLogs] = useState<StockLog[]>(() =>
    readStorage(STORAGE_KEYS.stockLogs, () => INITIAL_STOCK_LOGS)
  );

  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [receiptTitle, setReceiptTitle] = useState('Hóa đơn bán hàng');
  const [toast, setToast] = useState<ToastState | null>(null);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.drinks, JSON.stringify(drinks));
    } catch { /* ignore quota */ }
  }, [drinks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.toppings, JSON.stringify(toppings));
    } catch { /* ignore quota */ }
  }, [toppings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventory));
    } catch { /* ignore quota */ }
  }, [inventory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch { /* ignore quota */ }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.stockLogs, JSON.stringify(stockLogs));
    } catch { /* ignore quota */ }
  }, [stockLogs]);

  const showToast = (
    message: string,
    tone: 'success' | 'warning' | 'error' = 'success'
  ) => {
    setToast({ message, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'pending' || o.status === 'preparing').length,
    [orders]
  );

  const lowStockCount = useMemo(
    () => inventory.filter((i) => i.quantity <= i.minQuantity).length,
    [inventory]
  );

  const todayRevenue = useMemo(() => {
    const today = getLocalDateKey();
    return orders
      .filter((o) => o.dateKey === today && o.status !== 'cancelled')
      .reduce((s, o) => s + o.total, 0);
  }, [orders]);

  // Helper to compute ingredient usage for an order
  const computeOrderUsage = (items: CartItem[]): Map<string, number> => {
    const usage = new Map<string, number>();
    for (const item of items) {
      const drink = drinks.find((d) => d.id === item.drinkId);
      const sizeMultiplier = item.size === 'L' ? 1.25 : 1;
      if (drink) {
        for (const r of drink.recipe) {
          const isPackaging = r.inventoryId === 'inv-cup' || r.inventoryId === 'inv-straw';
          const amt = (isPackaging ? r.amount : r.amount * sizeMultiplier) * item.quantity;
          usage.set(r.inventoryId, (usage.get(r.inventoryId) || 0) + Math.round(amt * 10) / 10);
        }
      }
      for (const top of item.toppings) {
        const tDef = toppings.find((t) => t.id === top.id);
        if (tDef?.inventoryId && tDef.inventoryAmount) {
          const amt = tDef.inventoryAmount * item.quantity;
          usage.set(tDef.inventoryId, (usage.get(tDef.inventoryId) || 0) + amt);
        }
      }
    }
    return usage;
  };

  // Create POS order and deduct inventory automatically
  const handleCreateOrder = (payload: {
    customerName: string;
    orderType: OrderType;
    tableOrPhone: string;
    items: CartItem[];
    discountPercent: number;
    paymentMethod: PaymentMethod;
    note: string;
  }): Order => {
    const subtotal = payload.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    const discountAmount = Math.round((subtotal * payload.discountPercent) / 100);
    const total = Math.max(0, subtotal - discountAmount);
    const now = new Date();
    const maxSeq = orders.reduce((max, o) => {
      const m = o.code.match(/(\d+)$/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 100);
    const code = `MT-${String(maxSeq + 1).padStart(4, '0')}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      code,
      createdAt: now.toISOString(),
      dateKey: getLocalDateKey(now),
      customerName: payload.customerName,
      orderType: payload.orderType,
      tableOrPhone: payload.tableOrPhone,
      items: payload.items,
      subtotal,
      discountPercent: payload.discountPercent,
      discountAmount,
      total,
      paymentMethod: payload.paymentMethod,
      status: 'pending',
      note: payload.note,
      inventoryDeducted: true,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Deduct stock
    const usage = computeOrderUsage(payload.items);
    if (usage.size > 0) {
      const createdLogs: StockLog[] = [];
      setInventory((prev) =>
        prev.map((inv) => {
          const used = usage.get(inv.id);
          if (!used) return inv;
          const nextQty = Math.max(0, Math.round((inv.quantity - used) * 10) / 10);
          createdLogs.push({
            id: `log-${Date.now()}-${inv.id}`,
            inventoryId: inv.id,
            itemName: inv.name,
            unit: inv.unit,
            type: 'sale',
            amount: used,
            balanceAfter: nextQty,
            reason: `Trừ kho tự động theo đơn ${code}`,
            createdAt: now.toISOString(),
          });
          return { ...inv, quantity: nextQty, updatedAt: now.toISOString() };
        })
      );
      if (createdLogs.length > 0) {
        setStockLogs((prev) => [...createdLogs, ...prev]);
      }
    }

    setReceiptTitle(`Đã tạo đơn ${code}`);
    setReceiptOrder(newOrder);
    showToast(`Đã tạo đơn ${code} · ${formatVND(total)}`);
    return newOrder;
  };

  const handleUpdateOrderStatus = (
    orderId: string,
    nextStatus: OrderStatus,
    restoreStock = false
  ) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );

    if (nextStatus === 'cancelled' && restoreStock && target.inventoryDeducted) {
      const usage = computeOrderUsage(target.items);
      const nowIso = new Date().toISOString();
      const logs: StockLog[] = [];
      setInventory((prev) =>
        prev.map((inv) => {
          const amt = usage.get(inv.id);
          if (!amt) return inv;
          const nextQty = Math.round((inv.quantity + amt) * 10) / 10;
          logs.push({
            id: `log-ret-${Date.now()}-${inv.id}`,
            inventoryId: inv.id,
            itemName: inv.name,
            unit: inv.unit,
            type: 'return',
            amount: amt,
            balanceAfter: nextQty,
            reason: `Hoàn nguyên liệu do hủy đơn ${target.code}`,
            createdAt: nowIso,
          });
          return { ...inv, quantity: nextQty, updatedAt: nowIso };
        })
      );
      if (logs.length > 0) {
        setStockLogs((prev) => [...logs, ...prev]);
      }
    }

    const label =
      nextStatus === 'preparing'
        ? 'Đang pha chế'
        : nextStatus === 'completed'
        ? 'Hoàn thành'
        : nextStatus === 'cancelled'
        ? 'Đã hủy'
        : 'Chờ pha chế';
    showToast(`Đơn ${target.code} → ${label}`);
  };

  // Menu CRUD handlers
  const handleSaveDrink = (drink: Drink) => {
    setDrinks((prev) => {
      const exists = prev.some((d) => d.id === drink.id);
      return exists
        ? prev.map((d) => (d.id === drink.id ? drink : d))
        : [drink, ...prev];
    });
    showToast(`Đã lưu món "${drink.name}"`);
  };

  const handleDeleteDrink = (drinkId: string) => {
    setDrinks((prev) => prev.filter((d) => d.id !== drinkId));
    showToast('Đã xóa món khỏi menu', 'warning');
  };

  const handleToggleDrinkAvailability = (drinkId: string) => {
    setDrinks((prev) =>
      prev.map((d) => (d.id === drinkId ? { ...d, available: !d.available } : d))
    );
  };

  const handleSaveTopping = (topping: Topping) => {
    setToppings((prev) => {
      const exists = prev.some((t) => t.id === topping.id);
      return exists
        ? prev.map((t) => (t.id === topping.id ? topping : t))
        : [...prev, topping];
    });
    showToast(`Đã lưu topping "${topping.name}"`);
  };

  const handleDeleteTopping = (toppingId: string) => {
    setToppings((prev) => prev.filter((t) => t.id !== toppingId));
    showToast('Đã xóa topping', 'warning');
  };

  const handleToggleToppingAvailability = (toppingId: string) => {
    setToppings((prev) =>
      prev.map((t) => (t.id === toppingId ? { ...t, available: !t.available } : t))
    );
  };

  // Inventory CRUD handlers
  const handleSaveInventoryItem = (item: InventoryItem) => {
    setInventory((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      return exists
        ? prev.map((i) => (i.id === item.id ? item : i))
        : [...prev, item];
    });
    showToast(`Đã lưu nguyên liệu "${item.name}"`);
  };

  const handleDeleteInventoryItem = (itemId: string) => {
    setInventory((prev) => prev.filter((i) => i.id !== itemId));
    showToast('Đã xóa nguyên liệu khỏi kho', 'warning');
  };

  const handleAdjustStock = (payload: {
    inventoryId: string;
    type: 'in' | 'out';
    amount: number;
    reason: string;
  }) => {
    const target = inventory.find((item) => item.id === payload.inventoryId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    const delta = payload.type === 'in' ? payload.amount : -payload.amount;
    const nextQty = Math.max(0, Math.round((target.quantity + delta) * 10) / 10);

    setInventory((prev) =>
      prev.map((item) =>
        item.id === payload.inventoryId
          ? { ...item, quantity: nextQty, updatedAt: nowIso }
          : item
      )
    );
    setStockLogs((logs) => [
      {
        id: `log-${Date.now()}`,
        inventoryId: target.id,
        itemName: target.name,
        unit: target.unit,
        type: payload.type,
        amount: payload.amount,
        balanceAfter: nextQty,
        reason: payload.reason,
        createdAt: nowIso,
      },
      ...logs,
    ]);
    showToast(
      `Đã ${payload.type === 'in' ? 'nhập' : 'xuất'} kho ${target.name}`
    );
  };

  const handleResetDemoData = () => {
    const freshOrders = generateSeedOrders();
    setDrinks(INITIAL_DRINKS);
    setToppings(INITIAL_TOPPINGS);
    setInventory(INITIAL_INVENTORY);
    setOrders(freshOrders);
    setStockLogs(INITIAL_STOCK_LOGS);
    showToast('Đã khôi phục dữ liệu mẫu ban đầu');
  };

  const headerInfo = VIEW_TITLE[activeTab];

  return (
    <div className="min-h-screen bg-[#fbf6f0] text-[#3e2723]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingOrdersCount={pendingOrdersCount}
        lowStockCount={lowStockCount}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        onResetDemo={handleResetDemoData}
      />

      {/* Main Content Area */}
      <div className="lg:pl-[244px] flex min-h-screen flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#e5d5c5] bg-[#fbf6f0]/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-2 text-[#6b442a] hover:bg-[#efe4d8] lg:hidden"
              aria-label="Mở menu điều hướng"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold leading-tight text-[#3e2723] truncate">
                {headerInfo.title}
              </h1>
              <div className="hidden sm:block text-xs text-[#855a3e] truncate">
                {formatTodayHeader()} · {headerInfo.subtitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('revenue')}
              className="hidden md:flex flex-col items-end text-right hover:opacity-80 transition-opacity whitespace-nowrap"
            >
              <span className="text-[11px] text-[#855a3e]">Hôm nay</span>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#3e2723]">
                {formatVND(todayRevenue)}
              </span>
            </button>
            {activeTab !== 'pos' && (
              <button
                type="button"
                onClick={() => setActiveTab('pos')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#6b442a] px-4 py-2 text-xs font-medium text-[#fffdf9] hover:bg-[#52352b] transition-colors whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Tạo đơn mới</span>
              </button>
            )}
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1">
          {activeTab === 'pos' && (
            <PosView
              drinks={drinks}
              toppings={toppings}
              onCreateOrder={handleCreateOrder}
              onNotify={showToast}
            />
          )}
          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onViewReceipt={(order) => {
                setReceiptTitle(`Hóa đơn ${order.code}`);
                setReceiptOrder(order);
              }}
            />
          )}
          {activeTab === 'menu' && (
            <MenuView
              drinks={drinks}
              toppings={toppings}
              inventory={inventory}
              onSaveDrink={handleSaveDrink}
              onDeleteDrink={handleDeleteDrink}
              onToggleDrinkAvailability={handleToggleDrinkAvailability}
              onSaveTopping={handleSaveTopping}
              onDeleteTopping={handleDeleteTopping}
              onToggleToppingAvailability={handleToggleToppingAvailability}
            />
          )}
          {activeTab === 'inventory' && (
            <InventoryView
              inventory={inventory}
              stockLogs={stockLogs}
              onSaveItem={handleSaveInventoryItem}
              onDeleteItem={handleDeleteInventoryItem}
              onAdjustStock={handleAdjustStock}
            />
          )}
          {activeTab === 'revenue' && <RevenueView orders={orders} />}
        </main>
      </div>

      {/* Receipt Modal */}
      <ReceiptModal
        order={receiptOrder}
        title={receiptTitle}
        onClose={() => setReceiptOrder(null)}
      />

      {/* Transient Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[60] rounded-xl border px-4 py-2.5 text-xs font-medium shadow-lg transition-all ${
            toast.tone === 'error'
              ? 'border-[#e7c3bf] bg-[#fff5f5] text-[#b42318]'
              : toast.tone === 'warning'
              ? 'border-[#ecd8aa] bg-[#fffaf0] text-[#92400e]'
              : 'border-[#d9c5b4] bg-[#3e2723] text-[#fffdf9]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
