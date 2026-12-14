import React from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import { ROLL_NUMBER } from '../seed.js';

export function RollNumberBanner() {
  return (
    <div
      role="banner"
      aria-label="Submission Identification"
      className="fixed top-0 inset-x-0 z-50 h-9 bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 text-white shadow-sm"
    >
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between text-xs sm:text-sm font-medium">
        <div className="flex items-center gap-2 truncate">
          <Award className="w-4 h-4 shrink-0 text-amber-200" aria-hidden="true" />
          <span className="font-bold tracking-wide bg-white/15 px-2.5 py-0.5 rounded-full border border-white/25">
            Roll No: {ROLL_NUMBER}
          </span>
          <span className="hidden sm:inline text-white/90 truncate">
            SkillSwap — Peer Skill Exchange &amp; Time-Credit Platform
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-white/90 shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" aria-hidden="true" />
          <span className="hidden xs:inline">100% Local Engine • Zero Backend</span>
          <span className="xs:hidden">Local Ledger</span>
        </div>
      </div>
    </div>
  );
}
