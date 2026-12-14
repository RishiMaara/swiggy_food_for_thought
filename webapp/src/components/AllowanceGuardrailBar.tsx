import { ChevronDown, ChevronUp, RotateCcw, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import { useState } from 'react';
import type { WalletState } from '../types/campus';

interface AllowanceGuardrailBarProps {
  wallet: WalletState;
  onBudgetChange: (v: number) => void;
  onDayChange: (d: number) => void;
  onResetWallet: () => void;
  monthEndStretch: boolean;
}

export function AllowanceGuardrailBar({
  wallet,
  onBudgetChange,
  onDayChange,
  onResetWallet,
  monthEndStretch,
}: AllowanceGuardrailBarProps) {
  const [ledgerOpen, setLedgerOpen] = useState(false);

  const daysLeft = Math.max(1, 30 - wallet.dayOfMonth + 1);
  const remaining = Math.max(120, wallet.monthlyBudget - wallet.spentAmount);
  const safeDailyCap = Math.round(remaining / daysLeft);

  return (
    <div
      className={`rounded-2xl border px-4 py-3 transition-colors ${
        monthEndStretch
          ? 'border-amber-300 bg-gradient-to-r from-amber-50 via-orange-50 to-white'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              monthEndStretch
                ? 'bg-amber-500 text-white'
                : 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200'
            }`}
          >
            <Wallet className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Persistent Allowance Ledger
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <ShieldCheck className="h-3 w-3" />
                Saved ₹{wallet.totalSaved} via CampusSync
              </span>
              {monthEndStretch && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                  <Sparkles className="h-3 w-3" />
                  Month-End Stretch Mode Auto-ON
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Spent:{' '}
              <strong className="text-slate-800">₹{wallet.spentAmount.toLocaleString('en-IN')}</strong>{' '}
              • Remaining:{' '}
              <strong className="text-[#171A29]">₹{remaining.toLocaleString('en-IN')}</strong>{' '}
              for {daysLeft} days • Safe meal cap:{' '}
              <strong className="text-[#FC8019]">₹{safeDailyCap}/day</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-slate-500">
              Budget: <strong className="text-slate-800">₹{wallet.monthlyBudget}</strong>
            </span>
            <input
              type="range"
              min={2000}
              max={7000}
              step={250}
              value={wallet.monthlyBudget}
              onChange={(e) => onBudgetChange(Number(e.target.value))}
              className="h-1.5 w-32 cursor-pointer accent-[#FC8019]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-slate-500">
              Day:{' '}
              <strong className={wallet.dayOfMonth >= 18 ? 'text-amber-600' : 'text-slate-800'}>
                {wallet.dayOfMonth}/30
              </strong>
            </span>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={wallet.dayOfMonth}
              onChange={(e) => onDayChange(Number(e.target.value))}
              className="h-1.5 w-32 cursor-pointer accent-[#FC8019]"
            />
          </label>

          <button
            onClick={() => setLedgerOpen((o) => !o)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            History ({wallet.transactions.length})
            {ledgerOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {ledgerOpen && (
        <div className="mt-3 border-t border-slate-200/80 pt-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Recent CampusSync Orders &amp; Bookings
            </span>
            <button
              onClick={onResetWallet}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#FC8019] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset Demo Balance
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {wallet.transactions.slice(0, 6).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs ring-1 ring-slate-200/60"
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate font-bold text-[#171A29]">{tx.title}</div>
                  <div className="text-[10px] text-slate-500">
                    {new Date(tx.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-extrabold text-[#171A29]">₹{tx.amount}</div>
                  <div className="text-[10px] font-bold text-emerald-600">Saved ₹{tx.saved}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
