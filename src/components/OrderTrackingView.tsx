import React from 'react';
import {
  Check,
  ChefHat,
  BellRing,
  Coffee,
  ClipboardCheck,
  ArrowRight,
  FastForward,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OrderTrackingViewProps {
  orders: Order[];
  tableNumber: string;
  onAdvanceOrderStatus: (orderId: string) => void;
  onBrowseMenu: () => void;
}

const ORDER_STAGES: {
  status: OrderStatus;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    status: 'Order Received',
    title: 'Order Received',
    subtitle: 'Sent straight to our tea counter',
    icon: ClipboardCheck,
  },
  {
    status: 'Preparing',
    title: 'Preparing',
    subtitle: 'Brewing fresh tea & crisping snacks',
    icon: ChefHat,
  },
  {
    status: 'Ready',
    title: 'Ready',
    subtitle: 'Plated and headed to your table',
    icon: BellRing,
  },
  {
    status: 'Served',
    title: 'Served',
    subtitle: 'Delivered to your table — enjoy!',
    icon: Coffee,
  },
];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  orders,
  tableNumber,
  onAdvanceOrderStatus,
  onBrowseMenu,
}) => {
  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#3B2418]/10 shadow-sm p-8 sm:p-12 text-center max-w-xl mx-auto space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#F5E9D0] text-[#3B2418] flex items-center justify-center mx-auto">
          <Coffee className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#3B2418]">
            No orders yet for {tableNumber}
          </h1>
          <p className="text-sm text-[#6B4226]/85 max-w-sm mx-auto">
            Once you place an order from the menu, you can follow every step from brewing to table service right here.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseMenu}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-sm font-semibold hover:bg-[#6B4226] transition-colors cursor-pointer"
        >
          <span>Browse Menu</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <p className="text-xs font-medium text-[#6B4226] mb-1">
          {tableNumber} · Live Kitchen Progress
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3B2418]">
          Track Your Orders
        </h1>
      </div>

      <div className="space-y-6">
        {orders.map((order) => {
          const customerStageStatus: OrderStatus =
            order.status === 'Accepted' ? 'Order Received' : order.status;
          const currentIndex = ORDER_STAGES.findIndex(
            (s) => s.status === customerStageStatus
          );
          const isServed = order.status === 'Served';

          return (
            <section
              key={order.id}
              className="bg-white rounded-3xl border border-[#3B2418]/10 shadow-sm p-5 sm:p-7 space-y-6"
            >
              {/* Order Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#3B2418]/10">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#6B4226]">
                    <span>{order.tableNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{order.createdAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>Est. {order.estimatedPrepMinutes}</span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#3B2418] mt-0.5">
                    Order {order.orderNumber}
                  </h2>
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-[#3B2418] tabular-nums">
                    ₹{order.total}
                  </p>
                  <p className="text-xs text-[#6B4226]">{order.paymentMethod}</p>
                  <p
                    className={`text-xs font-semibold ${
                      order.paymentStatus === 'Paid'
                        ? 'text-[#6F8F45]'
                        : 'text-[#B45309]'
                    }`}
                  >
                    {order.paymentStatus}
                  </p>
                </div>
              </div>

              {/* Compact Visual Progress Bar */}
              <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                {ORDER_STAGES.map((stage, idx) => (
                  <div
                    key={stage.status}
                    className={`h-1.5 rounded-full transition-colors ${
                      idx <= currentIndex ? 'bg-[#6F8F45]' : 'bg-[#3B2418]/12'
                    }`}
                  />
                ))}
              </div>

              {/* Visual 4-Stage Stepper */}
              <div className="space-y-3" aria-label={`Status for Order ${order.orderNumber}`}>
                {ORDER_STAGES.map((stage, idx) => {
                  const Icon = stage.icon;
                  const isCompleted = idx < currentIndex;
                  const isCurrent = idx === currentIndex;
                  const isUpcoming = idx > currentIndex;

                  return (
                    <div key={stage.status} className="flex items-start gap-4">
                      {/* Vertical Spine & Node */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isCurrent
                              ? 'bg-[#6F8F45] text-white ring-4 ring-[#6F8F45]/20'
                              : isCompleted
                                ? 'bg-[#3B2418] text-[#FAF4E8]'
                                : 'bg-[#F5E9D0] text-[#6B4226]/55'
                          }`}
                        >
                          {isCompleted ? (
                            <Check className="w-5 h-5" aria-hidden="true" />
                          ) : (
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          )}
                        </div>
                        {idx < ORDER_STAGES.length - 1 && (
                          <div
                            aria-hidden="true"
                            className={`w-0.5 h-7 mt-1 rounded-full ${
                              isCompleted ? 'bg-[#3B2418]' : 'bg-[#3B2418]/15'
                            }`}
                          />
                        )}
                      </div>

                      {/* Stage Copy */}
                      <div className="pt-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p
                            className={`text-base font-semibold ${
                              isCurrent
                                ? 'text-[#3B2418]'
                                : isUpcoming
                                  ? 'text-[#6B4226]/60'
                                  : 'text-[#222222]'
                            }`}
                          >
                            {stage.title}
                          </p>
                          {isCurrent && (
                            <span className="text-xs font-semibold text-[#6F8F45]">
                              Current Status
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-xs mt-0.5 ${
                            isUpcoming ? 'text-[#6B4226]/50' : 'text-[#6B4226]/85'
                          }`}
                        >
                          {stage.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Ordered Items Summary */}
              <div className="pt-4 border-t border-[#3B2418]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#6B4226] leading-relaxed">
                  {order.items
                    .map((i) => `${i.quantity}× ${i.product.name}`)
                    .join(' · ')}
                </p>

                {!isServed && (
                  <button
                    type="button"
                    onClick={() => onAdvanceOrderStatus(order.id)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-[#3B2418]/20 text-xs font-semibold text-[#3B2418] hover:bg-[#F5E9D0]/70 transition-colors shrink-0 cursor-pointer"
                  >
                    <FastForward className="w-3.5 h-3.5 text-[#6F8F45]" aria-hidden="true" />
                    <span>Next Demo Stage</span>
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
