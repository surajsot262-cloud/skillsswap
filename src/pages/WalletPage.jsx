import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  Download,
  ReceiptText,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { INITIAL_CREDITS } from '../seed.js';
import { useStore } from '../store/useStore.js';
import { exportLedgerCsv, formatDateTime } from '../utils/format.js';
import { CreditCoin3D } from '../components/CreditCoin3D.jsx';

function AnimatedBalance({ target }) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(target);
      return;
    }
    const start = display;
    const diff = target - start;
    if (diff === 0) return;

    const duration = 420;
    const startTime = performance.now();
    let rafId = null;

    const tick = (nowTime) => {
      const elapsed = nowTime - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, reduceMotion]);

  return <span>{display}</span>;
}

const TYPE_META = {
  booking: {
    label: 'Booking',
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    icon: ArrowUpRight,
  },
  refund: {
    label: 'Refund',
    badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    icon: RefreshCw,
  },
  earning: {
    label: 'Earning',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    icon: ArrowDownLeft,
  },
};

export function WalletPage() {
  const { selectedMember, reconcileMember } = useStore();
  const reduceMotion = useReducedMotion();
  const reconciliation = reconcileMember(selectedMember.id);

  // Compute running balance chronologically, then present newest first
  const ledgerRows = useMemo(() => {
    let running = INITIAL_CREDITS;
    const withRunning = selectedMember.ledger.map((entry) => {
      running += Number(entry.amount || 0);
      return {
        ...entry,
        runningBalance: running,
      };
    });
    return withRunning.reverse();
  }, [selectedMember.ledger]);

  return (
    <div className="space-y-6">
      {/* Wallet Hero Card */}
      <motion.section
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 text-white p-6 sm:p-8 shadow-lg"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-white/80">
              {selectedMember.name} • Credit Wallet
            </div>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight">
                <AnimatedBalance target={selectedMember.balance} />
              </span>
              <span className="text-lg font-semibold text-white/90 inline-flex items-center gap-1.5">
                <Coins className="w-5 h-5 text-amber-300" aria-hidden="true" />
                credits available
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white/85">
              Starting grant: {INITIAL_CREDITS} credits • Ledger net sum:{' '}
              {reconciliation.ledgerSum >= 0
                ? `+${reconciliation.ledgerSum}`
                : reconciliation.ledgerSum}{' '}
              credits
            </p>
          </div>

          <div className="flex items-center gap-5 flex-wrap">
            <CreditCoin3D balance={selectedMember.balance} />

            <div className="flex flex-col items-start sm:items-end gap-3">
            {reconciliation.ok ? (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/25 border border-emerald-200/40 text-white text-sm font-bold backdrop-blur-sm">
                <ShieldCheck className="w-5 h-5 text-emerald-200" aria-hidden="true" />
                <span>Ledger verified ✓</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-rose-600 border border-rose-200 text-white text-sm font-bold">
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
                <span>Ledger mismatch (expected {reconciliation.expected})</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => exportLedgerCsv(selectedMember.name, ledgerRows)}
              disabled={ledgerRows.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-700 font-bold text-sm shadow-sm hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export Ledger as CSV</span>
            </button>
            </div>
          </div>
        </div>
      </motion.section>
      <section
        aria-label="Transaction Ledger"
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Transaction Ledger
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Every booking, refund, and mentor earning is recorded immutably.
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {ledgerRows.length} {ledgerRows.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {ledgerRows.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <ReceiptText className="w-7 h-7" aria-hidden="true" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              No transactions yet
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Book a session in the Marketplace or complete a teaching session on Mentor Desk to
              see ledger entries here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 sm:px-6">Date</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Session &amp; Booking ID</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 sm:px-6 text-right">Running Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {ledgerRows.map((row, idx) => {
                  const meta = TYPE_META[row.type] || TYPE_META.booking;
                  const TypeIcon = meta.icon;
                  const isPositive = row.amount > 0;
                  const isNegative = row.amount < 0;

                  return (
                    <motion.tr
                      key={row.id}
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -8 }}
                      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.25) }}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                        {formatDateTime(row.date)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badge}`}
                        >
                          <TypeIcon className="w-3 h-3" aria-hidden="true" />
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 min-w-[220px]">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {row.skillTitle || row.note}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                          {row.bookingId && (
                            <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                              {row.bookingId}
                            </span>
                          )}
                          {row.note && <span>• {row.note}</span>}
                        </div>
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-extrabold whitespace-nowrap ${
                          isPositive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : isNegative
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isPositive ? `+${row.amount}` : row.amount} cr
                      </td>
                      <td className="py-3.5 px-4 sm:px-6 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {row.runningBalance} cr
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
