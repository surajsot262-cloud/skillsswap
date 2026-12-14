import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, Bot, Coins, Users, Zap } from 'lucide-react';
import { useStore } from '../store/useStore.js';
import { PeerInteractionStage } from './PeerInteractionStage.jsx';
import { RobotBuddy3D } from './RobotBuddy3D.jsx';

export function Hero({ onExplore }) {
  const { members, offers } = useStore();
  const [heroWidget, setHeroWidget] = useState('robot'); // 'robot' | 'swap'
  const reduceMotion = useReducedMotion();

  const totalCredits = members.reduce((sum, m) => sum + m.balance, 0);

  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70 bg-gradient-to-br from-indigo-50/90 via-white to-teal-50/80 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/40">
      {/* Subtle decorative orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-violet-400/15 blur-3xl dark:bg-violet-600/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-400/15 blur-3xl dark:bg-teal-500/10"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100/80 dark:bg-indigo-950/80 border border-indigo-200/80 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Peer-to-Peer Time-Credit Economy
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Trade skills, not money.{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 bg-clip-text text-transparent">
                Learn anything from peers.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl font-medium">
              “Teach one hour. Learn one hour. Keep every credit.” Every booking,
              refund, and payout is tracked in a verifiable local ledger.
            </p>

            {/* 3 Stat Chips + CTA */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <motion.div
                whileHover={reduceMotion ? undefined : { y: -2 }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                <Users className="w-4 h-4 text-indigo-500" aria-hidden="true" />
                <span>{members.length} Active Peers</span>
              </motion.div>

              <motion.div
                whileHover={reduceMotion ? undefined : { y: -2 }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                <BookOpen className="w-4 h-4 text-violet-500" aria-hidden="true" />
                <span>{offers.length} Skill Offers</span>
              </motion.div>

              <motion.div
                whileHover={reduceMotion ? undefined : { y: -2 }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                <Coins className="w-4 h-4 text-amber-500" aria-hidden="true" />
                <span>{totalCredits} Credits in Circulation</span>
              </motion.div>

              <motion.button
                type="button"
                whileHover={reduceMotion ? undefined : { scale: 1.03 }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                onClick={onExplore}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 text-white text-sm font-bold shadow-md shadow-indigo-500/25 hover:brightness-110 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <span>Explore Marketplace</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>
          </motion.div>

          {/* Interactive 3D Robot Model & Mentor-Student Swap Stage */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex items-center justify-end gap-1">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
                <button
                  type="button"
                  onClick={() => setHeroWidget('robot')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    heroWidget === 'robot'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                  3D Robot
                </button>
                <button
                  type="button"
                  onClick={() => setHeroWidget('swap')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    heroWidget === 'swap'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                  Swap Preview
                </button>
              </div>
            </div>

            {heroWidget === 'robot' ? <RobotBuddy3D /> : <PeerInteractionStage />}
          </div>
        </div>
      </div>
    </section>
  );
}
