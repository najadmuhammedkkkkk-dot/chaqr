import React, { useState } from 'react';
import { Lock, ArrowLeft, AlertCircle } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { chaqrDataLayer } from '../../services/chaqrDataLayer';

interface StaffLoginProps {
  onLoginSuccess: (staffUser: string) => void;
  onGoToCustomerSite: () => void;
}

export const StaffLogin: React.FC<StaffLoginProps> = ({
  onLoginSuccess,
  onGoToCustomerSite,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = chaqrDataLayer.authenticateStaff(identifier, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError('');
    onLoginSuccess(result.staff.name || result.staff.email);
  };

  const handleFillDemo = () => {
    setIdentifier('staff@chaqr.in');
    setPassword('chaqr123');
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F5E9D0] flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto pt-4">
        <button
          type="button"
          onClick={onGoToCustomerSite}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-sm font-semibold text-[#6B4226] hover:text-[#3B2418] hover:bg-white/60 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Customer Menu</span>
        </button>
      </div>

      <main className="w-full max-w-md mx-auto my-8 bg-white rounded-3xl border border-[#3B2418]/10 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="flex justify-center">
            <BrandLogo size="lg" />
          </div>
          <p className="text-xs font-semibold text-[#6F8F45]">
            Counter &amp; Kitchen Staff Panel
          </p>
          <h1 className="font-display text-2xl font-semibold text-[#3B2418]">
            Staff Sign In
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="staff-username"
              className="block text-xs font-semibold text-[#3B2418]"
            >
              Username / Email
            </label>
            <input
              id="staff-username"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (error) setError('');
              }}
              placeholder="staff@chaqr.in"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm text-[#222222] placeholder:text-[#6B4226]/50 focus:outline-none focus:border-[#6F8F45] focus:ring-2 focus:ring-[#6F8F45]/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="staff-password"
              className="block text-xs font-semibold text-[#3B2418]"
            >
              Password
            </label>
            <input
              id="staff-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter password"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm text-[#222222] placeholder:text-[#6B4226]/50 focus:outline-none focus:border-[#6F8F45] focus:ring-2 focus:ring-[#6F8F45]/20"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-sm font-semibold hover:bg-[#6B4226] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>Login</span>
          </button>
        </form>

        <div className="pt-4 border-t border-[#3B2418]/10 flex items-center justify-between gap-3 text-xs">
          <div className="text-[#6B4226]">
            <p className="font-semibold text-[#3B2418]">Demo Credentials</p>
            <p className="mt-0.5 tabular-nums">staff@chaqr.in · chaqr123</p>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#F5E9D0] text-[#3B2418] font-semibold hover:bg-[#ebd9b5] transition-colors shrink-0 cursor-pointer"
          >
            Fill Demo
          </button>
        </div>
      </main>

      <footer className="text-center text-xs text-[#6B4226]/80 pb-2">
        ChaQR Staff Operations · Orders, Payments &amp; Stock
      </footer>
    </div>
  );
};
