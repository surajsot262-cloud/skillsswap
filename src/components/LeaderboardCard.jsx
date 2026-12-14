import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, Coins, Trophy } from 'lucide-react';
import { useStore } from '../store/useStore.js';
import { Avatar } from './Avatar.jsx';

const MEDAL_STYLES = [
  'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700',
  'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600',
  'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-700',
];

export function LeaderboardCard() {
  const { members, bookings } = useStore();
  const reduceMotion = useReducedMotion();

  const rankings = useMemo(() => {
    return members
      .map((m) => {
        const completedTaught = bookings.filter(
          (b) => b.mentorId === m.id && b.status === 'Completed'
        );
        const creditsEarned = completedTaught.reduce((sum, b) => sum + b.cost, 0);
        return {
          member: m,
          sessionsTaught: completedTaught.length,
          creditsEarned,
        };
      })
      .sort(
        (a, b) =>
          b.sessionsTaught - a.sessionsTaught ||
          b.creditsEarned - a.creditsEarned ||
          a.member.name.localeCompare(b.member.name)
      );
  }, [members, bookings]);

  return (
    <section
      aria-label="Top Mentors Leaderboard"
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Trophy className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Mentor Leaderboard
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ranked by completed teaching sessions
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {rankings.map((row, idx) => {
          const medal = idx < 3 ? ['🥇', '🥈', '🥉'][idx] : `#${idx + 1}`;
          return (
            <motion.div
              key={row.member.id}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.05 }}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold border shrink-0 ${
                    idx < 3
                      ? MEDAL_STYLES[idx]
                      : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {medal}
                </span>
                <Avatar
                  name={row.member.name}
                  color={row.member.avatarColor}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {row.member.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Award className="w-3 h-3 text-indigo-500" aria-hidden="true" />
                    <span>
                      {row.sessionsTaught} {row.sessionsTaught === 1 ? 'session' : 'sessions'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold shrink-0">
                <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                <span>+{row.creditsEarned}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
