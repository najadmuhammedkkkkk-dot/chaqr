import React, { useEffect } from 'react';
import { QrCode, X, Check } from 'lucide-react';

interface TableModalProps {
  isOpen: boolean;
  currentTable: string;
  onSelectTable: (table: string) => void;
  onClose: () => void;
}

const TABLES = [
  'Table 01',
  'Table 02',
  'Table 03',
  'Table 04',
  'Table 05',
  'Table 06',
  'Table 07',
  'Table 08',
  'Table 09',
  'Table 10',
  'Table 11',
  'Table 12',
];

export const TableModal: React.FC<TableModalProps> = ({
  isOpen,
  currentTable,
  onSelectTable,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#222222]/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#3B2418]/10 shadow-xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5E9D0] flex items-center justify-center text-[#3B2418]">
              <QrCode className="w-5 h-5 text-[#6F8F45]" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="table-modal-title"
                className="font-display text-xl font-semibold text-[#3B2418]"
              >
                QR Table Detection
              </h2>
              <p className="text-xs text-[#6B4226]/80">
                Active table detected from your table QR code
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close table dialog"
            className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#3B2418] hover:bg-[#F5E9D0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#6B4226] leading-relaxed">
          Currently ordering for <span className="font-semibold text-[#3B2418]">{currentTable}</span>. You can switch tables below to preview how ChaQR assigns orders per table.
        </p>

        <div className="grid grid-cols-3 gap-2.5">
          {TABLES.map((table) => {
            const active = table === currentTable;
            return (
              <button
                key={table}
                type="button"
                onClick={() => {
                  onSelectTable(table);
                  onClose();
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#6F8F45] text-white'
                    : 'bg-[#FAF4E8] text-[#3B2418] border border-[#3B2418]/12 hover:border-[#6F8F45]'
                }`}
              >
                {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                <span>{table}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
