import React from 'react';
import { CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { Order } from '../types';

interface OrderConfirmationViewProps {
  order: Order;
  onTrackOrder: () => void;
  onOrderMore: () => void;
}

export const OrderConfirmationView: React.FC<OrderConfirmationViewProps> = ({
  order,
  onTrackOrder,
  onOrderMore,
}) => {
  const isPaid = order.paymentStatus === 'Paid';

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-3xl border border-[#3B2418]/10 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Success Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#6F8F45]/15 text-[#6F8F45] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#6F8F45]">
              Order Confirmed
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#3B2418]">
              Order {order.orderNumber}
            </h1>
            <p className="text-base text-[#222222]/85">
              Your order has been received.
            </p>
          </div>
        </div>

        {/* Key Metadata Row */}
        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-[#FAF4E8] border border-[#3B2418]/8 text-center">
          <div>
            <p className="text-xs text-[#6B4226]/80">Table Number</p>
            <p className="text-sm font-bold text-[#3B2418] mt-0.5">
              {order.tableNumber}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6B4226]/80">Est. Time</p>
            <p className="text-sm font-bold text-[#3B2418] mt-0.5 inline-flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#6F8F45]" aria-hidden="true" />
              <span>{order.estimatedPrepMinutes}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6B4226]/80">Total Amount</p>
            <p className="text-sm font-bold text-[#3B2418] tabular-nums mt-0.5">
              ₹{order.total}
            </p>
          </div>
        </div>

        {/* Payment & Order Status Details */}
        <div className="rounded-2xl border border-[#3B2418]/10 bg-[#FAF4E8]/55 p-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#6B4226]">Payment Method</span>
            <span className="font-semibold text-[#3B2418]">
              {order.paymentMethod}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#6B4226]">Payment Status</span>
            <span
              className={`font-semibold ${
                isPaid ? 'text-[#6F8F45]' : 'text-[#B45309]'
              }`}
            >
              {order.paymentStatus}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#6B4226]">Order Status</span>
            <span className="font-semibold text-[#3B2418]">{order.status}</span>
          </div>

          {!isPaid && order.paymentMethod === 'Cash at Counter' && (
            <p className="pt-2 border-t border-[#3B2418]/10 text-xs text-[#B45309]">
              Payment is pending. Please pay ₹{order.total} at the counter — staff will mark your order as Paid.
            </p>
          )}
        </div>

        {/* Ordered Items */}
        <div className="space-y-2 pt-2 border-t border-[#3B2418]/10">
          <h2 className="text-xs font-semibold text-[#6B4226]">
            Ordered Items
          </h2>
          <ul className="divide-y divide-[#3B2418]/8 text-sm">
            {order.items.map((entry) => (
              <li
                key={entry.cartItemId}
                className="py-2 flex items-center justify-between gap-3"
              >
                <span className="text-[#222222]">
                  <span className="font-semibold text-[#3B2418] tabular-nums">
                    {entry.quantity}×
                  </span>{' '}
                  {entry.product.name}
                  {entry.selectedOption ? (
                    <span className="text-xs text-[#6B4226]/75">
                      {' '}
                      ({entry.selectedOption})
                    </span>
                  ) : null}
                </span>
                <span className="font-semibold text-[#3B2418] tabular-nums">
                  ₹{entry.product.price * entry.quantity}
                </span>
              </li>
            ))}
          </ul>
          {order.customerNote && (
            <p className="text-xs text-[#6B4226] pt-1">
              Note: {order.customerNote}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onTrackOrder}
            className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-sm font-semibold hover:bg-[#6B4226] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Track Order</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOrderMore}
            className="min-h-[48px] px-5 py-3 rounded-xl border border-[#3B2418]/20 text-[#3B2418] text-sm font-semibold hover:bg-[#F5E9D0]/60 transition-colors cursor-pointer"
          >
            Order More
          </button>
        </div>
      </div>
    </div>
  );
};
