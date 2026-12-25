import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import type {
  Drink,
  DrinkCategory,
  InventoryItem,
  Topping,
} from '../types';
import { PHOTO_PRESETS } from '../data/seedData';
import { DrinkVisual } from './DrinkVisual';
import { formatVND } from '../utils/format';

interface MenuViewProps {
  drinks: Drink[];
  toppings: Topping[];
  inventory: InventoryItem[];
  onSaveDrink: (drink: Drink) => void;
  onDeleteDrink: (drinkId: string) => void;
  onToggleDrinkAvailability: (drinkId: string) => void;
  onSaveTopping: (topping: Topping) => void;
  onDeleteTopping: (toppingId: string) => void;
  onToggleToppingAvailability: (toppingId: string) => void;
}

const DRINK_CATEGORIES: DrinkCategory[] = [
  'Trà sữa',
  'Kem cheese',
  'Trà trái cây',
  'Matcha & Sữa tươi',
];

export const MenuView: React.FC<MenuViewProps> = ({
  drinks,
  toppings,
  inventory,
  onSaveDrink,
  onDeleteDrink,
  onToggleDrinkAvailability,
  onSaveTopping,
  onDeleteTopping,
  onToggleToppingAvailability,
}) => {
  const [subTab, setSubTab] = useState<'drinks' | 'toppings'>('drinks');
  const [catFilter, setCatFilter] = useState<'Tất cả' | DrinkCategory>('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');

  // Drink modal
  const [editingDrink, setEditingDrink] = useState<Drink | null>(null);
  const [isNewDrink, setIsNewDrink] = useState(false);

  // Topping modal
  const [editingTopping, setEditingTopping] = useState<Topping | null>(null);
  const [isNewTopping, setIsNewTopping] = useState(false);

  // Confirm delete
  const [confirmDeleteDrinkId, setConfirmDeleteDrinkId] = useState<string | null>(null);
  const [confirmDeleteToppingId, setConfirmDeleteToppingId] = useState<string | null>(null);

  const filteredDrinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return drinks.filter((d) => {
      const matchCat = catFilter === 'Tất cả' || d.category === catFilter;
      const matchQ = !q || d.name.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [drinks, catFilter, searchQuery]);

  const openNewDrink = () => {
    setIsNewDrink(true);
    setEditingDrink({
      id: `drk-${Date.now()}`,
      name: '',
      category: 'Trà sữa',
      priceM: 42000,
      priceL: 49000,
      description: '',
      image: PHOTO_PRESETS[0].url,
      theme: { topColor: '#fff8f6', midColor: '#f3cfd4', bottomColor: '#b97b84', hasFoam: true },
      available: true,
      recipe: [
        { inventoryId: 'inv-cup', amount: 1 },
        { inventoryId: 'inv-straw', amount: 1 },
      ],
    });
  };

  const openEditDrink = (drink: Drink) => {
    setIsNewDrink(false);
    setEditingDrink({ ...drink, recipe: drink.recipe.map((r) => ({ ...r })) });
  };

  const handleDrinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDrink || !editingDrink.name.trim()) return;
    onSaveDrink({
      ...editingDrink,
      name: editingDrink.name.trim(),
      description: editingDrink.description.trim(),
      recipe: editingDrink.recipe.filter((r) => r.inventoryId && r.amount > 0),
    });
    setEditingDrink(null);
  };

  const openNewTopping = () => {
    setIsNewTopping(true);
    setEditingTopping({
      id: `top-${Date.now()}`,
      name: '',
      price: 10000,
      available: true,
    });
  };

  const handleToppingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTopping || !editingTopping.name.trim()) return;
    onSaveTopping({
      ...editingTopping,
      name: editingTopping.name.trim(),
    });
    setEditingTopping(null);
  };

  const updateRecipeRow = (idx: number, field: 'inventoryId' | 'amount', value: string | number) => {
    if (!editingDrink) return;
    const next = [...editingDrink.recipe];
    next[idx] = { ...next[idx], [field]: value };
    setEditingDrink({ ...editingDrink, recipe: next });
  };

  const addRecipeRow = () => {
    if (!editingDrink || inventory.length === 0) return;
    setEditingDrink({
      ...editingDrink,
      recipe: [...editingDrink.recipe, { inventoryId: inventory[0].id, amount: 10 }],
    });
  };

  const removeRecipeRow = (idx: number) => {
    if (!editingDrink) return;
    setEditingDrink({
      ...editingDrink,
      recipe: editingDrink.recipe.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center gap-1 rounded-xl bg-[#efe4d8] p-1 w-fit">
          <button
            type="button"
            onClick={() => setSubTab('drinks')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              subTab === 'drinks'
                ? 'bg-[#fffdf9] text-[#3e2723] shadow-xs'
                : 'text-[#6b442a] hover:text-[#3e2723]'
            }`}
          >
            Đồ uống ({drinks.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('toppings')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              subTab === 'toppings'
                ? 'bg-[#fffdf9] text-[#3e2723] shadow-xs'
                : 'text-[#6b442a] hover:text-[#3e2723]'
            }`}
          >
            Topping ({toppings.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {subTab === 'drinks' && (
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9d7357]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm món trong menu..."
                className="w-full rounded-xl border border-[#e3d2c3] bg-[#fffdf9] py-2 pl-9 pr-3 text-sm text-[#3e2723] placeholder:text-[#a68c79] focus:border-[#a85460] focus:outline-none"
              />
            </div>
          )}

          <button
            type="button"
            onClick={subTab === 'drinks' ? openNewDrink : openNewTopping}
            className="flex items-center gap-1.5 rounded-xl bg-[#6b442a] px-4 py-2 text-xs font-medium text-[#fffdf9] hover:bg-[#52352b] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{subTab === 'drinks' ? 'Thêm món mới' : 'Thêm topping'}</span>
          </button>
        </div>
      </div>

      {subTab === 'drinks' ? (
        <>
          {/* Category segmented filter */}
          <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1">
            {(['Tất cả', ...DRINK_CATEGORIES] as const).map((cat) => (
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

          <div className="overflow-x-auto rounded-2xl border border-[#e8d8ca] bg-[#fffdf9]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e8d8ca] bg-[#f8f1e9] text-xs font-medium text-[#6b442a]">
                  <th className="py-3 pl-5 pr-3">Món nước</th>
                  <th className="px-3 py-3 whitespace-nowrap">Danh mục</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Size M</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Size L</th>
                  <th className="px-3 py-3 whitespace-nowrap">Công thức trừ kho</th>
                  <th className="px-3 py-3 whitespace-nowrap">Trạng thái</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0e5d9] text-sm">
                {filteredDrinks.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-sm text-[#855a3e]">
                      Không có món nào khớp với bộ lọc hiện tại.
                    </td>
                  </tr>
                ) : (
                  filteredDrinks.map((drink) => (
                    <tr key={drink.id} className="hover:bg-[#fcf8f3] transition-colors">
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <DrinkVisual
                            drink={drink}
                            aspectClass="w-14 h-11 shrink-0 rounded-lg"
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-[#3e2723] truncate max-w-[230px]">
                              {drink.name}
                            </div>
                            <div className="text-xs text-[#855a3e] truncate max-w-[230px]">
                              {drink.description || 'Chưa có mô tả'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs text-[#6b442a] whitespace-nowrap">
                        {drink.category}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs tabular-nums text-[#3e2723] whitespace-nowrap">
                        {formatVND(drink.priceM)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs tabular-nums text-[#3e2723] whitespace-nowrap">
                        {formatVND(drink.priceL)}
                      </td>
                      <td className="px-3 py-3 text-xs text-[#7b5845] whitespace-nowrap">
                        {drink.recipe.length} nguyên liệu
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            drink.available ? 'text-[#2e6f4e]' : 'text-[#a16207]'
                          }`}
                        >
                          {drink.available ? 'Đang bán' : 'Tạm ngưng'}
                        </span>
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleDrinkAvailability(drink.id)}
                            className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
                            title={drink.available ? 'Tạm ngưng bán' : 'Mở bán lại'}
                            aria-label="Đổi trạng thái bán"
                          >
                            {drink.available ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditDrink(drink)}
                            className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
                            title="Chỉnh sửa món"
                            aria-label="Chỉnh sửa món"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {confirmDeleteDrinkId === drink.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteDrink(drink.id);
                                setConfirmDeleteDrinkId(null);
                              }}
                              className="rounded-lg bg-[#b42318] px-2 py-1 text-[11px] font-medium text-white"
                            >
                              Xóa?
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteDrinkId(drink.id)}
                              className="rounded-lg p-1.5 text-[#a68c79] hover:bg-[#fcf3f3] hover:text-[#b42318]"
                              title="Xóa món"
                              aria-label="Xóa món"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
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
                <th className="py-3 pl-5 pr-3">Tên topping</th>
                <th className="px-3 py-3 text-right whitespace-nowrap">Giá thêm</th>
                <th className="px-3 py-3 whitespace-nowrap">Liên kết trừ kho</th>
                <th className="px-3 py-3 whitespace-nowrap">Trạng thái</th>
                <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e5d9] text-sm">
              {toppings.map((top) => {
                const linkedInv = inventory.find((i) => i.id === top.inventoryId);
                return (
                  <tr key={top.id} className="hover:bg-[#fcf8f3] transition-colors">
                    <td className="py-3.5 pl-5 pr-3 font-medium text-[#3e2723]">
                      {top.name}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-xs tabular-nums text-[#3e2723] whitespace-nowrap">
                      +{formatVND(top.price)}
                    </td>
                    <td className="px-3 py-3.5 text-xs text-[#7b5845] whitespace-nowrap">
                      {linkedInv
                        ? `${linkedInv.name} (${top.inventoryAmount || 0} ${linkedInv.unit}/phần)`
                        : 'Chưa liên kết'}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span
                        className={`text-xs font-medium ${
                          top.available ? 'text-[#2e6f4e]' : 'text-[#a16207]'
                        }`}
                      >
                        {top.available ? 'Còn bán' : 'Hết tạm'}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleToppingAvailability(top.id)}
                          className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
                          title="Đổi trạng thái"
                        >
                          {top.available ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewTopping(false);
                            setEditingTopping({ ...top });
                          }}
                          className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
                          title="Sửa topping"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {confirmDeleteToppingId === top.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTopping(top.id);
                              setConfirmDeleteToppingId(null);
                            }}
                            className="rounded-lg bg-[#b42318] px-2 py-1 text-[11px] font-medium text-white"
                          >
                            Xóa?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteToppingId(top.id)}
                            className="rounded-lg p-1.5 text-[#a68c79] hover:bg-[#fcf3f3] hover:text-[#b42318]"
                            title="Xóa topping"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Drink Add/Edit Modal */}
      {editingDrink && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setEditingDrink(null)}
        >
          <form
            onSubmit={handleDrinkSubmit}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#e5d5c5] bg-[#fffdf9] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#eee1d5] px-6 py-4 bg-[#fcf8f3]">
              <h3 className="font-display text-lg font-semibold text-[#3e2723]">
                {isNewDrink ? 'Thêm món mới' : 'Chỉnh sửa món'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingDrink(null)}
                className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                    Tên đồ uống *
                  </label>
                  <input
                    required
                    type="text"
                    value={editingDrink.name}
                    onChange={(e) =>
                      setEditingDrink({ ...editingDrink, name: e.target.value })
                    }
                    placeholder="Ví dụ: Trà sữa kem trứng nướng"
                    className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 text-sm text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                    Danh mục
                  </label>
                  <select
                    value={editingDrink.category}
                    onChange={(e) =>
                      setEditingDrink({
                        ...editingDrink,
                        category: e.target.value as DrinkCategory,
                      })
                    }
                    className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3 py-2 text-sm text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                  >
                    {DRINK_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                    Ảnh minh họa
                  </label>
                  <select
                    value={editingDrink.image || ''}
                    onChange={(e) =>
                      setEditingDrink({
                        ...editingDrink,
                        image: e.target.value || undefined,
                      })
                    }
                    className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3 py-2 text-sm text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                  >
                    <option value="">Minh họa vẽ pastel tự động</option>
                    {PHOTO_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        Ảnh: {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                    Giá Size M (VND)
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    step={1000}
                    value={editingDrink.priceM}
                    onChange={(e) =>
                      setEditingDrink({
                        ...editingDrink,
                        priceM: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 font-mono text-sm tabular-nums text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                    Giá Size L (VND)
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    step={1000}
                    value={editingDrink.priceL}
                    onChange={(e) =>
                      setEditingDrink({
                        ...editingDrink,
                        priceL: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 font-mono text-sm tabular-nums text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                    Mô tả ngắn
                  </label>
                  <textarea
                    rows={2}
                    value={editingDrink.description}
                    onChange={(e) =>
                      setEditingDrink({
                        ...editingDrink,
                        description: e.target.value,
                      })
                    }
                    placeholder="Hương vị nổi bật, cốt trà, lớp kem..."
                    className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 text-sm text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                  />
                </div>
              </div>

              {/* Recipe section */}
              <div className="border-t border-[#eee1d5] pt-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#52352b]">
                      Định lượng trừ kho tự động (cho 1 ly Size M)
                    </div>
                    <div className="text-[11px] text-[#855a3e]">
                      Size L tự động cộng thêm 25% lượng nguyên liệu pha chế.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addRecipeRow}
                    className="rounded-lg border border-[#d9c5b4] bg-[#fbf6f0] px-2.5 py-1 text-[11px] font-medium text-[#6b442a] hover:bg-[#f0cfd3]/40 whitespace-nowrap"
                  >
                    + Nguyên liệu
                  </button>
                </div>

                <div className="space-y-2">
                  {editingDrink.recipe.map((row, idx) => {
                    const invItem = inventory.find((i) => i.id === row.inventoryId);
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <select
                          value={row.inventoryId}
                          onChange={(e) =>
                            updateRecipeRow(idx, 'inventoryId', e.target.value)
                          }
                          className="flex-1 rounded-lg border border-[#dfd0c2] bg-white px-2.5 py-1.5 text-xs text-[#3e2723] focus:outline-none"
                        >
                          {inventory.map((i) => (
                            <option key={i.id} value={i.id}>
                              {i.name} ({i.unit})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={row.amount}
                          onChange={(e) =>
                            updateRecipeRow(idx, 'amount', Number(e.target.value) || 0)
                          }
                          className="w-20 rounded-lg border border-[#dfd0c2] bg-white px-2.5 py-1.5 text-right font-mono text-xs tabular-nums text-[#3e2723] focus:outline-none"
                        />
                        <span className="w-8 text-xs text-[#855a3e]">
                          {invItem?.unit || ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeRecipeRow(idx)}
                          className="rounded p-1 text-[#a68c79] hover:text-[#b42318]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#eee1d5] bg-[#fbf6f0] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingDrink(null)}
                className="rounded-xl border border-[#d9c5b4] bg-white px-4 py-2 text-xs font-medium text-[#52352b] hover:bg-[#f5ede3]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#6b442a] px-5 py-2 text-xs font-medium text-[#fffdf9] hover:bg-[#52352b]"
              >
                {isNewDrink ? 'Thêm vào menu' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Topping Modal */}
      {editingTopping && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setEditingTopping(null)}
        >
          <form
            onSubmit={handleToppingSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#e5d5c5] bg-[#fffdf9] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#eee1d5] px-6 py-4 bg-[#fcf8f3]">
              <h3 className="font-display text-lg font-semibold text-[#3e2723]">
                {isNewTopping ? 'Thêm topping mới' : 'Chỉnh sửa topping'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTopping(null)}
                className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#efe4d8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-6 py-5 text-sm">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Tên topping *
                </label>
                <input
                  required
                  type="text"
                  value={editingTopping.name}
                  onChange={(e) =>
                    setEditingTopping({ ...editingTopping, name: e.target.value })
                  }
                  placeholder="Ví dụ: Khúc bạch dâu tây"
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 text-sm text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                  Giá bán thêm (VND)
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  step={1000}
                  value={editingTopping.price}
                  onChange={(e) =>
                    setEditingTopping({
                      ...editingTopping,
                      price: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3.5 py-2 font-mono text-sm tabular-nums text-[#3e2723] focus:border-[#a85460] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                    Nguyên liệu kho liên kết
                  </label>
                  <select
                    value={editingTopping.inventoryId || ''}
                    onChange={(e) =>
                      setEditingTopping({
                        ...editingTopping,
                        inventoryId: e.target.value || undefined,
                      })
                    }
                    className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3 py-2 text-xs text-[#3e2723] focus:outline-none"
                  >
                    <option value="">Không trừ kho</option>
                    {inventory.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} ({i.unit})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#52352b]">
                    Định lượng
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    disabled={!editingTopping.inventoryId}
                    value={editingTopping.inventoryAmount || ''}
                    onChange={(e) =>
                      setEditingTopping({
                        ...editingTopping,
                        inventoryAmount: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl border border-[#dfd0c2] bg-white px-3 py-2 font-mono text-xs tabular-nums text-[#3e2723] disabled:opacity-45"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#eee1d5] bg-[#fbf6f0] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingTopping(null)}
                className="rounded-xl border border-[#d9c5b4] bg-white px-4 py-2 text-xs font-medium text-[#52352b]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#6b442a] px-5 py-2 text-xs font-medium text-[#fffdf9] hover:bg-[#52352b]"
              >
                Lưu topping
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
