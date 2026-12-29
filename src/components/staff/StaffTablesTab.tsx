import React from 'react';
import { QrCode, RotateCcw } from 'lucide-react';
import { Order, TableOverrideMap, TableStatus } from '../../types';
import { SHOP_TABLES, deriveTableStatus } from '../../store/chaqrStore';

interface StaffTablesTabProps {
  orders: Order[];
  tableOverrides: TableOverrideMap;
  onSetTableStatus: (table: string, status: TableStatus | null) => void;
}

const TABLE_STATUS_OPTIONS: TableStatus[] = [
  'Available',
  'Ordering',
  'Preparing',
  'Ready',
];

const STATUS_STYLES: Record<TableStatus, { text: string; dot: string; card: string }> = {
  Available: {
    text: 'text-[#6F8F45]',
    dot: 'bg-[#6F8F45]',
    card: 'border-[#3B2418]/10',
  },
  Ordering: {
    text: 'text-[#3B2418]',
    dot: 'bg-[#3B2418]',
    card: 'border-[#3B2418]/25',
  },
  Preparing: {
    text: 'text-[#B45309]',
    dot: 'bg-[#B45309]',
    card: 'border-[#B45309]/35',
  },
  Ready: {
    text: 'text-[#6F8F45]',
    dot: 'bg-[#6F8F45]',
    card: 'border-[#6F8F45]',
  },
};

export const StaffTablesTab: React.FC<StaffTablesTabProps> = ({
  orders,
  tableOverrides,
  onSetTableStatus,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#3B2418]">
            Shop Tables (01 – 12)
          </h2>
          <p className="text-xs text-[#6B4226]/85">
            Tables update automatically from live orders, or tap a status below to set manually.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SHOP_TABLES.map((table) => {
          const status = deriveTableStatus(table, orders, tableOverrides);
          const isManual = Boolean(tableOverrides[table]);
          const activeOrders = orders.filter(
            (o) => o.tableNumber === table && o.status !== 'Served'
          );
          const style = STATUS_STYLES[status];

          return (
            <section
              key={table}
              className={`bg-white rounded-2xl border p-4 sm:p-5 space-y-4 ${style.card}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F5E9D0] flex items-center justify-center text-[#3B2418]">
                    <QrCode className="w-4 h-4 text-[#6B4226]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#3B2418]">{table}</h3>
                    <p className={`text-xs font-semibold ${style.text}`}>
                      {status}
                      {isManual ? ' · Manual' : ''}
                    </p>
                  </div>
                </div>

                {isManual && (
                  <button
                    type="button"
                    onClick={() => onSetTableStatus(table, null)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#6B4226] hover:text-[#3B2418] cursor-pointer"
                    title="Reset to automatic order status"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Auto</span>
                  </button>
                )}
              </div>

              <div className="text-xs text-[#6B4226] min-h-[20px]">
                {activeOrders.length > 0 ? (
                  <span>
                    Active:{' '}
                    <strong className="text-[#3B2418]">
                      {activeOrders.map((o) => o.orderNumber).join(', ')}
                    </strong>
                  </span>
                ) : (
                  <span>No active orders</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#3B2418]/8">
                {TABLE_STATUS_OPTIONS.map((opt) => {
                  const active = status === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onSetTableStatus(table, opt)}
                      className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#3B2418] text-[#FAF4E8]'
                          : 'bg-[#FAF4E8] text-[#3B2418] hover:bg-[#F5E9D0]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
