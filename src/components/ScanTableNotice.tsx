import React from 'react';
import { QrCode, AlertTriangle, ArrowRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface ScanTableNoticeProps {
  reason: 'missing' | 'invalid';
  rawValue?: string;
  onOpenDemoQr: (code: string) => void;
}

export const ScanTableNotice: React.FC<ScanTableNoticeProps> = ({
  reason,
  rawValue,
  onOpenDemoQr,
}) => {
  return (
    <div className="max-w-lg mx-auto py-8 sm:py-14">
      <section className="bg-white rounded-3xl border border-[#3B2418]/10 shadow-sm p-7 sm:p-10 text-center space-y-6">
        <div className="flex justify-center">
          <BrandLogo size="lg" />
        </div>

        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
            reason === 'invalid'
              ? 'bg-[#FEF3C7] text-[#B45309]'
              : 'bg-[#F5E9D0] text-[#3B2418]'
          }`}
        >
          {reason === 'invalid' ? (
            <AlertTriangle className="w-8 h-8" aria-hidden="true" />
          ) : (
            <QrCode className="w-8 h-8 text-[#6F8F45]" aria-hidden="true" />
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#6F8F45]">
            Scan. Order. Enjoy.
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#3B2418]">
            {reason === 'invalid'
              ? 'Invalid Table QR Code'
              : 'Please Scan Your Table QR Code'}
          </h1>
          <p className="text-sm text-[#6B4226]/90 leading-relaxed max-w-sm mx-auto">
            {reason === 'invalid' ? (
              <>
                The table code{' '}
                <strong className="text-[#3B2418]">{rawValue}</strong> is not a
                valid table (Tables 01–12). Please scan the QR sticker placed on
                your table to order.
              </>
            ) : (
              'Point your phone camera at the QR code on your ChaQR table to automatically detect your table and open today’s menu.'
            )}
          </p>
        </div>

        {/* Preview-friendly shortcut to test a scanned table QR without leaving preview */}
        <div className="pt-4 border-t border-[#3B2418]/10 space-y-2.5">
          <p className="text-xs text-[#6B4226]/75">
            Testing in preview? Simulate scanning a table QR code:
          </p>
          <button
            type="button"
            onClick={() => onOpenDemoQr('04')}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold hover:bg-[#6B4226] transition-colors cursor-pointer"
          >
            <span>Open Table 04 QR (/?table=04)</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
