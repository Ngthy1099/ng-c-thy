import React from 'react';
import {
  ShoppingBag,
  ClipboardList,
  BookOpen,
  Package,
  BarChart3,
  X,
  RotateCcw,
} from 'lucide-react';
import type { ViewTab } from '../types';

interface SidebarProps {
  activeTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  pendingOrdersCount: number;
  lowStockCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onResetDemo: () => void;
}

const NAV_ITEMS: {
  id: ViewTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'pos', label: 'Gọi món', icon: ShoppingBag },
  { id: 'orders', label: 'Đơn hàng', icon: ClipboardList },
  { id: 'menu', label: 'Quản lý menu', icon: BookOpen },
  { id: 'inventory', label: 'Quản lý kho', icon: Package },
  { id: 'revenue', label: 'Doanh thu', icon: BarChart3 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  pendingOrdersCount,
  lowStockCount,
  mobileOpen,
  onCloseMobile,
  onResetDemo,
}) => {
  const content = (
    <div className="flex h-full flex-col bg-[#f5ede3] border-r border-[#e5d5c5]">
      {/* Brand mark */}
      <div className="flex items-center justify-between px-6 py-6 border-b border-[#e5d5c5]">
        <div className="flex items-center gap-3">
          <svg
            viewBox="0 0 36 36"
            className="h-9 w-9 shrink-0"
            aria-hidden="true"
          >
            <rect width="36" height="36" rx="10" fill="#6b442a" />
            <path
              d="M11 12 L25 12 L23 26 C22.8 27.2 21.8 28 20.6 28 L15.4 28 C14.2 28 13.2 27.2 13 26 Z"
              fill="#f7e4e6"
            />
            <path
              d="M11.6 15.5 Q18 18 24.4 15.5 L23 26 C22.8 27.2 21.8 28 20.6 28 L15.4 28 C14.2 28 13.2 27.2 13 26 Z"
              fill="#d9a1a8"
            />
            <path d="M19.5 12 L22 7 L24 7.8 L21.5 12 Z" fill="#f5ede3" />
            <circle cx="16" cy="24.5" r="1.4" fill="#3e2723" />
            <circle cx="19.5" cy="25" r="1.4" fill="#3e2723" />
          </svg>
          <div>
            <div className="font-display text-xl font-semibold leading-none tracking-tight text-[#3e2723]">
              milk tea
            </div>
            <div className="mt-1 text-[11px] text-[#855a3e]">
              Quản lý tiệm trà
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-[#6b442a] hover:bg-[#eadccf] lg:hidden"
          aria-label="Đóng menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary navigation */}
      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Điều hướng chính">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const counter =
            item.id === 'orders' && pendingOrdersCount > 0
              ? pendingOrdersCount
              : item.id === 'inventory' && lowStockCount > 0
              ? lowStockCount
              : null;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-[#6b442a] text-[#fffdf9]'
                  : 'text-[#52352b] hover:bg-[#eadccf]/80 hover:text-[#3e2723]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-[#f7e4e6]' : 'text-[#855a3e]'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {counter !== null && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive
                      ? 'text-[#f7e4e6]'
                      : item.id === 'inventory'
                      ? 'text-[#a16207]'
                      : 'text-[#a85460]'
                  }`}
                >
                  {counter}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom footer info */}
      <div className="border-t border-[#e5d5c5] px-5 py-4 space-y-3">
        <div className="text-xs leading-relaxed text-[#7b5845]">
          <div className="font-medium text-[#52352b]">Lưu trữ trên thiết bị</div>
          <div>Dữ liệu tự động cập nhật khi gọi món và nhập kho.</div>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#d9c5b4] bg-[#fbf6f0] px-3 py-2 text-xs font-medium text-[#6b442a] transition-colors hover:bg-[#f0cfd3]/40 hover:border-[#d3a7ad] whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span>Khôi phục dữ liệu mẫu</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[244px]">
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#3e2723]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw]">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
