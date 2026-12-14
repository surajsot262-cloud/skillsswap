import React, { useEffect, useState } from 'react';
import { Focus, Lock, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useStore } from '../store/useStore.js';

export function FocusBanner() {
  const { focusMode, toggleFocusMode } = useStore();
  const [presetMins, setPresetMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || !focusMode) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, focusMode]);

  if (!focusMode) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const selectPreset = (m) => {
    setRunning(false);
    setPresetMins(m);
    setSecondsLeft(m * 60);
  };

  return (
    <div
      role="region"
      aria-label="Focus Mode Controls"
      className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5 text-amber-950 dark:text-amber-100">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <Focus className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-extrabold flex items-center gap-2">
              <span>Focus Mode Active — Limited Interaction</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-200/70 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                <Lock className="w-3 h-3" aria-hidden="true" />
                Marketplace &amp; Switcher Locked
              </span>
            </div>
            <p className="text-xs text-amber-800/90 dark:text-amber-200/80">
              Distractions are hidden so you can concentrate on your Learning Dashboard,
              My Sessions, and Gemini AI Doubt Chatbox.
            </p>
          </div>
        </div>

        {/* Built-in Study Timer + Exit */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 rounded-xl p-1">
            {[25, 30, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => selectPreset(m)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  presetMins === m
                    ? 'bg-amber-500 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 font-mono text-sm font-extrabold text-slate-900 dark:text-white">
            <span>
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              aria-label={running ? 'Pause focus timer' : 'Start focus timer'}
              className="p-1 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-slate-800"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(presetMins * 60);
              }}
              aria-label="Reset focus timer"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleFocusMode}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            Exit Focus
          </button>
        </div>
      </div>
    </div>
  );
}
