import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ExternalLink, Copy, Check, Download, Printer } from 'lucide-react';
import { ALLOWED_TABLE_CODES, getTableQrPath } from '../../store/chaqrStore';

interface OwnerQrTablesTabProps {
  onOpenTableQr: (code: string) => void;
}

export const OwnerQrTablesTab: React.FC<OwnerQrTablesTabProps> = ({
  onOpenTableQr,
}) => {
  const [qrImages, setQrImages] = useState<Record<string, string>>({});
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const baseOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    let active = true;

    const generateAll = async () => {
      const entries = await Promise.all(
        ALLOWED_TABLE_CODES.map(async (code) => {
          const url = `${baseOrigin}${getTableQrPath(code)}`;
          const dataUrl = await QRCode.toDataURL(url, {
            width: 320,
            margin: 2,
            color: {
              dark: '#3B2418',
              light: '#FFFFFF',
            },
            errorCorrectionLevel: 'M',
          });
          return [code, dataUrl] as const;
        })
      );

      if (active) {
        setQrImages(Object.fromEntries(entries));
      }
    };

    generateAll();
    return () => {
      active = false;
    };
  }, [baseOrigin]);

  const handleCopy = async (code: string) => {
    const fullUrl = `${baseOrigin}${getTableQrPath(code)}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 1500);
    } catch {
      // Fallback: ignore if clipboard permission blocked
    }
  };

  const handleDownload = (code: string) => {
    const qrSrc = qrImages[code];
    if (!qrSrc) return;

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Warm Cream card frame
      ctx.fillStyle = '#F5E9D0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // White QR container
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(32, 88, 336, 336);

      // Header text
      ctx.fillStyle = '#3B2418';
      ctx.font = 'bold 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`ChaQR · Table ${code}`, 200, 56);

      ctx.drawImage(img, 48, 104, 304, 304);

      ctx.fillStyle = '#6B4226';
      ctx.font = '600 16px sans-serif';
      ctx.fillText('Scan. Order. Enjoy.', 200, 454);

      const link = document.createElement('a');
      link.download = `chaqr-table-${code}-qr.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = qrSrc;
  };

  const handlePrintAll = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#3B2418]">
            QR Tables (01 – 12)
          </h2>
          <p className="text-xs text-[#6B4226]/85">
            Unique scannable QR code and URL for each table. Customers scan to order automatically without login.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrintAll}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#3B2418]/15 text-xs font-semibold text-[#3B2418] hover:bg-[#FAF4E8] transition-colors cursor-pointer whitespace-nowrap shrink-0 print:hidden"
        >
          <Printer className="w-4 h-4 text-[#6F8F45]" aria-hidden="true" />
          <span>Print QR Sheet</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {ALLOWED_TABLE_CODES.map((code) => {
          const tableLabel = `Table ${code}`;
          const qrPath = getTableQrPath(code);
          const qrSrc = qrImages[code];
          const isCopied = copiedCode === code;

          return (
            <section
              key={code}
              className="bg-white rounded-2xl border border-[#3B2418]/10 p-4 flex flex-col items-center text-center space-y-3 break-inside-avoid"
            >
              <div className="w-full flex items-baseline justify-between border-b border-[#3B2418]/8 pb-2">
                <h3 className="font-display text-lg font-semibold text-[#3B2418]">
                  {tableLabel}
                </h3>
                <span className="text-[11px] font-mono text-[#6B4226]">
                  {qrPath}
                </span>
              </div>

              <div className="w-40 h-40 rounded-xl bg-[#FAF4E8] border border-[#3B2418]/8 flex items-center justify-center p-2">
                {qrSrc ? (
                  <img
                    src={qrSrc}
                    alt={`QR code for ${tableLabel}`}
                    className="w-full h-full object-contain rounded-lg"
                  />
                ) : (
                  <span className="text-xs text-[#6B4226]/70">Generating...</span>
                )}
              </div>

              <div className="w-full grid grid-cols-3 gap-1.5 pt-1 print:hidden">
                <button
                  type="button"
                  onClick={() => onOpenTableQr(code)}
                  className="min-h-[38px] px-2 py-1.5 rounded-lg bg-[#3B2418] text-[#FAF4E8] text-[11px] font-semibold hover:bg-[#6B4226] inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Open QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(code)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-lg text-[11px] font-semibold border inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                    isCopied
                      ? 'bg-[#6F8F45] text-white border-[#6F8F45]'
                      : 'bg-[#FAF4E8] text-[#3B2418] border-[#3B2418]/15 hover:border-[#6F8F45]'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleDownload(code)}
                  className="min-h-[38px] px-2 py-1.5 rounded-lg bg-[#FAF4E8] text-[#3B2418] border border-[#3B2418]/15 hover:border-[#6F8F45] text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Download</span>
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
