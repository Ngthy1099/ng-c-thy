import React, { useMemo, useState } from 'react';
import {
  Search,
  Printer,
  Check,
  X,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import type { Order, OrderStatus } from '../types';
import { formatDateTime, formatVND, getLocalDateKey } from '../utils/format';

interface OrdersViewProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, restoreStock?: boolean) => void;
  onViewReceipt: (order: Order) => void;
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; textClass: string; nextStatus?: OrderStatus; nextLabel?: string }
> = {
  pending: {
    label: 'Chờ pha chế',
    textClass: 'text-[#a16207]',
    nextStatus: 'preparing',
    nextLabel: 'Bắt đầu pha',
  },
  preparing: {
    label: 'Đang pha chế',
    textClass: 'text-[#a85460]',
    nextStatus: 'completed',
    nextLabel: 'Hoàn thành',
  },
  completed: {
    label: 'Hoàn thành',
    textClass: 'text-[#2e6f4e]',
  },
  cancelled: {
    label: 'Đã hủy',
    textClass: 'text-[#b42318]',
  },
};

const ORDER_TYPE_LABEL: Record<Order['orderType'], string> = {
  dine_in: 'Tại quán',
  takeaway: 'Mang đi',
  delivery: 'Giao hàng',
};

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onUpdateOrderStatus,
  onViewReceipt,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);
  const [restoreStockOnCancel, setRestoreStockOnCancel] = useState(true);

  const todayKey = getLocalDateKey();

  const statusCounts = useMemo(() => {
    const base = dateFilter ? orders.filter((o) => o.dateKey === dateFilter) : orders;
    return {
      all: base.length,
      pending: base.filter((o) => o.status === 'pending').length,
      preparing: base.filter((o) => o.status === 'preparing').length,
      completed: base.filter((o) => o.status === 'completed').length,
      cancelled: base.filter((o) => o.status === 'cancelled').length,
    };
  }, [orders, dateFilter]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchDate = !dateFilter || o.dateKey === dateFilter;
      const matchQ =
        !q ||
        o.code.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.tableOrPhone.toLowerCase().includes(q);
      return matchStatus && matchDate && matchQ;
    });
  }, [orders, statusFilter, dateFilter, searchQuery]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const confirmCancel = () => {
    if (!cancellingOrder) return;
    onUpdateOrderStatus(cancellingOrder.id, 'cancelled', restoreStockOnCancel);
    setCancellingOrder(null);
  };

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Filter Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between mb-6">
        <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#efe4d8] p-1">
          {(
            [
              { id: 'all', label: `Tất cả (${statusCounts.all})` },
              { id: 'pending', label: `Chờ pha (${statusCounts.pending})` },
              { id: 'preparing', label: `Đang pha (${statusCounts.preparing})` },
              { id: 'completed', label: `Hoàn thành (${statusCounts.completed})` },
              { id: 'cancelled', label: `Đã hủy (${statusCounts.cancelled})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-2 text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-[#fffdf9] text-[#3e2723] shadow-xs'
                  : 'text-[#6b442a] hover:text-[#3e2723]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-52 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9d7357]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Mã đơn, tên khách..."
              className="w-full rounded-xl border border-[#e3d2c3] bg-[#fffdf9] py-2 pl-9 pr-3 text-xs text-[#3e2723] placeholder:text-[#a68c79] focus:border-[#a85460] focus:outline-none"
            />
          </div>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-xl border border-[#e3d2c3] bg-[#fffdf9] px-3 py-2 text-xs text-[#3e2723] focus:border-[#a85460] focus:outline-none"
            aria-label="Lọc theo ngày"
          />

          <button
            type="button"
            onClick={() => setDateFilter(dateFilter === todayKey ? '' : todayKey)}
            className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              dateFilter === todayKey
                ? 'border-[#6b442a] bg-[#6b442a] text-[#fffdf9]'
                : 'border-[#e3d2c3] bg-[#fffdf9] text-[#6b442a] hover:bg-[#f5ede3]'
            }`}
          >
            Hôm nay
          </button>

          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="rounded-lg p-2 text-[#855a3e] hover:bg-[#efe4d8]"
              title="Xóa lọc ngày"
              aria-label="Xóa lọc ngày"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#e8d8ca] bg-[#fffdf9]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#e8d8ca] bg-[#f8f1e9] text-xs font-medium text-[#6b442a]">
              <th className="py-3 pl-5 pr-3 whitespace-nowrap">Mã đơn</th>
              <th className="px-3 py-3 whitespace-nowrap">Thời gian</th>
              <th className="px-3 py-3">Khách hàng</th>
              <th className="px-3 py-3 whitespace-nowrap">Hình thức</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Số ly</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Tổng tiền</th>
              <th className="px-3 py-3 whitespace-nowrap">Thanh toán</th>
              <th className="px-3 py-3 whitespace-nowrap">Trạng thái</th>
              <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0e5d9] text-xs">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-sm text-[#855a3e]">
                  Không tìm thấy đơn hàng nào khớp bộ lọc.
                </td>
              </tr>
            ) : (
              filteredOrders.slice(0, 60).map((order) => {
                const meta = STATUS_META[order.status];
                const cupCount = order.items.reduce((s, i) => s + i.quantity, 0);
                return (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className="cursor-pointer hover:bg-[#fcf8f3] transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono font-medium text-[#3e2723] whitespace-nowrap">
                      {order.code}
                    </td>
                    <td className="px-3 py-3.5 text-[#7b5845] tabular-nums whitespace-nowrap">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-medium text-[#3e2723]">
                        {order.customerName}
                      </div>
                      {order.tableOrPhone && (
                        <div className="text-[11px] text-[#855a3e]">
                          {order.tableOrPhone}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-[#6b442a] whitespace-nowrap">
                      {ORDER_TYPE_LABEL[order.orderType]}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono tabular-nums text-[#3e2723] whitespace-nowrap">
                      {cupCount}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono font-semibold tabular-nums text-[#3e2723] whitespace-nowrap">
                      {formatVND(order.total)}
                    </td>
                    <td className="px-3 py-3.5 text-[#6b442a] whitespace-nowrap">
                      {order.paymentMethod === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span className={`font-medium ${meta.textClass}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td
                      className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        {meta.nextStatus && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOrderStatus(order.id, meta.nextStatus!)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-[#f7e4e6] px-2.5 py-1.5 text-[11px] font-medium text-[#6b442a] hover:bg-[#6b442a] hover:text-[#fffdf9] transition-colors"
                          >
                            <span>{meta.nextLabel}</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onViewReceipt(order)}
                          className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
                          title="In hóa đơn"
                          aria-label="In hóa đơn"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {filteredOrders.length > 60 && (
        <div className="mt-3 text-center text-xs text-[#855a3e]">
          Đang hiển thị 60 / {filteredOrders.length} đơn gần nhất. Lọc theo ngày hoặc tìm kiếm để xem thêm.
        </div>
      )}

      {/* Order Detail Drawer/Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#e5d5c5] bg-[#fffdf9] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#eee1d5] px-6 py-4 bg-[#fcf8f3]">
              <div>
                <div className="font-mono text-sm font-semibold text-[#3e2723]">
                  {selectedOrder.code}
                </div>
                <div className="mt-0.5 text-xs text-[#855a3e] tabular-nums">
                  {formatDateTime(selectedOrder.createdAt)} ·{' '}
                  <span className={`font-medium ${STATUS_META[selectedOrder.status].textClass}`}>
                    {STATUS_META[selectedOrder.status].label}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs rounded-xl bg-[#fbf6f0] p-3.5 border border-[#eee1d5]">
                <div>
                  <div className="text-[#855a3e]">Khách hàng</div>
                  <div className="mt-0.5 font-medium text-[#3e2723]">
                    {selectedOrder.customerName}
                  </div>
                </div>
                <div>
                  <div className="text-[#855a3e]">Hình thức</div>
                  <div className="mt-0.5 font-medium text-[#3e2723]">
                    {ORDER_TYPE_LABEL[selectedOrder.orderType]}
                    {selectedOrder.tableOrPhone ? ` · ${selectedOrder.tableOrPhone}` : ''}
                  </div>
                </div>
                <div>
                  <div className="text-[#855a3e]">Thanh toán</div>
                  <div className="mt-0.5 font-medium text-[#3e2723]">
                    {selectedOrder.paymentMethod === 'cash' ? 'Tiền mặt' : 'Chuyển khoản QR'}
                  </div>
                </div>
                <div>
                  <div className="text-[#855a3e]">Ghi chú</div>
                  <div className="mt-0.5 text-[#52352b]">
                    {selectedOrder.note || 'Không có'}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold text-[#52352b]">
                  Chi tiết món ({selectedOrder.items.reduce((s, i) => s + i.quantity, 0)} ly)
                </div>
                <div className="divide-y divide-[#f0e5d9] rounded-xl border border-[#e8d8ca] bg-white px-4">
                  {selectedOrder.items.map((item) => (
                    <div key={item.cartId} className="py-3 flex justify-between gap-3 text-xs">
                      <div>
                        <div className="font-medium text-[#3e2723]">
                          <span className="font-mono mr-1.5">{item.quantity}×</span>
                          {item.drinkName} (Size {item.size})
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#855a3e]">
                          Đường {item.sugar} · Đá {item.ice}
                          {item.toppings.length > 0 && (
                            <> · +{item.toppings.map((t) => t.name).join(', ')}</>
                          )}
                        </div>
                        {item.note && (
                          <div className="mt-0.5 text-[11px] italic text-[#a85460]">
                            Ghi chú: {item.note}
                          </div>
                        )}
                      </div>
                      <div className="font-mono tabular-nums font-medium text-[#3e2723] shrink-0">
                        {formatVND(item.unitPrice * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 pt-2 text-xs">
                <div className="flex justify-between text-[#6b442a]">
                  <span>Tạm tính</span>
                  <span className="font-mono tabular-nums">
                    {formatVND(selectedOrder.subtotal)}
                  </span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#a85460]">
                    <span>Giảm giá ({selectedOrder.discountPercent}%)</span>
                    <span className="font-mono tabular-nums">
                      -{formatVND(selectedOrder.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#eee1d5] pt-2 text-sm font-semibold text-[#3e2723]">
                  <span>Tổng thanh toán</span>
                  <span className="font-mono tabular-nums">
                    {formatVND(selectedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eee1d5] bg-[#fbf6f0] px-6 py-4">
              <div className="flex items-center gap-2">
                {selectedOrder.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCancellingOrder(selectedOrder);
                      setRestoreStockOnCancel(true);
                      setSelectedOrderId(null);
                    }}
                    className="rounded-xl border border-[#e7c3bf] bg-white px-3.5 py-2 text-xs font-medium text-[#b42318] hover:bg-[#fcf3f3]"
                  >
                    Hủy đơn
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onViewReceipt(selectedOrder);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#d9c5b4] bg-white px-3.5 py-2 text-xs font-medium text-[#52352b] hover:bg-[#f5ede3]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Hóa đơn</span>
                </button>
              </div>

              {STATUS_META[selectedOrder.status].nextStatus && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateOrderStatus(
                      selectedOrder.id,
                      STATUS_META[selectedOrder.status].nextStatus!
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#6b442a] px-4 py-2 text-xs font-medium text-[#fffdf9] hover:bg-[#52352b]"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{STATUS_META[selectedOrder.status].nextLabel}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Confirmation */}
      {cancellingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setCancellingOrder(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#e5d5c5] bg-[#fffdf9] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-semibold text-[#3e2723]">
              Xác nhận hủy đơn {cancellingOrder.code}?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#6b442a]">
              Đơn hàng sẽ được chuyển sang trạng thái Đã hủy và không tính vào doanh thu thực tế.
            </p>
            <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-[#52352b]">
              <input
                type="checkbox"
                checked={restoreStockOnCancel}
                onChange={(e) => setRestoreStockOnCancel(e.target.checked)}
                className="h-4 w-4 rounded accent-[#6b442a]"
              />
              <span>Hoàn lại nguyên liệu đã trừ vào kho</span>
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancellingOrder(null)}
                className="rounded-xl border border-[#d9c5b4] bg-white px-4 py-2 text-xs font-medium text-[#52352b]"
              >
                Quay lại
              </button>
              <button
                type="button"
                onClick={confirmCancel}
                className="rounded-xl bg-[#b42318] px-4 py-2 text-xs font-medium text-white hover:bg-[#912018]"
              >
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
