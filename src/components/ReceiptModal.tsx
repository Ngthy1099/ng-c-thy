import React from 'react';
import { Printer, X, Check } from 'lucide-react';
import type { Order } from '../types';
import { formatDateTime, formatVND } from '../utils/format';

interface ReceiptModalProps {
  order: Order | null;
  onClose: () => void;
  title?: string;
}

const ORDER_TYPE_LABEL: Record<Order['orderType'], string> = {
  dine_in: 'Tại quán',
  takeaway: 'Mang đi',
  delivery: 'Giao hàng',
};

const PAYMENT_LABEL: Record<Order['paymentMethod'], string> = {
  cash: 'Tiền mặt',
  transfer: 'Chuyển khoản QR',
};

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  onClose,
  title = 'Hóa đơn bán hàng',
}) => {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-[#e5d5c5] bg-[#fffdf9] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="no-print flex items-center justify-between border-b border-[#eee1d5] px-5 py-3.5 bg-[#fcf3f3]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#3e2723]">
            <Check className="h-4 w-4 text-[#2e6f4e]" />
            <span>{title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#f0cfd3]/50"
            aria-label="Đóng hóa đơn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Printable receipt content */}
        <div className="print-receipt px-6 py-6 text-[#3e2723]">
          <div className="text-center pb-4 border-b border-dashed border-[#d9c5b4]">
            <div className="font-display text-2xl font-semibold tracking-tight text-[#3e2723]">
              milk tea
            </div>
            <div className="mt-1 text-xs text-[#7b5845]">
              Trà sữa thủ công · 28 Hoa Sứ, Phú Nhuận
            </div>
            <div className="mt-0.5 text-xs text-[#7b5845] tabular-nums">
              Mã đơn: <strong className="font-mono text-[#3e2723]">{order.code}</strong>
              {' · '}
              {formatDateTime(order.createdAt)}
            </div>
          </div>

          <div className="py-3 text-xs space-y-1 border-b border-dashed border-[#d9c5b4] text-[#52352b]">
            <div className="flex justify-between">
              <span>Khách hàng</span>
              <span className="font-medium text-[#3e2723]">{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span>Hình thức</span>
              <span>
                {ORDER_TYPE_LABEL[order.orderType]}
                {order.tableOrPhone ? ` · ${order.tableOrPhone}` : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Thanh toán</span>
              <span>{PAYMENT_LABEL[order.paymentMethod]}</span>
            </div>
          </div>

          <div className="py-4 space-y-3 border-b border-dashed border-[#d9c5b4]">
            {order.items.map((item) => (
              <div key={item.cartId} className="text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="font-medium text-[#3e2723]">
                    <span className="font-mono mr-1.5">{item.quantity}×</span>
                    {item.drinkName} ({item.size})
                  </div>
                  <div className="font-mono tabular-nums text-[#3e2723] shrink-0">
                    {formatVND(item.unitPrice * item.quantity)}
                  </div>
                </div>
                <div className="mt-0.5 pl-5 text-[11px] text-[#855a3e]">
                  Đường {item.sugar} · Đá {item.ice}
                  {item.toppings.length > 0 && (
                    <> · +{item.toppings.map((t) => t.name).join(', ')}</>
                  )}
                </div>
                {item.note && (
                  <div className="mt-0.5 pl-5 text-[11px] italic text-[#a85460]">
                    Ghi chú: {item.note}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 space-y-1.5 text-xs">
            <div className="flex justify-between text-[#6b442a]">
              <span>Tạm tính</span>
              <span className="font-mono tabular-nums">{formatVND(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#a85460]">
                <span>Giảm giá ({order.discountPercent}%)</span>
                <span className="font-mono tabular-nums">
                  -{formatVND(order.discountAmount)}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-[#eee1d5] text-base font-semibold text-[#3e2723]">
              <span>Tổng thanh toán</span>
              <span className="font-mono tabular-nums">{formatVND(order.total)}</span>
            </div>
          </div>

          {order.note && (
            <div className="mt-3 rounded-lg bg-[#fbf6f0] px-3 py-2 text-xs text-[#6b442a]">
              Ghi chú đơn: {order.note}
            </div>
          )}

          <div className="mt-5 text-center text-[11px] text-[#855a3e]">
            Cảm ơn quý khách đã ghé thăm milk tea!
          </div>
        </div>

        {/* Actions */}
        <div className="no-print flex items-center justify-end gap-2.5 border-t border-[#eee1d5] bg-[#fbf6f0] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#d9c5b4] bg-white px-4 py-2 text-xs font-medium text-[#52352b] hover:bg-[#f5ede3] transition-colors whitespace-nowrap"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg bg-[#6b442a] px-4 py-2 text-xs font-medium text-[#fffdf9] hover:bg-[#52352b] transition-colors whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>In hóa đơn</span>
          </button>
        </div>
      </div>
    </div>
  );
};
