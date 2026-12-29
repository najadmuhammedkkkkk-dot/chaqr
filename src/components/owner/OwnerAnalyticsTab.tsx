import React, { useMemo } from 'react';
import { Order } from '../../types';

interface OwnerAnalyticsTabProps {
  orders: Order[];
}

export const OwnerAnalyticsTab: React.FC<OwnerAnalyticsTabProps> = ({
  orders,
}) => {
  const analytics = useMemo(() => {
    const todaysSales = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrdersToday = orders.length;

    // Weekly demo series with Sunday/Today reflecting live orders + shop baseline
    const weeklyData = [
      { label: 'Mon', sales: 3240 },
      { label: 'Tue', sales: 2980 },
      { label: 'Wed', sales: 3510 },
      { label: 'Thu', sales: 3890 },
      { label: 'Fri', sales: 4420 },
      { label: 'Sat', sales: 4960 },
      { label: 'Today', sales: 3100 + todaysSales },
    ];
    const weeklyTotal = weeklyData.reduce((s, d) => s + d.sales, 0);

    const monthlyData = [
      { label: 'Week 1', sales: 21400 },
      { label: 'Week 2', sales: 24150 },
      { label: 'Week 3', sales: 23800 },
      { label: 'This Week', sales: weeklyTotal },
    ];
    const monthlyTotal = monthlyData.reduce((s, d) => s + d.sales, 0);

    // Best-selling items combining live orders with shop volume baseline
    const baselineCounts: Record<string, { name: string; qty: number; price: number }> = {
      'tea-normal': { name: 'Normal Tea', qty: 142, price: 15 },
      'snack-samosa': { name: 'Samosa', qty: 96, price: 15 },
      'coffee-milk': { name: 'Coffee', qty: 78, price: 20 },
      'snack-pazhampori': { name: 'Pazhampori', qty: 68, price: 12 },
      'bite-veg-sandwich': { name: 'Veg Sandwich', qty: 34, price: 35 },
    };

    const tally: Record<string, { name: string; qty: number; revenue: number }> = {};
    for (const [id, entry] of Object.entries(baselineCounts)) {
      tally[id] = {
        name: entry.name,
        qty: entry.qty,
        revenue: entry.qty * entry.price,
      };
    }

    for (const order of orders) {
      for (const item of order.items) {
        const existing = tally[item.product.id] ?? {
          name: item.product.name,
          qty: 0,
          revenue: 0,
        };
        existing.qty += item.quantity;
        existing.revenue += item.quantity * item.product.price;
        tally[item.product.id] = existing;
      }
    }

    const bestSellers = Object.values(tally)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      todaysSales,
      totalOrdersToday,
      weeklyData,
      weeklyTotal,
      monthlyData,
      monthlyTotal,
      bestSellers,
    };
  }, [orders]);

  const maxWeekly = Math.max(...analytics.weeklyData.map((d) => d.sales), 1);
  const maxMonthly = Math.max(...analytics.monthlyData.map((d) => d.sales), 1);
  const maxBestQty = Math.max(...analytics.bestSellers.map((b) => b.qty), 1);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-[#3B2418]">
          Sales Analytics
        </h2>
        <p className="text-xs text-[#6B4226]/85">
          Revenue performance, order volume, and top-selling tea-shop items.
        </p>
      </div>

      {/* Top 4 Analytics Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5">
          <p className="text-xs text-[#6B4226]">Today&apos;s Live Orders Sales</p>
          <p className="text-2xl font-bold text-[#3B2418] tabular-nums mt-1.5">
            ₹{analytics.todaysSales.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5">
          <p className="text-xs text-[#6B4226]">Weekly Sales</p>
          <p className="text-2xl font-bold text-[#3B2418] tabular-nums mt-1.5">
            ₹{analytics.weeklyTotal.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5">
          <p className="text-xs text-[#6B4226]">Monthly Sales</p>
          <p className="text-2xl font-bold text-[#6F8F45] tabular-nums mt-1.5">
            ₹{analytics.monthlyTotal.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5">
          <p className="text-xs text-[#6B4226]">Number of Orders (Today)</p>
          <p className="text-2xl font-bold text-[#3B2418] tabular-nums mt-1.5">
            {analytics.totalOrdersToday}
          </p>
        </div>
      </div>

      {/* Weekly & Monthly Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly Sales Chart */}
        <section className="bg-white rounded-2xl border border-[#3B2418]/10 p-5 sm:p-6 space-y-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-lg font-semibold text-[#3B2418]">
              Weekly Sales
            </h3>
            <span className="text-xs font-semibold text-[#6F8F45] tabular-nums">
              ₹{analytics.weeklyTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {analytics.weeklyData.map((day) => {
              const pct = Math.max(12, Math.round((day.sales / maxWeekly) * 100));
              const isToday = day.label === 'Today';
              return (
                <div
                  key={day.label}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="text-[10px] font-medium text-[#6B4226] tabular-nums">
                    ₹{Math.round(day.sales / 100) / 10}k
                  </span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end">
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full rounded-t-lg transition-all ${
                        isToday ? 'bg-[#6F8F45]' : 'bg-[#3B2418]/80'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[11px] ${
                      isToday ? 'font-bold text-[#6F8F45]' : 'text-[#6B4226]'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Monthly Sales Chart */}
        <section className="bg-white rounded-2xl border border-[#3B2418]/10 p-5 sm:p-6 space-y-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-lg font-semibold text-[#3B2418]">
              Monthly Sales Breakdown
            </h3>
            <span className="text-xs font-semibold text-[#3B2418] tabular-nums">
              ₹{analytics.monthlyTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-4 items-end h-44 pt-4">
            {analytics.monthlyData.map((week) => {
              const pct = Math.max(16, Math.round((week.sales / maxMonthly) * 100));
              const isCurrent = week.label === 'This Week';
              return (
                <div
                  key={week.label}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="text-[11px] font-medium text-[#6B4226] tabular-nums">
                    ₹{(week.sales / 1000).toFixed(1)}k
                  </span>
                  <div className="w-full max-w-[52px] flex-1 flex items-end">
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full rounded-t-lg transition-all ${
                        isCurrent ? 'bg-[#6F8F45]' : 'bg-[#6B4226]/80'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[11px] whitespace-nowrap ${
                      isCurrent ? 'font-bold text-[#6F8F45]' : 'text-[#6B4226]'
                    }`}
                  >
                    {week.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Best-Selling Items */}
      <section className="bg-white rounded-2xl border border-[#3B2418]/10 p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#3B2418]">
          Best-Selling Items
        </h3>

        <div className="space-y-3.5">
          {analytics.bestSellers.map((item, idx) => {
            const widthPct = Math.round((item.qty / maxBestQty) * 100);
            return (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#222222]">
                    {idx + 1}. {item.name}
                  </span>
                  <span className="text-xs text-[#6B4226] tabular-nums">
                    <strong className="text-[#3B2418]">{item.qty} sold</strong> · ₹
                    {item.revenue.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F5E9D0] overflow-hidden">
                  <div
                    style={{ width: `${widthPct}%` }}
                    className="h-full rounded-full bg-[#6F8F45]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
