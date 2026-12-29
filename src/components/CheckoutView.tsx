import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Smartphone,
  Banknote,
  CheckCircle2,
  QrCode,
  ShieldCheck,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';
import { CartItem, PaymentMethod, PaymentStatus } from '../types';

export type OrderSubmitResult =
  | { ok: true }
  | { ok: false; error: string };

interface CheckoutViewProps {
  items: CartItem[];
  tableNumber: string;
  onBackToCart: () => void;
  onBrowseMenu: () => void;
  onPlaceOrder: (
    paymentMethod: PaymentMethod,
    customerNote?: string
  ) => OrderSubmitResult;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  tableNumber,
  onBackToCart,
  onBrowseMenu,
  onPlaceOrder,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [customerNote, setCustomerNote] = useState('');
  const [showUpiScreen, setShowUpiScreen] = useState(false);
  const [upiPaid, setUpiPaid] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalAmount = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#3B2418]/10 shadow-sm p-8 sm:p-12 text-center max-w-xl mx-auto space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#F5E9D0] text-[#3B2418] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#3B2418]">
            Your cart is empty
          </h1>
          <p className="text-sm text-[#6B4226]/85 max-w-sm mx-auto">
            Add tea, coffee, or snacks from today&apos;s menu before checking out for{' '}
            <span className="font-semibold text-[#3B2418]">{tableNumber}</span>.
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

  const handleSelectMethod = (method: PaymentMethod) => {
    setPaymentMethod(method);
    setErrorMsg('');
    if (method !== 'UPI / GPay') {
      setShowUpiScreen(false);
      setUpiPaid(false);
    }
  };

  const submitOrder = (method: PaymentMethod) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg('');

    const result = onPlaceOrder(method, customerNote.trim() || undefined);
    if (!result.ok) {
      setErrorMsg(result.error);
      setIsSubmitting(false);
    }
  };

  const handlePrimaryCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMsg(
        'Your cart is empty. Please add at least one item before placing an order.'
      );
      return;
    }

    if (!paymentMethod) {
      setErrorMsg(
        'Please select a payment method (UPI / GPay or Cash at Counter) before placing your order.'
      );
      return;
    }

    setErrorMsg('');
    if (paymentMethod === 'UPI / GPay') {
      setShowUpiScreen(true);
      return;
    }

    submitOrder('Cash at Counter');
  };

  const handleDemoUpiPayNow = () => {
    setErrorMsg('');
    setUpiPaid(true);
  };

  const handleConfirmUpiOrder = () => {
    if (!upiPaid) {
      setErrorMsg('Please tap "Pay Now" to complete the demo UPI payment first.');
      return;
    }
    submitOrder('UPI / GPay');
  };

  if (showUpiScreen && paymentMethod === 'UPI / GPay') {
    const demoPaymentStatus: PaymentStatus = upiPaid ? 'Paid' : 'Payment Pending';

    return (
      <div className="space-y-6 max-w-xl mx-auto">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setShowUpiScreen(false);
              setErrorMsg('');
            }}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#6B4226] hover:text-[#3B2418] hover:bg-white/60 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Checkout</span>
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-[#3B2418]/10 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#6F8F45]">
                Demo Payment Flow · {tableNumber}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#3B2418]">
                UPI / GPay Payment
              </h1>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-[#6F8F45]/12 text-[#6F8F45] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF4E8] border border-[#3B2418]/10 p-5 space-y-3.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6B4226]">Payment Option</span>
              <span className="font-semibold text-[#3B2418]">UPI / GPay</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6B4226]">Payment Status</span>
              <span
                className={`inline-flex items-center gap-1.5 font-semibold ${
                  upiPaid ? 'text-[#6F8F45]' : 'text-[#B45309]'
                }`}
              >
                {upiPaid && (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{demoPaymentStatus}</span>
              </span>
            </div>

            <div className="pt-3 border-t border-[#3B2418]/10 flex items-center justify-between">
              <span className="text-base font-semibold text-[#3B2418]">
                Order Total
              </span>
              <span className="text-3xl font-bold text-[#3B2418] tabular-nums">
                ₹{totalAmount}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-[#F5E9D0]/55 border border-[#3B2418]/10 px-4 py-3 flex items-start gap-2.5 text-xs text-[#6B4226]">
            <ShieldCheck
              className="w-4 h-4 text-[#6F8F45] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Prototype demo checkout: no real UPI ID, bank details, or payment gateway is connected.
            </span>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs sm:text-sm text-[#B91C1C]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!upiPaid ? (
            <button
              type="button"
              onClick={handleDemoUpiPayNow}
              className="w-full min-h-[48px] px-6 py-3.5 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-sm font-semibold hover:bg-[#6B4226] active:scale-[0.98] transition-all cursor-pointer tabular-nums"
            >
              Pay Now · ₹{totalAmount}
            </button>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl bg-[#6F8F45]/10 border border-[#6F8F45]/25 px-4 py-3 flex items-center gap-2.5 text-sm font-medium text-[#3B2418]">
                <CheckCircle2
                  className="w-5 h-5 text-[#6F8F45] shrink-0"
                  aria-hidden="true"
                />
                <span>Demo payment complete. You can now confirm your order.</span>
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmUpiOrder}
                className="w-full min-h-[48px] px-6 py-3.5 rounded-xl bg-[#6F8F45] text-white text-sm font-semibold hover:bg-[#5f7c3a] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed tabular-nums"
              >
                {isSubmitting
                  ? 'Confirming Order...'
                  : `Confirm Order · ₹${totalAmount}`}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handlePrimaryCheckoutSubmit}
      className="space-y-6 max-w-4xl mx-auto"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBackToCart}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#6B4226] hover:text-[#3B2418] hover:bg-white/60 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Cart</span>
        </button>
      </div>

      <div>
        <p className="text-xs font-medium text-[#6B4226] mb-1">
          Final step · Review and choose payment method
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3B2418]">
          Checkout
        </h1>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-xs sm:text-sm text-[#B91C1C]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Table & Payment Method */}
        <div className="lg:col-span-7 space-y-5">
          {/* Detected Table Card */}
          <section className="bg-white rounded-2xl border border-[#3B2418]/10 shadow-sm p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#F5E9D0] text-[#3B2418] flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5 text-[#6F8F45]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs text-[#6B4226]/80">Detected Table</p>
                <p className="text-lg font-bold text-[#3B2418]">{tableNumber}</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#6F8F45]">
              Table service active
            </span>
          </section>

          {/* Payment Options */}
          <section className="bg-white rounded-2xl border border-[#3B2418]/10 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#3B2418]">
                Select Payment Method
              </h2>
              {!paymentMethod && (
                <span className="text-xs font-medium text-[#B45309]">
                  Required
                </span>
              )}
            </div>

            <div className="space-y-3" role="radiogroup" aria-label="Payment method">
              {/* Option 1: UPI / GPay */}
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'UPI / GPay'}
                onClick={() => handleSelectMethod('UPI / GPay')}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                  paymentMethod === 'UPI / GPay'
                    ? 'border-[#6F8F45] bg-[#6F8F45]/8 ring-1 ring-[#6F8F45]'
                    : 'border-[#3B2418]/15 bg-[#FAF4E8]/50 hover:border-[#3B2418]/35'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    paymentMethod === 'UPI / GPay'
                      ? 'bg-[#6F8F45] text-white'
                      : 'bg-white text-[#3B2418] border border-[#3B2418]/10'
                  }`}
                >
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold text-[#222222]">
                      UPI / GPay
                    </span>
                    {paymentMethod === 'UPI / GPay' && (
                      <CheckCircle2
                        className="w-5 h-5 text-[#6F8F45] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-xs text-[#6F8F45] font-medium mt-1">
                    Instant demo UPI payment · Marks order as Paid.
                  </p>
                </div>
              </button>

              {/* Option 2: Cash at Counter */}
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'Cash at Counter'}
                onClick={() => handleSelectMethod('Cash at Counter')}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                  paymentMethod === 'Cash at Counter'
                    ? 'border-[#6F8F45] bg-[#6F8F45]/8 ring-1 ring-[#6F8F45]'
                    : 'border-[#3B2418]/15 bg-[#FAF4E8]/50 hover:border-[#3B2418]/35'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    paymentMethod === 'Cash at Counter'
                      ? 'bg-[#6F8F45] text-white'
                      : 'bg-white text-[#3B2418] border border-[#3B2418]/10'
                  }`}
                >
                  <Banknote className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold text-[#222222]">
                      Cash at Counter
                    </span>
                    {paymentMethod === 'Cash at Counter' && (
                      <CheckCircle2
                        className="w-5 h-5 text-[#6F8F45] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-xs text-[#B45309] font-medium mt-1">
                    Payment Pending · Pay at the counter after placing your order.
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* Optional Kitchen Note */}
          <section className="bg-white rounded-2xl border border-[#3B2418]/10 shadow-sm p-5 sm:p-6 space-y-2.5">
            <label
              htmlFor="kitchen-note"
              className="block text-sm font-semibold text-[#3B2418]"
            >
              Special Note (Optional)
            </label>
            <input
              id="kitchen-note"
              type="text"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="e.g., Less sugar in tea, serve samosas hot"
              maxLength={120}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm text-[#222222] placeholder:text-[#6B4226]/55 focus:outline-none focus:border-[#6F8F45] focus:ring-2 focus:ring-[#6F8F45]/20"
            />
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#3B2418]/10 shadow-sm p-5 sm:p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#3B2418]">
            Order Summary
          </h2>

          <ul className="divide-y divide-[#3B2418]/8 text-sm">
            {items.map((entry) => (
              <li
                key={entry.cartItemId}
                className="py-2.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#222222]">
                    <span className="tabular-nums font-semibold text-[#3B2418]">
                      {entry.quantity}×
                    </span>{' '}
                    {entry.product.name}
                  </p>
                  {entry.selectedOption && (
                    <p className="text-xs text-[#6B4226]/75">
                      {entry.selectedOption}
                    </p>
                  )}
                </div>
                <span className="font-semibold text-[#3B2418] tabular-nums shrink-0">
                  ₹{entry.product.price * entry.quantity}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-[#3B2418]/12 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#6B4226]">
              <span>Payment Method</span>
              <span className="font-semibold text-[#3B2418]">
                {paymentMethod ?? 'Not selected'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#6B4226]">
              <span>Payment Status</span>
              <span
                className={`font-semibold ${
                  paymentMethod === 'UPI / GPay'
                    ? 'text-[#6F8F45]'
                    : paymentMethod === 'Cash at Counter'
                      ? 'text-[#B45309]'
                      : 'text-[#6B4226]/75'
                }`}
              >
                {paymentMethod === 'UPI / GPay'
                  ? 'Paid (after Pay Now)'
                  : paymentMethod === 'Cash at Counter'
                    ? 'Payment Pending'
                    : 'Select payment option'}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-base font-semibold text-[#3B2418]">
                Total Amount
              </span>
              <span className="text-2xl font-bold text-[#3B2418] tabular-nums">
                ₹{totalAmount}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full min-h-[48px] px-6 py-3.5 rounded-xl text-sm font-semibold transition-all tabular-nums ${
              !paymentMethod
                ? 'bg-[#3B2418]/80 text-[#FAF4E8] hover:bg-[#3B2418] cursor-pointer'
                : 'bg-[#3B2418] text-[#FAF4E8] hover:bg-[#6B4226] active:scale-[0.98] cursor-pointer'
            } disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {isSubmitting
              ? 'Placing Order...'
              : !paymentMethod
                ? `Place Order · ₹${totalAmount}`
                : paymentMethod === 'UPI / GPay'
                  ? `Proceed to Pay · ₹${totalAmount}`
                  : `Place Order · ₹${totalAmount}`}
          </button>
        </aside>
      </div>
    </form>
  );
};
