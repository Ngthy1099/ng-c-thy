import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  ArrowDownToLine,
  ArrowUpFromLine,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import type {
  InventoryCategory,
  InventoryItem,
  StockLog,
} from '../types';
import { formatDateTime, formatNumber, formatVND } from '../utils/format';

interface InventoryViewProps {
  inventory: InventoryItem[];
  stockLogs: StockLog[];
  onSaveItem: (item: InventoryItem) => void;
  onDeleteItem: (itemId: string) => void;
  onAdjustStock: (payload: {
    inventoryId: string;
    type: 'in' | 'out';
    amount: number;
    reason: string;
  }) => void;
}

const INV_CATEGORIES: InventoryCategory[] = [
  'Trà & Bột',
  'Sữa & Kem',
  'Topping & Mứt',
  'Đường & Syrup',
  'Bao bì',
];

function getStockStatus(item: InventoryItem): 'out' | 'low' | 'ok' {
  if (item.quantity <= 0) return 'out';
  if (item.quantity <= item.minQuantity) return 'low';
  return 'ok';
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  stockLogs,
  onSaveItem,
  onDeleteItem,
  onAdjustStock,
}) => {
  const [subTab, setSubTab] = useState<'items' | 'logs'>('items');
  const [statusFilter, setStatusFilter] = useState<'all' | 'low' | 'ok'>('all');
  const [catFilter, setCatFilter] = useState<'Tất cả' | InventoryCategory>('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');

  // Adjust modal
  const [adjustingItem, setAdjustingItem] = useState<InventoryItem | null>(null);
  const [adjustType, setAdjustType] = useState<'in' | 'out'>('in');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  // Add/Edit item modal
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const lowOrOut = inventory.filter((i) => getStockStatus(i) !== 'ok').length;
    const totalValue = inventory.reduce(
      (sum, i) => sum + Math.max(0, i.quantity) * i.unitCost,
      0
    );
    return { total: inventory.length, lowOrOut, totalValue };
  }, [inventory]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory.filter((item) => {
      const st = getStockStatus(item);
      const matchSt =
        statusFilter === 'all' ||
        (statusFilter === 'low' ? st !== 'ok' : st === 'ok');
      const matchCat = catFilter === 'Tất cả' || item.category === catFilter;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.supplier.toLowerCase().includes(q);
      return matchSt && matchCat && matchQ;
    });
  }, [inventory, statusFilter, catFilter, searchQuery]);

  const openAdjust = (item: InventoryItem, type: 'in' | 'out') => {
    setAdjustingItem(item);
    setAdjustType(type);
    setAdjustAmount('');
    setAdjustReason(
      type === 'in' ? 'Nhập hàng bổ sung' : 'Xuất dùng ngoài đơn / hủy hỏng'
    );
  };

  const submitAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem) return;
    const amt = Number(adjustAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    onAdjustStock({
      inventoryId: adjustingItem.id,
      type: adjustType,
      amount: amt,
      reason: adjustReason.trim() || (adjustType === 'in' ? 'Nhập kho' : 'Xuất kho'),
    });
    setAdjustingItem(null);
  };

  const openNewItem = () => {
    setIsNewItem(true);
    setEditingItem({
      id: `inv-${Date.now()}`,
      sku: `NL-${String(inventory.length + 1).padStart(3, '0')}`,
      name: '',
      category: 'Trà & Bột',
      unit: 'g',
      quantity: 0,
      minQuantity: 300,
      unitCost: 100,
      supplier: '',
      updatedAt: new Date().toISOString(),
    });
  };

  const submitItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) return;
    onSaveItem({
      ...editingItem,
      name: editingItem.name.trim(),
      sku: editingItem.sku.trim() || `NL-${Date.now().toString().slice(-3)}`,
      supplier: editingItem.supplier.trim(),
      updatedAt: new Date().toISOString(),
    });
    setEditingItem(null);
  };

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Top KPI summary row */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] px-5 py-4">
          <div className="text-xs text-[#855a3e]">Tổng mã nguyên liệu</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#3e2723]">
            {summary.total}
          </div>
          <div className="mt-0.5 text-xs text-[#7b5845]">Bao gồm bao bì và topping</div>
        </div>
        <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] px-5 py-4">
          <div className="text-xs text-[#855a3e]">Cần nhập bổ sung</div>
          <div
            className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
              summary.lowOrOut > 0 ? 'text-[#a16207]' : 'text-[#2e6f4e]'
            }`}
          >
            {summary.lowOrOut}
          </div>
          <div className="mt-0.5 text-xs text-[#7b5845]">
            {summary.lowOrOut > 0
              ? 'Dưới định mức tồn tối thiểu'
              : 'Tất cả nguyên liệu đang đủ dùng'}
          </div>
        </div>
        <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] px-5 py-4">
          <div className="text-xs text-[#855a3e]">Giá trị tồn kho ước tính</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#3e2723]">
            {formatVND(summary.totalValue)}
          </div>
          <div className="mt-0.5 text-xs text-[#7b5845]">Tính theo giá nhập gần nhất</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <div className="flex items-center gap-1 rounded-xl bg-[#efe4d8] p-1 w-fit">
          <button
            type="button"
            onClick={() => setSubTab('items')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              subTab === 'items'
                ? 'bg-[#fffdf9] text-[#3e2723] shadow-xs'
                : 'text-[#6b442a] hover:text-[#3e2723]'
            }`}
          >
            Tồn kho ({inventory.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('logs')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              subTab === 'logs'
                ? 'bg-[#fffdf9] text-[#3e2723] shadow-xs'
                : 'text-[#6b442a] hover:text-[#3e2723]'
            }`}
          >
            Lịch sử xuất nhập ({stockLogs.length})
          </button>
        </div>

        {subTab === 'items' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-52">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9d7357]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nguyên liệu, SKU..."
                className="w-full rounded-xl border border-[#e3d2c3] bg-[#fffdf9] py-2 pl-9 pr-3 text-xs text-[#3e2723] placeholder:text-[#a68c79] focus:border-[#a85460] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={openNewItem}
              className="flex items-center gap-1.5 rounded-xl bg-[#6b442a] px-4 py-2 text-xs font-medium text-[#fffdf9] hover:bg-[#52352b] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm nguyên liệu</span>
            </button>
          </div>
        )}
      </div>

      {subTab === 'items' ? (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(['Tất cả', ...INV_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    catFilter === cat
                      ? 'bg-[#f0cfd3] text-[#3e2723]'
                      : 'text-[#6b442a] hover:bg-[#efe4d8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[#efe4d8] p-0.5 text-xs">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'low', label: `Sắp hết (${summary.lowOrOut})` },
                  { id: 'ok', label: 'Đủ dùng' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    statusFilter === f.id
                      ? 'bg-white text-[#3e2723] shadow-xs'
                      : 'text-[#6b442a]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#e8d8ca] bg-[#fffdf9]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e8d8ca] bg-[#f8f1e9] text-xs font-medium text-[#6b442a]">
                  <th className="py-3 pl-5 pr-3 whitespace-nowrap">Mã</th>
                  <th className="px-3 py-3">Nguyên liệu</th>
                  <th className="px-3 py-3 whitespace-nowrap">Nhóm</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Tồn kho</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Tối thiểu</th>
                  <th className="px-3 py-3 whitespace-nowrap">Tình trạng</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Đơn giá</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0e5d9] text-xs">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-sm text-[#855a3e]">
                      Không có nguyên liệu nào phù hợp bộ lọc.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const status = getStockStatus(item);
                    const pct = Math.min(
                      100,
                      Math.round((item.quantity / Math.max(1, item.minQuantity * 2)) * 100)
                    );
                    return (
                      <tr key={item.id} className="hover:bg-[#fcf8f3] transition-colors">
                        <td className="py-3.5 pl-5 pr-3 font-mono text-[#7b5845] whitespace-nowrap">
                          {item.sku}
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="font-medium text-[#3e2723]">{item.name}</div>
                          <div className="text-[11px] text-[#855a3e]">
                            {item.supplier || 'Chưa rõ NCC'}
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-[#6b442a] whitespace-nowrap">
                          {item.category}
                        </td>
                        <td className="px-3 py-3.5 text-right whitespace-nowrap">
                          <div className="font-mono font-semibold tabular-nums text-[#3e2723]">
                            {formatNumber(item.quantity)} {item.unit}
                          </div>
                          <div className="mt-1 ml-auto h-1.5 w-20 overflow-hidden rounded-full bg-[#efe4d8]">
                            <div
                              className={`h-full rounded-full ${
                                status === 'out'
                                  ? 'bg-[#b42318]'
                                  : status === 'low'
                                  ? 'bg-[#c98a18]'
                                  : 'bg-[#4f8a68]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono tabular-nums text-[#7b5845] whitespace-nowrap">
                          {formatNumber(item.minQuantity)} {item.unit}
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          <span
                            className={`font-medium ${
                              status === 'out'
                                ? 'text-[#b42318]'
                                : status === 'low'
                                ? 'text-[#a16207]'
                                : 'text-[#2e6f4e]'
                            }`}
                          >
                            {status === 'out'
                              ? 'Hết hàng'
                              : status === 'low'
                              ? 'Sắp hết'
                              : 'Đủ dùng'}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono tabular-nums text-[#6b442a] whitespace-nowrap">
                          {formatVND(item.unitCost)}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openAdjust(item, 'in')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#e8f3ec] px-2.5 py-1.5 text-[11px] font-medium text-[#2e6f4e] hover:bg-[#d5ebd9] transition-colors"
                              title="Nhập thêm kho"
                            >
                              <ArrowDownToLine className="h-3 w-3" />
                              <span>Nhập</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openAdjust(item, 'out')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#f7e4e6] px-2.5 py-1.5 text-[11px] font-medium text-[#7c3742] hover:bg-[#f0cfd3] transition-colors"
                              title="Xuất kho / điều chỉnh"
                            >
                              <ArrowUpFromLine className="h-3 w-3" />
                              <span>Xuất</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsNewItem(false);
                                setEditingItem({ ...item });
                              }}
                              className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
                              aria-label="Sửa nguyên liệu"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            {confirmDeleteId === item.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteItem(item.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-lg bg-[#b42318] px-2 py-1 text-[11px] font-medium text-white"
                              >
                                Xóa?
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="rounded-lg p-1.5 text-[#a68c79] hover:bg-[#fcf3f3] hover:text-[#b42318]"
                                aria-label="Xóa nguyên liệu"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e8d8ca] bg-[#fffdf9]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e8d8ca] bg-[#f8f1e9] text-xs font-medium text-[#6b442a]">
                <th className="py-3 pl-5 pr-3 whitespace-nowrap">Thời gian</th>
                <th className="px-3 py-3">Nguyên liệu</th>
                <th className="px-3 py-3 whitespace-nowrap">Loại biến động</th>
                <th className="px-3 py-3 text-right whitespace-nowrap">Số lượng</th>
                <th className="px-3 py-3 text-right whitespace-nowrap">Tồn sau</th>
                <th className="py-3 pl-3 pr-5">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e5d9] text-xs">
              {stockLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-[#855a3e]">
                    Chưa có lịch sử xuất nhập kho.
                  </td>
                </tr>
              ) : (
                stockLogs.slice(0, 80).map((log) => {
                  const isIncrease = log.type === 'in' || log.type === 'return';
                  const typeLabel =
                    log.type === 'in'
                      ? 'Nhập kho'
                      : log.type === 'return'
                      ? 'Hoàn đơn'
                      : log.type === 'sale'
                      ? 'Bán hàng'
                      : 'Xuất / Hủy';
                  return (
                    <tr key={log.id} className="hover:bg-[#fcf8f3]">
                      <td className="py-3 pl-5 pr-3 tabular-nums text-[#7b5845] whitespace-nowrap">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="px-3 py-3 font-medium text-[#3e2723]">
                        {log.itemName}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            isIncrease ? 'text-[#2e6f4e]' : 'text-[#a85460]'
                          }`}
                        >
                          {typeLabel}
                        </span>
                      </td>
                      <td
                        className={`px-3 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                          isIncrease ? 'text-[#2e6f4e]' : 'text-[#b42318]'
                        }`}
                      >
                        {isIncrease ? '+' : '-'}
                        {formatNumber(log.amount)} {log.unit}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-[#3e2723] whitespace-nowrap">
                        {formatNumber(log.balanceAfter)} {log.unit}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-[#6b442a]">{log.reason}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {adjustingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setAdjustingItem(null)}
        >
          <form
            onSubmit={submitAdjust}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#e5d5c5] bg-[#fffdf9] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#eee1d5] px-6 py-4 bg-[#fcf8f3]">
              <h3 className="font-display text-lg font-semibold text-[#3e2723]">
                {adjustType === 'in' ? 'Nhập kho' : 'Xuất kho / Điều chỉnh'}
              </h3>
              <button
                type="button"
                onClick={() => setAdjustingItem(null)}
                className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 px-6 py-5 text-sm">
              <div className="rounded-xl bg-[#fbf6f0] p-3.5 border border-[#eee1d5]">
                <div className="font-medium text-[#3e2723]">{adjustingItem.name}</div>
                <div className="mt-0.5 text-xs text-[#855a3e] tabular-nums">
                  Tồn hiện tại: {formatNumber(adjustingItem.quantity)} {adjustingItem.unit}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Số lượng {adjustType === 'in' ? 'nhập thêm' : 'xuất ra'} ({adjustingItem.unit})
                </label>
                <input
                  required
                  autoFocus
                  type="number"
                  min={0.1}
                  step="any"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder="Ví dụ: 500"
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Lý do / ghi chú
                </label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2.5 text-xs text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2.5 border-t border-[#eee1d5] bg-[#fbf6f0] px-6 py-4">
              <button
                type="button"
                onClick={() => setAdjustingItem(null)}
                className="rounded-xl border border-[#d9c5b4] bg-white px-4 py-2 text-xs font-medium text-[#52352b]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className={`rounded-xl px-5 py-2 text-xs font-medium text-white ${
                  adjustType === 'in'
                    ? 'bg-[#2e6f4e] hover:bg-[#24593e]'
                    : 'bg-[#a85460] hover:bg-[#8d424d]'
                }`}
              >
                Xác nhận {adjustType === 'in' ? 'nhập kho' : 'xuất kho'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add/Edit Inventory Item Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setEditingItem(null)}
        >
          <form
            onSubmit={submitItem}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#e5d5c5] bg-[#fffdf9] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#eee1d5] px-6 py-4 bg-[#fcf8f3]">
              <h3 className="font-display text-lg font-semibold text-[#3e2723]">
                {isNewItem ? 'Thêm nguyên liệu mới' : 'Chỉnh sửa nguyên liệu'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 px-6 py-5 sm:grid-cols-2 text-sm">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Tên nguyên liệu *
                </label>
                <input
                  required
                  type="text"
                  value={editingItem.name}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 text-sm text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Mã SKU
                </label>
                <input
                  type="text"
                  value={editingItem.sku}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, sku: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 font-mono text-xs text-[#3e2723]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Nhóm nguyên liệu
                </label>
                <select
                  value={editingItem.category}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      category: e.target.value as InventoryCategory,
                    })
                  }
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3 py-2 text-xs text-[#3e2723]"
                >
                  {INV_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Số lượng tồn
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={editingItem.quantity}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      quantity: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 font-mono text-xs tabular-nums text-[#3e2723]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Đơn vị tính
                </label>
                <input
                  type="text"
                  value={editingItem.unit}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, unit: e.target.value })
                  }
                  placeholder="g, ml, ly, cái..."
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 text-xs text-[#3e2723]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Ngưỡng cảnh báo tối thiểu
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={editingItem.minQuantity}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      minQuantity: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 font-mono text-xs tabular-nums text-[#3e2723]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Đơn giá nhập (VND)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={editingItem.unitCost}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      unitCost: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 font-mono text-xs tabular-nums text-[#3e2723]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Nhà cung cấp
                </label>
                <input
                  type="text"
                  value={editingItem.supplier}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, supplier: e.target.value })
                  }
                  placeholder="Tên nhà cung cấp..."
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 text-xs text-[#3e2723]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2.5 border-t border-[#eee1d5] bg-[#fbf6f0] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl border border-[#d9c5b4] bg-white px-4 py-2 text-xs font-medium text-[#52352b]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#6b442a] px-5 py-2 text-xs font-medium text-[#fffdf9] hover:bg-[#52352b]"
              >
                {isNewItem ? 'Thêm vào kho' : 'Lưu cập nhật'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
