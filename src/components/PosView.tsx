import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  ShoppingBag,
  Banknote,
  QrCode,
  ArrowRight,
} from 'lucide-react';
import type {
  CartItem,
  Drink,
  DrinkCategory,
  DrinkSize,
  IceLevel,
  Order,
  OrderType,
  PaymentMethod,
  SugarLevel,
  Topping,
} from '../types';
import { DrinkVisual } from './DrinkVisual';
import { formatVND } from '../utils/format';

interface PosViewProps {
  drinks: Drink[];
  toppings: Topping[];
  onCreateOrder: (payload: {
    customerName: string;
    orderType: OrderType;
    tableOrPhone: string;
    items: CartItem[];
    discountPercent: number;
    paymentMethod: PaymentMethod;
    note: string;
  }) => Order;
  onNotify: (msg: string, tone?: 'success' | 'warning' | 'error') => void;
}

const CATEGORIES: ('Tất cả' | DrinkCategory)[] = [
  'Tất cả',
  'Trà sữa',
  'Kem cheese',
  'Trà trái cây',
  'Matcha & Sữa tươi',
];

const SUGAR_LEVELS: SugarLevel[] = ['0%', '30%', '50%', '70%', '100%'];
const ICE_LEVELS: IceLevel[] = ['0%', '50%', '100%'];

export const PosView: React.FC<PosViewProps> = ({
  drinks,
  toppings,
  onCreateOrder,
  onNotify,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Tất cả' | DrinkCategory>('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  // Order metadata state
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState<OrderType>('takeaway');
  const [tableOrPhone, setTableOrPhone] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [orderNote, setOrderNote] = useState('');

  // Customizer modal state
  const [customizingDrink, setCustomizingDrink] = useState<Drink | null>(null);
  const [size, setSize] = useState<DrinkSize>('M');
  const [sugar, setSugar] = useState<SugarLevel>('70%');
  const [ice, setIce] = useState<IceLevel>('100%');
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [qty, setQty] = useState<number>(1);
  const [itemNote, setItemNote] = useState('');

  const availableToppings = useMemo(
    () => toppings.filter((t) => t.available),
    [toppings]
  );

  const filteredDrinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return drinks.filter((d) => {
      if (!d.available) return false;
      const matchCat = selectedCategory === 'Tất cả' || d.category === selectedCategory;
      const matchSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [drinks, selectedCategory, searchQuery]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const total = Math.max(0, subtotal - discountAmount);
  const totalCups = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const openCustomizer = (drink: Drink) => {
    setCustomizingDrink(drink);
    setSize('M');
    setSugar('70%');
    setIce('100%');
    setSelectedToppings([]);
    setQty(1);
    setItemNote('');
  };

  const toggleTopping = (id: string) => {
    setSelectedToppings((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const customizerUnitPrice = useMemo(() => {
    if (!customizingDrink) return 0;
    const base = size === 'L' ? customizingDrink.priceL : customizingDrink.priceM;
    const topSum = availableToppings
      .filter((t) => selectedToppings.includes(t.id))
      .reduce((sum, t) => sum + t.price, 0);
    return base + topSum;
  }, [customizingDrink, size, selectedToppings, availableToppings]);

  const handleAddToCart = () => {
    if (!customizingDrink) return;
    const chosenTops = availableToppings
      .filter((t) => selectedToppings.includes(t.id))
      .map((t) => ({ id: t.id, name: t.name, price: t.price }));

    const newItem: CartItem = {
      cartId: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      drinkId: customizingDrink.id,
      drinkName: customizingDrink.name,
      size,
      sugar,
      ice,
      toppings: chosenTops,
      quantity: qty,
      unitPrice: customizerUnitPrice,
      note: itemNote.trim(),
    };

    setCart((prev) => [...prev, newItem]);
    onNotify(`Đã thêm ${qty} ${customizingDrink.name} (${size}) vào giỏ`);
    setCustomizingDrink(null);
  };

  const updateCartQty = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleSubmitOrder = () => {
    if (cart.length === 0) {
      onNotify('Vui lòng chọn ít nhất 1 món trước khi tạo đơn', 'warning');
      return;
    }
    onCreateOrder({
      customerName: customerName.trim() || 'Khách vãng lai',
      orderType,
      tableOrPhone:
        tableOrPhone.trim() ||
        (orderType === 'takeaway' ? 'Mang về' : orderType === 'dine_in' ? 'Tại quầy' : ''),
      items: cart,
      discountPercent,
      paymentMethod,
      note: orderNote.trim(),
    });
    setCart([]);
    setCustomerName('');
    setTableOrPhone('');
    setDiscountPercent(0);
    setOrderNote('');
    setMobileCartOpen(false);
  };

  const cartPanel = (
    <div className="flex h-full flex-col bg-[#fffdf9] border-l border-[#e8d8ca]">
      <div className="flex items-center justify-between border-b border-[#eee1d5] px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#3e2723]">
            Đơn hiện tại
          </h2>
          <div className="text-xs text-[#855a3e] tabular-nums">
            {totalCups} ly · {cart.length} dòng món
          </div>
        </div>
        <div className="flex items-center gap-2">
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCart([])}
              className="text-xs font-medium text-[#a85460] hover:text-[#7c3742] transition-colors whitespace-nowrap"
            >
              Xóa giỏ
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileCartOpen(false)}
            className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#f5ede3] xl:hidden"
            aria-label="Đóng giỏ hàng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Order info fields */}
      <div className="border-b border-[#eee1d5] px-5 py-3.5 space-y-2.5 bg-[#fcf8f3]">
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#efe4d8] p-1">
          {(
            [
              { id: 'dine_in', label: 'Tại quán' },
              { id: 'takeaway', label: 'Mang đi' },
              { id: 'delivery', label: 'Giao hàng' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setOrderType(t.id)}
              className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                orderType === t.id
                  ? 'bg-[#fffdf9] text-[#3e2723] shadow-xs'
                  : 'text-[#6b442a] hover:text-[#3e2723]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Tên khách hàng"
            className="w-full rounded-lg border border-[#dfd0c2] bg-white px-3 py-2 text-xs text-[#3e2723] placeholder:text-[#a68c79] focus:border-[#a85460] focus:outline-none"
          />
          <input
            type="text"
            value={tableOrPhone}
            onChange={(e) => setTableOrPhone(e.target.value)}
            placeholder={
              orderType === 'dine_in'
                ? 'Số bàn (vd: Bàn 3)'
                : orderType === 'delivery'
                ? 'Số điện thoại'
                : 'Ghi chú quầy'
            }
            className="w-full rounded-lg border border-[#dfd0c2] bg-white px-3 py-2 text-xs text-[#3e2723] placeholder:text-[#a68c79] focus:border-[#a85460] focus:outline-none"
          />
        </div>
      </div>

      {/* Cart items list */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {cart.length === 0 ? (
          <div className="flex h-full min-h-[180px] flex-col items-center justify-center text-center px-4">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7e4e6] text-[#a85460]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div className="text-sm font-medium text-[#3e2723]">
              Giỏ hàng đang trống
            </div>
            <div className="mt-1 text-xs leading-relaxed text-[#855a3e]">
              Chọn một món bên trái để tùy chỉnh đường, đá và topping.
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#eee1d5]">
            {cart.map((item) => (
              <div key={item.cartId} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#3e2723] leading-snug">
                      {item.drinkName}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#855a3e]">
                      Size {item.size} · Đường {item.sugar} · Đá {item.ice}
                    </div>
                    {item.toppings.length > 0 && (
                      <div className="mt-0.5 text-[11px] text-[#a85460]">
                        + {item.toppings.map((t) => t.name).join(', ')}
                      </div>
                    )}
                    {item.note && (
                      <div className="mt-0.5 text-[11px] italic text-[#7b5845]">
                        “{item.note}”
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCartItem(item.cartId)}
                    className="rounded-md p-1 text-[#a68c79] hover:bg-[#fcf3f3] hover:text-[#b42318] transition-colors shrink-0"
                    aria-label="Xóa món"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-1 rounded-lg border border-[#dfd0c2] bg-[#fbf6f0] p-0.5">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.cartId, -1)}
                      className="flex h-6 w-6 items-center justify-center rounded text-[#52352b] hover:bg-white transition-colors"
                      aria-label="Giảm số lượng"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-medium tabular-nums text-[#3e2723]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.cartId, 1)}
                      className="flex h-6 w-6 items-center justify-center rounded text-[#52352b] hover:bg-white transition-colors"
                      aria-label="Tăng số lượng"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="font-mono text-sm font-medium tabular-nums text-[#3e2723]">
                    {formatVND(item.unitPrice * item.quantity)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Checkout footer */}
      <div className="border-t border-[#e8d8ca] bg-[#fbf6f0] px-5 py-4 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-[#6b442a]">Giảm giá</span>
          <div className="flex items-center gap-1">
            {[0, 5, 10, 15].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setDiscountPercent(pct)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium tabular-nums transition-colors ${
                  discountPercent === pct
                    ? 'bg-[#f0cfd3] text-[#3e2723]'
                    : 'bg-[#efe4d8] text-[#6b442a] hover:bg-[#e5d5c5]'
                }`}
              >
                {pct === 0 ? 'Không' : `${pct}%`}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          value={orderNote}
          onChange={(e) => setOrderNote(e.target.value)}
          placeholder="Ghi chú đơn hàng (vd: ít ngọt, tách đá riêng)"
          className="w-full rounded-lg border border-[#dfd0c2] bg-white px-3 py-2 text-xs text-[#3e2723] placeholder:text-[#a68c79] focus:border-[#a85460] focus:outline-none"
        />

        {/* Payment method */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPaymentMethod('cash')}
            className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              paymentMethod === 'cash'
                ? 'border-[#6b442a] bg-[#6b442a] text-[#fffdf9]'
                : 'border-[#dfd0c2] bg-white text-[#52352b] hover:bg-[#f5ede3]'
            }`}
          >
            <Banknote className="h-3.5 w-3.5" />
            <span>Tiền mặt</span>
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('transfer')}
            className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              paymentMethod === 'transfer'
                ? 'border-[#a85460] bg-[#a85460] text-[#fffdf9]'
                : 'border-[#dfd0c2] bg-white text-[#52352b] hover:bg-[#fcf3f3]'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>Chuyển khoản</span>
          </button>
        </div>

        <div className="space-y-1 pt-1 text-xs">
          <div className="flex justify-between text-[#6b442a]">
            <span>Tạm tính</span>
            <span className="font-mono tabular-nums">{formatVND(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-[#a85460]">
              <span>Chiết khấu ({discountPercent}%)</span>
              <span className="font-mono tabular-nums">-{formatVND(discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between pt-1.5 text-base font-semibold text-[#3e2723]">
            <span>Tổng cộng</span>
            <span className="font-mono tabular-nums">{formatVND(total)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmitOrder}
          disabled={cart.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6b442a] px-4 py-3 text-sm font-medium text-[#fffdf9] transition-colors hover:bg-[#52352b] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
        >
          <span>Tạo đơn & Thanh toán</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-full min-h-[calc(100vh-64px)]">
      {/* Left: Menu Catalog */}
      <div className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-8 pb-24 xl:pb-8">
        {/* Filter & Search Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#efe4d8] p-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[#fffdf9] text-[#3e2723] shadow-xs'
                    : 'text-[#6b442a] hover:text-[#3e2723]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9d7357]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên món..."
              className="w-full rounded-xl border border-[#e3d2c3] bg-[#fffdf9] py-2 pl-9 pr-3 text-sm text-[#3e2723] placeholder:text-[#a68c79] focus:border-[#a85460] focus:outline-none"
            />
          </div>
        </div>

        {/* Drink Grid */}
        {filteredDrinks.length === 0 ? (
          <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] px-6 py-16 text-center">
            <div className="text-base font-medium text-[#3e2723]">
              Không tìm thấy món phù hợp
            </div>
            <div className="mt-1 text-sm text-[#855a3e]">
              Thử đổi danh mục hoặc từ khóa tìm kiếm khác.
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDrinks.map((drink) => (
              <button
                key={drink.id}
                type="button"
                onClick={() => openCustomizer(drink)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d9b2b8] hover:shadow-[0_8px_24px_-12px_rgba(107,68,42,0.18)]"
              >
                <DrinkVisual drink={drink} className="w-full" />
                <div className="flex flex-1 flex-col justify-between p-4 w-full">
                  <div>
                    <div className="text-[11px] font-medium text-[#a85460]">
                      {drink.category}
                    </div>
                    <div className="mt-1 text-[15px] font-semibold leading-snug text-[#3e2723]">
                      {drink.name}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#7b5845]">
                      {drink.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#f2e7dc]">
                    <div className="font-mono text-sm font-semibold tabular-nums text-[#3e2723]">
                      {formatVND(drink.priceM)}
                      <span className="ml-1.5 font-sans text-[11px] font-normal text-[#855a3e]">
                        · L {formatVND(drink.priceL)}
                      </span>
                    </div>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f7e4e6] text-[#6b442a] transition-colors group-hover:bg-[#6b442a] group-hover:text-[#fffdf9]">
                      <Plus className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Desktop Cart Sidebar */}
      <aside className="hidden xl:block xl:w-[360px] xl:shrink-0 sticky top-16 h-[calc(100vh-64px)]">
        {cartPanel}
      </aside>

      {/* Mobile floating cart trigger bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#e5d5c5] bg-[#fffdf9]/95 px-4 py-3 backdrop-blur-sm xl:hidden">
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="flex w-full items-center justify-between rounded-xl bg-[#6b442a] px-4 py-3 text-sm font-medium text-[#fffdf9]"
        >
          <span className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#f7e4e6]" />
            <span>Xem đơn hiện tại ({totalCups} ly)</span>
          </span>
          <span className="font-mono tabular-nums">{formatVND(total)}</span>
        </button>
      </div>

      {/* Mobile cart slide-over */}
      {mobileCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end xl:hidden">
          <div
            className="fixed inset-0 bg-[#3e2723]/35"
            onClick={() => setMobileCartOpen(false)}
          />
          <div className="relative z-10 h-full w-full max-w-sm shadow-2xl">
            {cartPanel}
          </div>
        </div>
      )}

      {/* Drink Customizer Modal */}
      {customizingDrink && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setCustomizingDrink(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#e5d5c5] bg-[#fffdf9] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <DrinkVisual
                drink={customizingDrink}
                aspectClass="aspect-[16/7]"
                className="w-full"
              />
              <button
                type="button"
                onClick={() => setCustomizingDrink(null)}
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#fffdf9]/90 text-[#3e2723] shadow-sm hover:bg-white"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <div>
                <div className="text-xs font-medium text-[#a85460]">
                  {customizingDrink.category}
                </div>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#3e2723]">
                  {customizingDrink.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#7b5845]">
                  {customizingDrink.description}
                </p>
              </div>

              {/* Size selector */}
              <div>
                <div className="mb-2 text-xs font-semibold text-[#52352b]">
                  Chọn kích cỡ
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['M', 'L'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSize(sz)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm transition-colors ${
                        size === sz
                          ? 'border-[#6b442a] bg-[#f7e4e6]/60 text-[#3e2723] font-semibold'
                          : 'border-[#e5d5c5] bg-white text-[#6b442a] hover:bg-[#fbf6f0]'
                      }`}
                    >
                      <span>Size {sz}</span>
                      <span className="font-mono text-xs tabular-nums">
                        {formatVND(
                          sz === 'L' ? customizingDrink.priceL : customizingDrink.priceM
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sugar level */}
              <div>
                <div className="mb-2 text-xs font-semibold text-[#52352b]">
                  Mức đường
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {SUGAR_LEVELS.map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setSugar(lv)}
                      className={`rounded-lg border py-2 text-xs font-medium tabular-nums transition-colors ${
                        sugar === lv
                          ? 'border-[#a85460] bg-[#a85460] text-white'
                          : 'border-[#e5d5c5] bg-white text-[#6b442a] hover:bg-[#fcf3f3]'
                      }`}
                    >
                      {lv}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ice level */}
              <div>
                <div className="mb-2 text-xs font-semibold text-[#52352b]">
                  Mức đá
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {ICE_LEVELS.map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setIce(lv)}
                      className={`rounded-lg border py-2 text-xs font-medium tabular-nums transition-colors ${
                        ice === lv
                          ? 'border-[#6b442a] bg-[#6b442a] text-white'
                          : 'border-[#e5d5c5] bg-white text-[#6b442a] hover:bg-[#fbf6f0]'
                      }`}
                    >
                      {lv === '0%' ? 'Không đá' : lv === '50%' ? 'Đá vừa (50%)' : 'Đá thường'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toppings */}
              {availableToppings.length > 0 && (
                <div>
                  <div className="mb-2 text-xs font-semibold text-[#52352b]">
                    Thêm topping
                  </div>
                  <div className="divide-y divide-[#f2e7dc] rounded-xl border border-[#e5d5c5] bg-white">
                    {availableToppings.map((top) => {
                      const checked = selectedToppings.includes(top.id);
                      return (
                        <label
                          key={top.id}
                          className="flex cursor-pointer items-center justify-between px-3.5 py-2.5 text-sm hover:bg-[#fcf8f3]"
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleTopping(top.id)}
                              className="h-4 w-4 rounded border-[#d9c5b4] accent-[#6b442a]"
                            />
                            <span className="text-[#3e2723]">{top.name}</span>
                          </span>
                          <span className="font-mono text-xs tabular-nums text-[#855a3e]">
                            +{formatVND(top.price)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Note */}
              <div>
                <div className="mb-2 text-xs font-semibold text-[#52352b]">
                  Ghi chú riêng
                </div>
                <input
                  type="text"
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  placeholder="Ví dụ: ít béo, để riêng trân châu..."
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2.5 text-xs text-[#3e2723] placeholder:text-[#a68c79] focus:border-[#a85460] focus:outline-none"
                />
              </div>
            </div>

            {/* Footer add action */}
            <div className="flex items-center gap-3 border-t border-[#eee1d5] bg-[#fbf6f0] px-6 py-4">
              <div className="flex items-center gap-1 rounded-xl border border-[#dfd0c2] bg-white p-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#52352b] hover:bg-[#f5ede3]"
                  aria-label="Giảm"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-7 text-center font-mono text-sm font-semibold tabular-nums text-[#3e2723]">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#52352b] hover:bg-[#f5ede3]"
                  aria-label="Tăng"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex flex-1 items-center justify-between rounded-xl bg-[#6b442a] px-4 py-3 text-sm font-medium text-[#fffdf9] hover:bg-[#52352b] transition-colors"
              >
                <span>Thêm vào đơn</span>
                <span className="font-mono tabular-nums">
                  {formatVND(customizerUnitPrice * qty)}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
