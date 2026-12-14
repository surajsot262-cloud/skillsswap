import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useStore } from '../store/useStore.js';
import { Modal } from './Modal.jsx';

export function ResetModal({ isOpen, onClose }) {
  const { resetDemo } = useStore();

  const handleConfirm = () => {
    resetDemo();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reset Demo Data?"
      subtitle="Restores fresh seed offers, bookings, and ledgers relative to right now."
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          This will clear any bookings, ratings, and custom offers you created in{' '}
          <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs">
            localStorage
          </code>{' '}
          and regenerate all 17 offers and test bookings anchored to the current clock.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Yes, Reset Demo</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
