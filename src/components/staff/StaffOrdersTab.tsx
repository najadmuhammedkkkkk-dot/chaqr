import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Search,
  Banknote,
  ArrowRight,
  X,
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';

interface StaffOrdersTabProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onMarkPaid: (orderId: string) => void;
}

type OrderFilter = 'All' | OrderStatus;

const FILTER_TABS: { id: OrderFilter; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'Order Received', label: 'New' },
  { id: 'Accepted', label: 'Accepted' },
  { id: 'Preparing', label: 'Preparing' },
  { id: 'Ready', label: 'Ready' },
  { id: 'Served', label: 'Served' },
];

const STATUS_DISPLAY: Record<OrderStatus, string> = {
  'Order Received': 'New',
  Accepted: 'Accepted',
  Preparing: 'Preparing',
  Ready: 'Ready',
  Served: 'Served',
};

const NEXT_STEP_CONFIG: Record<
  OrderStatus,
  { next: OrderStatus; label: string } | null
> = {
  'Order Received': { next: 'Accepted', label: 'Accept Order' },
  Accepted: { next: 'Preparing', label: 'Start Preparing' },
  Preparing: { next: 'Ready', label: 'Mark Ready' },
  Ready: { next: 'Served', label: 'Mark Served' },
  Served: null,
};

const WORKFLOW_STEPS: OrderStatus[] = [
  'Order Received',
  'Accepted',
  'Preparing',
  'Ready',
  'Served',
];

export const StaffOrdersTab: React.FC<StaffOrdersTabProps> = ({
  orders,
  onUpdateStatus,
  onMarkPaid,
}) => {
  const [filter, setFilter] = useState<OrderFilter>('All');
  const [search, setSearch] = useState('');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = filter === 'All' || order.status === filter;
      const matchesSearch =
        !q ||
        order.orderNumber.toLowerCase().includes(q) ||
        order.tableNumber.toLowerCase().includes(q) ||
        order.items.some((i) => i.product.name.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [orders, filter, search]);

  return (
    <div className="space-y-4">
      {/* Filter & Search Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter orders by status"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            const count =
              tab.id === 'All'
                ? orders.length
                : orders.filter((o) => o.status === tab.id).length;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#3B2418] text-[#FAF4E8]'
                    : 'bg-white text-[#3B2418] border border-[#3B2418]/12 hover:border-[#6F8F45]'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64">
          <Search
            className="w-4 h-4 text-[#6B4226]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order # or table..."
            aria-label="Search orders"
            className="w-full min-h-[40px] pl-9 pr-8 py-2 rounded-xl bg-white border border-[#3B2418]/15 text-xs text-[#222222] placeholder:text-[#6B4226]/55 focus:outline-none focus:border-[#6F8F45]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear order search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6B4226] hover:text-[#3B2418] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-10 text-center space-y-2">
          <p className="font-display text-lg font-semibold text-[#3B2418]">
            No matching orders
          </p>
          <p className="text-xs text-[#6B4226]/80">
            New customer orders from any table will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const nextAction = NEXT_STEP_CONFIG[order.status];
            const isPaid = order.paymentStatus === 'Paid';

            return (
              <article
                key={order.id}
                className="bg-white rounded-2xl border border-[#3B2418]/10 p-4 sm:p-5 space-y-4"
              >
                {/* Top Metadata Row */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B4226]">
                      <span className="font-bold text-base text-[#3B2418] tabular-nums">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#3B2418]">
                        {order.tableNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {order.createdAt}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          order.status === 'Ready' || order.status === 'Served'
                            ? 'text-[#6F8F45]'
                            : order.status === 'Preparing'
                              ? 'text-[#B45309]'
                              : 'text-[#3B2418]'
                        }`}
                      >
                        Status: {STATUS_DISPLAY[order.status]}
                      </span>
                      <span aria-hidden="true" className="text-[#6B4226]/50">
                        ·
                      </span>
                      <span className="text-[#6B4226]">
                        Payment Method:{' '}
                        <strong className="text-[#3B2418]">
                          {order.paymentMethod}
                        </strong>
                      </span>
                      <span aria-hidden="true" className="text-[#6B4226]/50">
                        ·
                      </span>
                      <span className="text-[#6B4226]">
                        Payment Status:{' '}
                        <strong
                          className={
                            isPaid ? 'text-[#6F8F45]' : 'text-[#B45309]'
                          }
                        >
                          {isPaid ? 'Paid' : 'Payment Pending'}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-lg font-bold text-[#3B2418] tabular-nums">
                      ₹{order.total}
                    </span>
                    {!isPaid && order.paymentMethod === 'Cash at Counter' && (
                      <button
                        type="button"
                        onClick={() => onMarkPaid(order.id)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#6F8F45] text-white text-xs font-semibold hover:bg-[#5f7c3a] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Banknote className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mark as Paid</span>
                      </button>
                    )}
                    {isPaid && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6F8F45]">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Paid</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Ordered Items & Note */}
                <div className="py-3 border-y border-[#3B2418]/8 space-y-1.5">
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#222222]">
                    {order.items.map((entry) => (
                      <li key={entry.cartItemId} className="whitespace-nowrap">
                        <span className="font-bold text-[#3B2418] tabular-nums">
                          {entry.quantity}×
                        </span>{' '}
                        <span>{entry.product.name}</span>
                        {entry.selectedOption ? (
                          <span className="text-xs text-[#6B4226]/75">
                            {' '}
                            ({entry.selectedOption})
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  {order.customerNote && (
                    <p className="text-xs text-[#6B4226]">
                      Note: {order.customerNote}
                    </p>
                  )}
                </div>

                {/* Status Action Controls: New -> Accepted -> Preparing -> Ready -> Served */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {WORKFLOW_STEPS.map((step) => {
                      const isCurrent = order.status === step;
                      return (
                        <button
                          key={step}
                          type="button"
                          onClick={() => onUpdateStatus(order.id, step)}
                          className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            isCurrent
                              ? 'bg-[#6F8F45] text-white'
                              : 'bg-[#FAF4E8] text-[#6B4226] hover:bg-[#F5E9D0] hover:text-[#3B2418]'
                          }`}
                        >
                          {STATUS_DISPLAY[step]}
                        </button>
                      );
                    })}
                  </div>

                  {nextAction && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(order.id, nextAction.next)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold hover:bg-[#6B4226] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <span>{nextAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
