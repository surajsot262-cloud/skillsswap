import React from 'react';
import { AlertTriangle, Coins } from 'lucide-react';
import { getRefundPreview } from '../engine.js';
import { useStore } from '../store/useStore.js';
import { formatDateTime } from '../utils/format.js';
import { Modal } from './Modal.jsx';

export function CancelModal({ booking, offerTitle, isOpen, onClose }) {
  const { now, cancelBooking } = useStore();

  if (!booking) return null;

  const preview = getRefundPreview(booking, now);

  const handleConfirm = () => {
    const res = cancelBooking(booking.id);
    if (res.ok) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cancel Booking"
      subtitle={`Booking ID: ${booking.id}`}
    >
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
          <div className="font-bold text-slate-900 dark:text-white">{offerTitle}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Scheduled for {formatDateTime(booking.startISO)} • Original cost: {booking.cost}{' '}
            {booking.cost === 1 ? 'credit' : 'credits'}
          </div>
        </div>

        <div
          className={`flex items-start gap-3 p-4 rounded-2xl border ${
            preview.isFullRefund
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
              : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100'
          }`}
        >
          {preview.isFullRefund ? (
            <Coins className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          )}
          <div className="text-sm space-y-1">
            <div className="font-bold">{preview.previewText}</div>
            <p className="text-xs opacity-85">
              Policy: Cancellations ≥ 2 hours before start receive a 100% refund. Cancellations
              under 2 hours receive 50% rounded down. The slot will reopen for other peers.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Keep Session
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition-colors"
          >
            Confirm Cancellation
          </button>
        </div>
      </div>
    </Modal>
  );
}
