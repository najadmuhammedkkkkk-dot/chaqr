import React, { useState } from 'react';
import { ShieldCheck, ArrowLeft, AlertCircle } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';

interface OwnerLoginProps {
  onLoginSuccess: (ownerUser: string) => void;
  onGoToCustomerSite: () => void;
}

export const OwnerLogin: React.FC<OwnerLoginProps> = ({
  onLoginSuccess,
  onGoToCustomerSite,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = identifier.trim().toLowerCase();
    const pass = password.trim();

    if (!user || !pass) {
      setError('Please enter your email/username and password.');
      return;
    }

    const validUser = user === 'owner@chaqr.in' || user === 'owner';
    const validPass = pass === 'owner123';

    if (!validUser || !validPass) {
      setError('Invalid owner credentials. Use the demo credentials below.');
      return;
    }

    setError('');
    onLoginSuccess(user === 'owner' ? 'Shop Owner' : 'owner@chaqr.in');
  };

  const handleFillDemo = () => {
    setIdentifier('owner@chaqr.in');
    setPassword('owner123');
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
            Owner Management Portal
          </p>
          <h1 className="font-display text-2xl font-semibold text-[#3B2418]">
            Owner Sign In
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="owner-email"
              className="block text-xs font-semibold text-[#3B2418]"
            >
              Email / Username
            </label>
            <input
              id="owner-email"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (error) setError('');
              }}
              placeholder="owner@chaqr.in"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm text-[#222222] placeholder:text-[#6B4226]/50 focus:outline-none focus:border-[#6F8F45] focus:ring-2 focus:ring-[#6F8F45]/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="owner-password"
              className="block text-xs font-semibold text-[#3B2418]"
            >
              Password
            </label>
            <input
              id="owner-password"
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
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Login</span>
          </button>
        </form>

        <div className="pt-4 border-t border-[#3B2418]/10 flex items-center justify-between gap-3 text-xs">
          <div className="text-[#6B4226]">
            <p className="font-semibold text-[#3B2418]">Demo Credentials</p>
            <p className="mt-0.5 tabular-nums">owner@chaqr.in · owner123</p>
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
        ChaQR Owner Administration · Full Shop Control
      </footer>
    </div>
  );
};
