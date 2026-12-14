import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Award, Sparkles } from 'lucide-react';
import { ROLL_NUMBER } from '../seed.js';

export function SplashIntro({ isOpen, onComplete }) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;
    if (reduceMotion) {
      onComplete();
      return undefined;
    }
    const timer = setTimeout(() => {
      onComplete();
    }, 2100);
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') onComplete();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, reduceMotion, onComplete]);

  return (
    <AnimatePresence>
      {isOpen && !reduceMotion && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="SkillSwap Opening Animation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center p-6 bg-gradient-to-br from-indigo-950 via-violet-950 to-slate-950 text-white overflow-hidden"
        >
          {/* Animated Ambient Rings */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.6, 1.15, 1.05], opacity: [0, 0.35, 0.2] }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
            className="absolute w-[480px] h-[480px] rounded-full border border-indigo-400/30 bg-indigo-500/10 blur-xl"
          />

          <div className="relative z-10 flex flex-col items-center text-center space-y-5 max-w-md">
            {/* Mandatory Roll Number Badge */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold tracking-wide"
            >
              <Award className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>Roll No: {ROLL_NUMBER}</span>
            </motion.div>

            {/* Logo Pop */}
            <motion.div
              initial={{ scale: 0.4, rotate: -18, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.12 }}
              className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-500 to-teal-400 flex items-center justify-center shadow-2xl shadow-indigo-500/40 ring-4 ring-white/20"
            >
              <Sparkles className="w-10 h-10 text-white" aria-hidden="true" />
            </motion.div>

            {/* Brand Title + Tagline */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.28 }}
              className="space-y-2"
            >
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
                Skill<span className="text-teal-300">Swap</span>
              </h1>
              <p className="text-sm sm:text-base text-indigo-100/90 font-medium">
                “Teach one hour. Learn one hour. Keep every credit.”
              </p>
            </motion.div>

            {/* Loading Bar */}
            <div className="w-56 h-1.5 rounded-full bg-white/15 overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.7, ease: 'easeInOut' }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-teal-300"
              />
            </div>

            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              onClick={onComplete}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            >
              <span>Enter SkillSwap</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
