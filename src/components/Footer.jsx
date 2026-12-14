import React from 'react';
import { FlaskConical, PlayCircle } from 'lucide-react';
import { ROLL_NUMBER } from '../seed.js';

export function Footer({ onOpenSelfTests, onReplayIntro }) {
  return (
    <footer className="relative z-10 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md pb-20 md:pb-6 pt-6 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <span className="font-bold text-slate-800 dark:text-slate-200">
            SkillSwap
          </span>
          <span>•</span>
          <span>Teach one hour. Learn one hour. Keep every credit.</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSelfTests}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Self-Test Suite (14)</span>
          </button>
          <span className="font-bold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800">
            Roll No: {ROLL_NUMBER}
          </span>
        </div>
      </div>
    </footer>
  );
}
