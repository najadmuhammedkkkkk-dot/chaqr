import React, { useMemo, useState } from 'react';
import { Banknote, CheckCircle2, Clock, Search, X } from 'lucide-react';
import { Order, OrderStatus } from '../../types';

interface OwnerOrdersTabProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onMarkPaid: (orderId: string) => void;
}

type OwnerOrderFilter =
  | 'All'
  | 'Paid'
  | 'Payment Pending'
  | 'Pending'
  | 'Preparing'
  | 'Ready'
  | 'Completed';

const FILTERS: OwnerOrderFilter[] = [
  'All',
  'Paid',
  'Payment Pending',
  'Pending',
  'Preparing',
  'Ready',
  'Completed',
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  'Order Received': 'Pending',
  Accepted: 'Accepted',
  Preparing: 'Preparing',
  Ready: 'Ready',
  Served: 'Completed',
};

const ALL_STATUSES: OrderStatus[] = [
  'Order Received',
  'Accepted',
  'Preparing',
  'Ready',
  'Served',
];

export const OwnerOrdersTab: React.FC<OwnerOrdersTabProps> = ({
  orders,
  onUpdateStatus,
  onMarkPaid,
}) => {
  const [filter, setFilter] = useState<OwnerOrderFilter>('All');
  const [search, setSearch] = useState('');

  const paymentSummary = useMemo(() => {
    let totalPaid = 0;
    let paidCount = 0;
    let totalPending = 0;
    let pendingCount = 0;

    for (const order of orders) {
      if (order.paymentStatus === 'Paid') {
        totalPaid += order.total;
        paidCount += 1;
      } else {
        totalPending += order.total;
        pendingCount += 1;
      }
    }

    return { totalPaid, paidCount, totalPending, pendingCount };
  }, [orders]);

  const matchesFilter = (order: Order, f: OwnerOrderFilter) => {
    switch (f) {
      case 'Paid':
        return order.paymentStatus === 'Paid';
      case 'Payment Pending':
        return order.paymentStatus === 'Payment Pending';
      case 'Pending':
        return order.status === 'Order Received' || order.status === 'Accepted';
      case 'Preparing':
        return order.status === 'Preparing';
      case 'Ready':
        return order.status === 'Ready';
      case 'Completed':
        return order.status === 'Served';
      default:
        return true;
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const okFilter = matchesFilter(order, filter);
      const okQuery =
        !q ||
        order.orderNumber.toLowerCase().includes(q) ||
        order.tableNumber.toLowerCase().includes(q) ||
        order.items.some((i) => i.product.name.toLowerCase().includes(q));
      return okFilter && okQuery;
    });
  }, [orders, filter, search]);

  return (
    <div className="space-y-5">
      {/* Payment Summary Cards */}
      <section
        aria-label="Order payment summary"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6B4226]">Total Paid</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#6F8F45] tabular-nums mt-1">
              ₹{paymentSummary.totalPaid.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-[#6B4226]/80 mt-0.5 tabular-nums">
              {paymentSummary.paidCount}{' '}
              {paymentSummary.paidCount === 1 ? 'order' : 'orders'} paid
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#6F8F45]/12 text-[#6F8F45] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6B4226]">Total Pending</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#B45309] tabular-nums mt-1">
              ₹{paymentSummary.totalPending.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-[#6B4226]/80 mt-0.5 tabular-nums">
              {paymentSummary.pendingCount}{' '}
              {paymentSummary.pendingCount === 1 ? 'order' : 'orders'} awaiting payment
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#B45309]/12 text-[#B45309] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter orders"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {FILTERS.map((f) => {
            const active = filter === f;
            const count = orders.filter((o) => matchesFilter(o, f)).length;
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#3B2418] text-[#FAF4E8]'
                    : 'bg-white text-[#3B2418] border border-[#3B2418]/12 hover:border-[#6F8F45]'
                }`}
              >
                {f} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search
            className="w-4 h-4 text-[#6B4226]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, table, item..."
            aria-label="Search owner orders"
            className="w-full min-h-[38px] pl-9 pr-8 py-1.5 rounded-xl bg-white border border-[#3B2418]/15 text-xs text-[#222222] placeholder:text-[#6B4226]/55 focus:outline-none focus:border-[#6F8F45]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6B4226] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-10 text-center space-y-1.5">
          <p className="font-display text-lg font-semibold text-[#3B2418]">
            No orders match this filter
          </p>
          <p className="text-xs text-[#6B4226]/80">
            Select &quot;All&quot; to inspect every order placed today.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#FAF4E8] border-b border-[#3B2418]/10 text-xs text-[#6B4226]">
                  <th className="py-3 px-4 font-semibold">Order #</th>
                  <th className="py-3 px-4 font-semibold">Table</th>
                  <th className="py-3 px-4 font-semibold">Items</th>
                  <th className="py-3 px-4 font-semibold">Total</th>
                  <th className="py-3 px-4 font-semibold">Payment Method</th>
                  <th className="py-3 px-4 font-semibold">Payment Status</th>
                  <th className="py-3 px-4 font-semibold">Order Status</th>
                  <th className="py-3 px-4 font-semibold">Order Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3B2418]/8">
                {filteredOrders.map((order) => {
                  const isPaid = order.paymentStatus === 'Paid';
                  return (
                    <tr key={order.id} className="align-top hover:bg-[#FAF4E8]/40">
                      <td className="py-3.5 px-4 font-bold text-[#3B2418] tabular-nums whitespace-nowrap">
                        {order.orderNumber}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#222222] whitespace-nowrap">
                        {order.tableNumber}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#222222] min-w-[180px]">
                        {order.items
                          .map((i) => `${i.quantity}× ${i.product.name}`)
                          .join(', ')}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#3B2418] tabular-nums whitespace-nowrap">
                        ₹{order.total}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-[#3B2418] whitespace-nowrap">
                        {order.paymentMethod}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#6F8F45]">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Paid
                          </span>
                        ) : (
                          <div className="flex flex-col items-start gap-1">
                            <span className="font-semibold text-[#B45309]">
                              Payment Pending
                            </span>
                            <button
                              type="button"
                              onClick={() => onMarkPaid(order.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#6F8F45] text-white text-[11px] font-semibold hover:bg-[#5f7c3a] cursor-pointer"
                            >
                              <Banknote className="w-3 h-3" aria-hidden="true" />
                              Mark as Paid
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <select
                          aria-label={`Order status for ${order.orderNumber}`}
                          value={order.status}
                          onChange={(e) =>
                            onUpdateStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FAF4E8] border border-[#3B2418]/15 text-xs font-semibold text-[#3B2418] focus:outline-none focus:border-[#6F8F45] cursor-pointer"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {STATUS_LABEL[st]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#6B4226] tabular-nums whitespace-nowrap">
                        {order.createdAt}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
