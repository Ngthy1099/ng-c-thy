import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { DailyRevenuePoint, Order } from '../types';
import {
  downloadCSV,
  formatFullDate,
  formatShortDate,
  formatVND,
  getLocalDateKey,
} from '../utils/format';

interface RevenueViewProps {
  orders: Order[];
}

export const RevenueView: React.FC<RevenueViewProps> = ({ orders }) => {
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(14);
  const [hoveredPoint, setHoveredPoint] = useState<DailyRevenuePoint | null>(null);

  const todayKey = getLocalDateKey();

  const dailyPoints = useMemo<DailyRevenuePoint[]>(() => {
    const map = new Map<string, DailyRevenuePoint>();
    const now = new Date();

    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = getLocalDateKey(d);
      map.set(key, {
        dateKey: key,
        label: formatShortDate(key),
        fullLabel: formatFullDate(key),
        totalOrders: 0,
        completedOrders: 0,
        cancelledOrders: 0,
        cupsSold: 0,
        cashRevenue: 0,
        transferRevenue: 0,
        revenue: 0,
      });
    }

    for (const order of orders) {
      const point = map.get(order.dateKey);
      if (!point) continue;
      point.totalOrders += 1;
      if (order.status === 'cancelled') {
        point.cancelledOrders += 1;
        continue;
      }
      if (order.status === 'completed' || order.status === 'preparing' || order.status === 'pending') {
        point.completedOrders += order.status === 'completed' ? 1 : 0;
        point.cupsSold += order.items.reduce((s, i) => s + i.quantity, 0);
        point.revenue += order.total;
        if (order.paymentMethod === 'cash') point.cashRevenue += order.total;
        else point.transferRevenue += order.total;
      }
    }

    return Array.from(map.values());
  }, [orders, rangeDays]);

  const kpis = useMemo(() => {
    const totalRevenue = dailyPoints.reduce((s, p) => s + p.revenue, 0);
    const totalCups = dailyPoints.reduce((s, p) => s + p.cupsSold, 0);
    const cashTotal = dailyPoints.reduce((s, p) => s + p.cashRevenue, 0);
    const transferTotal = dailyPoints.reduce((s, p) => s + p.transferRevenue, 0);
    const activeOrders = dailyPoints.reduce(
      (s, p) => s + (p.totalOrders - p.cancelledOrders),
      0
    );
    const avgOrder = activeOrders > 0 ? Math.round(totalRevenue / activeOrders) : 0;

    const todayPoint = dailyPoints.find((p) => p.dateKey === todayKey);
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayKey = getLocalDateKey(yesterdayDate);
    const yesterdayRevenue = orders
      .filter((o) => o.dateKey === yesterdayKey && o.status !== 'cancelled')
      .reduce((s, o) => s + o.total, 0);
    const todayRevenue = todayPoint?.revenue ?? 0;
    const todayDelta =
      yesterdayRevenue > 0
        ? Math.round(((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100)
        : null;

    return {
      totalRevenue,
      totalCups,
      activeOrders,
      avgOrder,
      cashTotal,
      transferTotal,
      todayRevenue,
      todayOrders: todayPoint ? todayPoint.totalOrders - todayPoint.cancelledOrders : 0,
      todayDelta,
    };
  }, [dailyPoints, orders, todayKey]);

  const topDrinks = useMemo(() => {
    const validDateKeys = new Set(dailyPoints.map((p) => p.dateKey));
    const map = new Map<string, { name: string; cups: number; revenue: number }>();

    for (const order of orders) {
      if (order.status === 'cancelled' || !validDateKeys.has(order.dateKey)) continue;
      for (const item of order.items) {
        const current = map.get(item.drinkId) || {
          name: item.drinkName,
          cups: 0,
          revenue: 0,
        };
        current.cups += item.quantity;
        current.revenue += item.unitPrice * item.quantity;
        map.set(item.drinkId, current);
      }
    }

    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [orders, dailyPoints]);

  const maxRevenue = useMemo(() => {
    const peak = Math.max(...dailyPoints.map((p) => p.revenue), 100000);
    return Math.ceil(peak / 100000) * 100000;
  }, [dailyPoints]);

  const maxTopRevenue = useMemo(
    () => Math.max(...topDrinks.map((d) => d.revenue), 1),
    [topDrinks]
  );

  const handleExportCSV = () => {
    const header = [
      'Ngày',
      'Tổng đơn',
      'Hoàn thành',
      'Đã hủy',
      'Số ly bán',
      'Tiền mặt (VND)',
      'Chuyển khoản (VND)',
      'Tổng doanh thu (VND)',
    ];
    const rows = [...dailyPoints]
      .reverse()
      .map((p) => [
        p.fullLabel,
        p.totalOrders,
        p.completedOrders,
        p.cancelledOrders,
        p.cupsSold,
        p.cashRevenue,
        p.transferRevenue,
        p.revenue,
      ]);
    downloadCSV(`doanh-thu-milk-tea-${rangeDays}-ngay.csv`, [header, ...rows]);
  };

  const transferPct =
    kpis.totalRevenue > 0
      ? Math.round((kpis.transferTotal / kpis.totalRevenue) * 100)
      : 0;
  const cashPct = kpis.totalRevenue > 0 ? 100 - transferPct : 0;

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-xl bg-[#efe4d8] p-1 w-fit">
          {([7, 14, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setRangeDays(days)}
              className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                rangeDays === days
                  ? 'bg-[#fffdf9] text-[#3e2723] shadow-xs'
                  : 'text-[#6b442a] hover:text-[#3e2723]'
              }`}
            >
              {days} ngày qua
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#d9c5b4] bg-[#fffdf9] px-4 py-2 text-xs font-medium text-[#52352b] hover:bg-[#f5ede3] transition-colors whitespace-nowrap"
        >
          <Download className="h-4 w-4" />
          <span>Xuất báo cáo CSV</span>
        </button>
      </div>

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] px-5 py-4">
          <div className="text-xs text-[#855a3e]">Doanh thu hôm nay</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#3e2723]">
            {formatVND(kpis.todayRevenue)}
          </div>
          <div className="mt-1 text-xs text-[#7b5845] tabular-nums">
            {kpis.todayOrders} đơn hợp lệ
            {kpis.todayDelta !== null && (
              <span
                className={`ml-1.5 font-medium ${
                  kpis.todayDelta >= 0 ? 'text-[#2e6f4e]' : 'text-[#b42318]'
                }`}
              >
                ({kpis.todayDelta >= 0 ? '+' : ''}
                {kpis.todayDelta}% so với hôm qua)
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] px-5 py-4">
          <div className="text-xs text-[#855a3e]">Tổng doanh thu ({rangeDays} ngày)</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#3e2723]">
            {formatVND(kpis.totalRevenue)}
          </div>
          <div className="mt-1 text-xs text-[#7b5845] tabular-nums">
            TB {formatVND(Math.round(kpis.totalRevenue / rangeDays))}/ngày
          </div>
        </div>

        <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] px-5 py-4">
          <div className="text-xs text-[#855a3e]">Giá trị đơn trung bình</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#3e2723]">
            {formatVND(kpis.avgOrder)}
          </div>
          <div className="mt-1 text-xs text-[#7b5845] tabular-nums">
            Trên {kpis.activeOrders} đơn không hủy
          </div>
        </div>

        <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] px-5 py-4">
          <div className="text-xs text-[#855a3e]">Tổng số ly đã bán</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#3e2723]">
            {kpis.totalCups.toLocaleString('vi-VN')} ly
          </div>
          <div className="mt-1 text-xs text-[#7b5845] tabular-nums">
            TB {(kpis.totalCups / rangeDays).toFixed(1)} ly/ngày
          </div>
        </div>
      </div>

      {/* Interactive Daily Revenue Bar Chart */}
      <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#3e2723]">
              Biểu đồ doanh thu theo ngày
            </h2>
            <p className="mt-0.5 text-xs text-[#855a3e]">
              Rê chuột vào từng cột để xem chi tiết số đơn và doanh thu của ngày đó.
            </p>
          </div>
          {hoveredPoint ? (
            <div className="text-xs text-[#52352b] tabular-nums">
              <span className="font-semibold text-[#3e2723]">
                {hoveredPoint.fullLabel}
              </span>
              {' · '}
              <span className="font-mono font-semibold text-[#a85460]">
                {formatVND(hoveredPoint.revenue)}
              </span>
              {' · '}
              <span>
                {hoveredPoint.totalOrders - hoveredPoint.cancelledOrders} đơn ({hoveredPoint.cupsSold} ly)
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-4 text-xs text-[#7b5845]">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#d9a1a8]" />
                Ngày thường
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#6b442a]" />
                Hôm nay
              </span>
            </div>
          )}
        </div>

        {/* Responsive bar chart */}
        <div className="relative pt-4">
          {/* Y-axis gridlines */}
          <div className="pointer-events-none absolute inset-x-0 top-4 bottom-8 flex flex-col justify-between">
            {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
              <div key={ratio} className="flex items-center gap-3">
                <span className="w-16 text-right font-mono text-[10px] tabular-nums text-[#9d7357]">
                  {ratio === 0 ? '0đ' : `${Math.round((maxRevenue * ratio) / 1000)}k`}
                </span>
                <div className="h-px flex-1 bg-[#f0e5d9]" />
              </div>
            ))}
          </div>

          {/* Bars */}
          <div className="relative ml-[76px] flex h-56 items-end gap-1.5 sm:gap-2.5">
            {dailyPoints.map((point) => {
              const heightPct =
                maxRevenue > 0 ? Math.max(2, (point.revenue / maxRevenue) * 100) : 2;
              const isToday = point.dateKey === todayKey;
              const isHovered = hoveredPoint?.dateKey === point.dateKey;
              const showLabel =
                rangeDays <= 14 || dailyPoints.indexOf(point) % 3 === 0 || isToday;

              return (
                <div
                  key={point.dateKey}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end"
                  onMouseEnter={() => setHoveredPoint(point)}
                  onMouseLeave={() => setHoveredPoint(null)}
                >
                  <div
                    className={`w-full max-w-[38px] rounded-t-md transition-all duration-150 ${
                      isToday
                        ? 'bg-[#6b442a]'
                        : isHovered
                        ? 'bg-[#a85460]'
                        : 'bg-[#e3aeb5] hover:bg-[#c77680]'
                    }`}
                    style={{
                      height: `${point.revenue === 0 ? 1 : heightPct}%`,
                      opacity: point.revenue === 0 ? 0.35 : 1,
                    }}
                  />
                  <span
                    className={`mt-2 text-[10px] tabular-nums whitespace-nowrap ${
                      isToday
                        ? 'font-semibold text-[#3e2723]'
                        : 'text-[#855a3e]'
                    }`}
                  >
                    {showLabel ? point.label : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Breakdown row: Payment Methods + Top Drinks */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Payment Method Breakdown */}
        <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] p-5 sm:p-6 lg:col-span-5">
          <h3 className="font-display text-lg font-semibold text-[#3e2723]">
            Tỷ trọng thanh toán
          </h3>
          <p className="mt-0.5 text-xs text-[#855a3e]">
            Phân bổ doanh thu trong {rangeDays} ngày qua
          </p>

          <div className="mt-5 h-3.5 w-full overflow-hidden rounded-full bg-[#efe4d8] flex">
            <div
              className="h-full bg-[#a85460] transition-all duration-300"
              style={{ width: `${transferPct}%` }}
            />
            <div
              className="h-full bg-[#6b442a] transition-all duration-300"
              style={{ width: `${cashPct}%` }}
            />
          </div>

          <div className="mt-5 space-y-3.5 text-sm">
            <div className="flex items-center justify-between border-b border-[#f0e5d9] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-sm bg-[#a85460]" />
                <div>
                  <div className="font-medium text-[#3e2723]">Chuyển khoản QR</div>
                  <div className="text-xs text-[#855a3e] tabular-nums">
                    {transferPct}% tổng doanh thu
                  </div>
                </div>
              </div>
              <div className="font-mono font-semibold tabular-nums text-[#3e2723]">
                {formatVND(kpis.transferTotal)}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-sm bg-[#6b442a]" />
                <div>
                  <div className="font-medium text-[#3e2723]">Tiền mặt tại quầy</div>
                  <div className="text-xs text-[#855a3e] tabular-nums">
                    {cashPct}% tổng doanh thu
                  </div>
                </div>
              </div>
              <div className="font-mono font-semibold tabular-nums text-[#3e2723]">
                {formatVND(kpis.cashTotal)}
              </div>
            </div>
          </div>
        </div>

        {/* Top Selling Drinks */}
        <div className="rounded-2xl border border-[#e8d8ca] bg-[#fffdf9] p-5 sm:p-6 lg:col-span-7">
          <h3 className="font-display text-lg font-semibold text-[#3e2723]">
            Món bán chạy nhất
          </h3>
          <p className="mt-0.5 text-xs text-[#855a3e]">
            Xếp hạng theo doanh thu trong {rangeDays} ngày qua
          </p>

          <div className="mt-4 space-y-3.5">
            {topDrinks.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#855a3e]">
                Chưa có dữ liệu bán hàng trong khoảng thời gian này.
              </div>
            ) : (
              topDrinks.map((drink, idx) => {
                const widthPct = Math.round((drink.revenue / maxTopRevenue) * 100);
                return (
                  <div key={drink.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs gap-3">
                      <div className="min-w-0 truncate text-[#3e2723] font-medium">
                        <span className="mr-2 font-mono text-[#9d7357]">
                          0{idx + 1}.
                        </span>
                        {drink.name}
                      </div>
                      <div className="shrink-0 tabular-nums text-[#6b442a]">
                        <span className="mr-2 text-[#855a3e]">{drink.cups} ly</span>
                        <span className="font-mono font-semibold text-[#3e2723]">
                          {formatVND(drink.revenue)}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#f5ede3]">
                      <div
                        className={`h-full rounded-full ${
                          idx === 0 ? 'bg-[#6b442a]' : 'bg-[#d99aa2]'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Daily Revenue Ledger Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#e8d8ca] bg-[#fffdf9]">
        <div className="border-b border-[#e8d8ca] px-5 py-4">
          <h3 className="font-display text-base font-semibold text-[#3e2723]">
            Bảng kê doanh thu chi tiết theo ngày
          </h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#e8d8ca] bg-[#f8f1e9] text-xs font-medium text-[#6b442a]">
              <th className="py-3 pl-5 pr-3 whitespace-nowrap">Ngày</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Tổng đơn</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Hoàn thành</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Đã hủy</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Số ly</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Tiền mặt</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Chuyển khoản</th>
              <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Doanh thu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0e5d9] text-xs">
            {[...dailyPoints].reverse().map((p) => (
              <tr
                key={p.dateKey}
                className={`hover:bg-[#fcf8f3] ${
                  p.dateKey === todayKey ? 'bg-[#fcf3f3]/65 font-medium' : ''
                }`}
              >
                <td className="py-3 pl-5 pr-3 tabular-nums text-[#3e2723] whitespace-nowrap">
                  {p.fullLabel}
                  {p.dateKey === todayKey && (
                    <span className="ml-2 text-[11px] font-medium text-[#a85460]">
                      Hôm nay
                    </span>
                  )}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums text-[#52352b]">
                  {p.totalOrders}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums text-[#2e6f4e]">
                  {p.completedOrders}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums text-[#b42318]">
                  {p.cancelledOrders}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums text-[#52352b]">
                  {p.cupsSold}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums text-[#6b442a] whitespace-nowrap">
                  {formatVND(p.cashRevenue)}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums text-[#6b442a] whitespace-nowrap">
                  {formatVND(p.transferRevenue)}
                </td>
                <td className="py-3 pl-3 pr-5 text-right font-mono font-semibold tabular-nums text-[#3e2723] whitespace-nowrap">
                  {formatVND(p.revenue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
