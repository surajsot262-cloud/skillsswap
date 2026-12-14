import React, { useEffect, useState } from 'react';
import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { runSelfTests } from '../utils/selfTests.js';
import { Modal } from './Modal.jsx';

export function SelfTestModal({ isOpen, onClose }) {
  const [results, setResults] = useState([]);

  const execute = () => {
    setResults(runSelfTests());
  };

  useEffect(() => {
    if (isOpen) {
      execute();
    }
  }, [isOpen]);

  const passedCount = results.filter((r) => r.passed).length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-2xl"
      title="Engine Self-Test Checklist (14 Scenarios)"
      subtitle="Executed live against pure rules in src/engine.js"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            Result:{' '}
            <span
              className={
                passedCount === results.length
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }
            >
              {passedCount} / {results.length} Passed
            </span>
          </div>
          <button
            type="button"
            onClick={execute}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Re-run Suite</span>
          </button>
        </div>

        <ul className="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
          {results.map((r) => (
            <li
              key={r.id}
              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs sm:text-sm ${
                r.passed
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900 text-slate-800 dark:text-slate-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
              }`}
            >
              {r.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-semibold">
                  #{r.id}: {r.title}
                </div>
                {r.error && <div className="text-xs text-rose-600 mt-0.5">{r.error}</div>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
