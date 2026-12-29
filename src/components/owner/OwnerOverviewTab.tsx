import React, { useMemo } from 'react';
import { ArrowRight, QrCode } from 'lucide-react';
import { Order, TableOverrideMap, TableStatus } from '../../types';
import { SHOP_TABLES, deriveTableStatus } from '../../store/chaqrStore';

interface OwnerOverviewTabProps {
  orders: Order[];
  tableOverrides: TableOverrideMap;
  onNavigateSection: (section: 'orders' | 'tables' | 'analytics') => void;
}

const TABLE_STATUS_COLOR: Record<TableStatus, string> = {
  Available: 'text-[#6F8F45]',
  Ordering: 'text-[#3B2418]',
  Preparing: 'text-[#B45309]',
  Ready: 'text-[#6F8F45]',
};

export const OwnerOverviewTab: React.FC<OwnerOverviewTabProps> = ({
  orders,
  tableOverrides,
  onNavigateSection,
}) => {
  const metrics = useMemo(() => {
    const todaysSales = orders.reduce((sum, o) => sum + o.total, 0);
    const ordersToday = orders.length;
    const itemsSold = orders.reduce(
      (sum, o) => sum + o.items.reduce((s, item) => s + item.quantity, 0),
      0
    );
    const activeTables = SHOP_TABLES.filter(
      (t) => deriveTableStatus(t, orders, tableOverrides) !== 'Available'
    ).length;

    return { todaysSales, ordersToday, itemsSold, activeTables };
  }, [orders, tableOverrides]);

  return (
    <div className="space-y-6">
      {/* 4 Main Summary Cards */}
      <section aria-label="Today summary metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5">
          <p className="text-xs text-[#6B4226]">Today&apos;s Sales</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#3B2418] tabular-nums mt-1.5">
            ₹{metrics.todaysSales.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5">
          <p className="text-xs text-[#6B4226]">Orders Today</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#3B2418] tabular-nums mt-1.5">
            {metrics.ordersToday}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5">
          <p className="text-xs text-[#6B4226]">Items Sold</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#6F8F45] tabular-nums mt-1.5">
            {metrics.itemsSold}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5">
          <p className="text-xs text-[#6B4226]">Active Tables</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#B45309] tabular-nums mt-1.5">
            {metrics.activeTables} / 12
          </p>
        </div>
      </section>

      {/* Live Table Overview (6 Tables) */}
      <section className="bg-white rounded-2xl border border-[#3B2418]/10 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#3B2418]">
              Live Table Overview
            </h2>
            <p className="text-xs text-[#6B4226]/85">
              Real-time status across all 12 tables
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('tables')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6F8F45] hover:text-[#3B2418] cursor-pointer whitespace-nowrap"
          >
            <span>Manage Tables</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {SHOP_TABLES.map((table) => {
            const status = deriveTableStatus(table, orders, tableOverrides);
            return (
              <div
                key={table}
                className="rounded-xl bg-[#FAF4E8] border border-[#3B2418]/10 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-[#3B2418]">
                    {table}
                  </span>
                  <QrCode className="w-3.5 h-3.5 text-[#6B4226]/70" aria-hidden="true" />
                </div>
                <p className={`text-xs font-semibold ${TABLE_STATUS_COLOR[status]}`}>
                  {status}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Orders Snapshot */}
      <section className="bg-white rounded-2xl border border-[#3B2418]/10 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#3B2418]">
              Recent Orders
            </h2>
            <p className="text-xs text-[#6B4226]/85">
              Latest customer orders placed across tables
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('orders')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6F8F45] hover:text-[#3B2418] cursor-pointer whitespace-nowrap"
          >
            <span>View All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#3B2418]/10 text-xs text-[#6B4226]">
                <th className="py-2.5 pr-4 font-semibold">Order #</th>
                <th className="py-2.5 pr-4 font-semibold">Table</th>
                <th className="py-2.5 pr-4 font-semibold">Items</th>
                <th className="py-2.5 pr-4 font-semibold">Payment</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3B2418]/8">
              {orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-xs text-[#6B4226]/80"
                  >
                    No orders placed yet today. Customer QR orders will appear here automatically.
                  </td>
                </tr>
              ) : (
                orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF4E8]/50">
                    <td className="py-3 pr-4 font-semibold text-[#3B2418] tabular-nums whitespace-nowrap">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-4 text-[#222222] whitespace-nowrap">
                      {order.tableNumber}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#6B4226] max-w-xs truncate">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.product.name}`)
                        .join(', ')}
                    </td>
                    <td className="py-3 pr-4 text-xs whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          order.paymentStatus === 'Paid'
                            ? 'text-[#6F8F45]'
                            : 'text-[#B45309]'
                        }`}
                      >
                        {order.paymentStatus === 'Paid'
                          ? 'Paid'
                          : 'Payment Pending'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs font-semibold text-[#3B2418] whitespace-nowrap">
                      {order.status === 'Order Received' ? 'Pending' : order.status}
                    </td>
                    <td className="py-3 text-right font-bold text-[#3B2418] tabular-nums whitespace-nowrap">
                      ₹{order.total}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
