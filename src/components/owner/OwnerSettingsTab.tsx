import React, { useEffect, useState } from 'react';
import { Check, AlertCircle } from 'lucide-react';
import { ShopSettings } from '../../types';

interface OwnerSettingsTabProps {
  settings: ShopSettings;
  onSaveSettings: (next: ShopSettings) => void;
}

export const OwnerSettingsTab: React.FC<OwnerSettingsTabProps> = ({
  settings,
  onSaveSettings,
}) => {
  const [form, setForm] = useState<ShopSettings>(settings);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.shopName.trim()) {
      setError('Please enter a shop name.');
      return;
    }
    setError('');
    onSaveSettings({
      ...form,
      shopName: form.shopName.trim(),
      tagline: form.tagline.trim() || 'Scan. Order. Enjoy.',
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-[#3B2418]">
          Shop Settings
        </h2>
        <p className="text-xs text-[#6B4226]/85">
          Manage store identity, UPI payment display, and table ordering availability.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#3B2418]/10 p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#3B2418]">
              Shop Name
            </label>
            <input
              type="text"
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#3B2418]">
              Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#3B2418]">
              Merchant UPI ID (Demo)
            </label>
            <input
              type="text"
              value={form.upiHandle}
              onChange={(e) => setForm({ ...form, upiHandle: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#3B2418]">
              Default Prep Time
            </label>
            <input
              type="text"
              value={form.defaultPrepMinutes}
              onChange={(e) =>
                setForm({ ...form, defaultPrepMinutes: e.target.value })
              }
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#3B2418]/10">
          <div>
            <p className="text-sm font-semibold text-[#3B2418]">
              Accepting Table QR Orders
            </p>
            <p className="text-xs text-[#6B4226]/80">
              Allow customers seated at Tables 01–12 to submit new orders
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.acceptingOrders}
            onClick={() =>
              setForm({ ...form, acceptingOrders: !form.acceptingOrders })
            }
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              form.acceptingOrders
                ? 'bg-[#6F8F45] text-white'
                : 'bg-[#E5E0D5] text-[#6B7280]'
            }`}
          >
            {form.acceptingOrders ? 'Enabled' : 'Paused'}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6F8F45]">
              <Check className="w-4 h-4" aria-hidden="true" />
              Settings saved
            </span>
          )}
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-sm font-semibold hover:bg-[#6B4226] transition-colors cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};
