import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Clock,
  Crown,
  Flame,
  HeartHandshake,
  Medal,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { LEARNING_COURSES } from '../data/learningCourses.js';
import { useStore } from '../store/useStore.js';
import { Avatar } from './Avatar.jsx';

const LEARNING_STORAGE_KEY = 'skillswap_learning_progress_v1';
const CHEERS_STORAGE_KEY = 'skillswap_study_cheers_v1';

const FRIEND_COURSE_BASELINE_MINS = {
  'm-meera': 250,
  'm-diya': 215,
  'm-aarav': 190,
  'm-kabir': 160,
  'm-rohan': 135,
  'm-sana': 110,
};

function formatStudyTime(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

function loadSavedCheers() {
  try {
    const raw = localStorage.getItem(CHEERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getMemberCourseMinutes(memberId) {
  try {
    const raw = localStorage.getItem(LEARNING_STORAGE_KEY);
    if (raw) {
      const all = JSON.parse(raw);
      const memberPref = all?.[memberId];
      if (memberPref?.progressMap) {
        return LEARNING_COURSES.reduce((sum, course) => {
          const pct = memberPref.progressMap[course.id] ?? course.defaultProgress;
          return sum + Math.round((course.durationMinutes * pct) / 100);
        }, 0);
      }
    }
  } catch {
    // Ignore storage errors
  }
  return FRIEND_COURSE_BASELINE_MINS[memberId] ?? 120;
}

export function StudyLeaderboard({ compact = false, onViewFull }) {
  const { members, bookings, offers, selectedMember, addToast } = useStore();
  const reduceMotion = useReducedMotion();

  const [metric, setMetric] = useState('study-time'); // 'study-time' | 'sessions' | 'streak'
  const [cheers, setCheers] = useState(() => loadSavedCheers());

  const offersById = useMemo(() => new Map(offers.map((o) => [o.id, o])), [offers]);

  const rankedFriends = useMemo(() => {
    const rows = members.map((member) => {
      const asLearner = bookings.filter((b) => b.learnerId === member.id);
      const completedLearned = asLearner.filter((b) => b.status === 'Completed');
      const bookedUpcoming = asLearner.filter((b) => b.status === 'Booked');

      const completedSessionMins = completedLearned.reduce(
        (sum, b) => sum + (b.duration || offersById.get(b.offerId)?.duration || 60),
        0
      );
      const scheduledSessionMins = bookedUpcoming.reduce(
        (sum, b) => sum + (b.duration || offersById.get(b.offerId)?.duration || 60),
        0
      );
      const courseMins = getMemberCourseMinutes(member.id);
      const totalStudyMinutes = completedSessionMins + scheduledSessionMins + courseMins;
      const sessionsCount = completedLearned.length + bookedUpcoming.length;
      const streakDays = Math.max(
        2,
        3 + completedLearned.length + Math.floor(courseMins / 90)
      );

      return {
        member,
        completedSessionMins,
        scheduledSessionMins,
        courseMins,
        totalStudyMinutes,
        sessionsCount,
        streakDays,
        isYou: member.id === selectedMember.id,
      };
    });

    if (metric === 'sessions') {
      return rows.sort(
        (a, b) =>
          b.sessionsCount - a.sessionsCount ||
          b.totalStudyMinutes - a.totalStudyMinutes
      );
    }
    if (metric === 'streak') {
      return rows.sort(
        (a, b) =>
          b.streakDays - a.streakDays ||
          b.totalStudyMinutes - a.totalStudyMinutes
      );
    }
    return rows.sort(
      (a, b) =>
        b.totalStudyMinutes - a.totalStudyMinutes ||
        b.sessionsCount - a.sessionsCount
    );
  }, [members, bookings, offersById, selectedMember.id, metric]);

  const yourIndex = rankedFriends.findIndex((r) => r.isYou);
  const yourRow = rankedFriends[yourIndex];
  const topRow = rankedFriends[0];
  const maxMinutes = Math.max(...rankedFriends.map((r) => r.totalStudyMinutes), 60);

  const handleCheer = (friend) => {
    const next = {
      ...cheers,
      [friend.id]: (cheers[friend.id] || 0) + 1,
    };
    setCheers(next);
    try {
      localStorage.setItem(CHEERS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
    addToast('success', `Sent a study cheer to ${friend.name.split(' ')[0]}!`);
  };

  const displayRows = compact ? rankedFriends.slice(0, 3) : rankedFriends;

  return (
    <section
      aria-label="Friends Study Leaderboard"
      className="rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-sm">
            <Trophy className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <span>Friends Study Leaderboard</span>
              {yourIndex >= 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  Your Rank: #{yourIndex + 1} of {rankedFriends.length}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {yourIndex === 0
                ? 'You are leading the study group right now!'
                : yourRow && topRow
                ? `${formatStudyTime(
                    Math.max(0, topRow.totalStudyMinutes - yourRow.totalStudyMinutes)
                  )} behind ${topRow.member.name.split(' ')[0]} (#1)`
                : 'See how much time you and your friends study'}
            </p>
          </div>
        </div>

        {compact && onViewFull ? (
          <button
            type="button"
            onClick={onViewFull}
            className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline self-start sm:self-center"
          >
            View All {rankedFriends.length} Friends →
          </button>
        ) : (
          <div
            role="group"
            aria-label="Sort leaderboard by"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-purple-50/80 dark:bg-slate-800 border border-purple-100 dark:border-slate-700 self-start sm:self-auto"
          >
            {[
              { id: 'study-time', label: 'Study Time' },
              { id: 'sessions', label: 'Sessions' },
              { id: 'streak', label: 'Streak' },
            ].map((tab) => {
              const active = metric === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMetric(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    active
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-purple-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Friend Rankings List */}
      <div className="space-y-2.5">
        {displayRows.map((row, idx) => {
          const rankNumber = rankedFriends.findIndex((r) => r.member.id === row.member.id) + 1;
          const pct = Math.max(10, Math.round((row.totalStudyMinutes / maxMinutes) * 100));
          const cheerCount = cheers[row.member.id] || 0;

          return (
            <motion.div
              key={row.member.id}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              className={`rounded-2xl border p-3.5 sm:p-4 transition-all ${
                row.isYou
                  ? 'bg-purple-50/85 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700 ring-2 ring-purple-500/20'
                  : 'bg-slate-50/75 dark:bg-slate-800/45 border-slate-200/70 dark:border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Rank Medal */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold border shrink-0 ${
                      rankNumber === 1
                        ? 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-700'
                        : rankNumber === 2
                        ? 'bg-slate-200/80 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600'
                        : rankNumber === 3
                        ? 'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-700'
                        : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {rankNumber === 1 ? (
                      <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    ) : rankNumber <= 3 ? (
                      <Medal className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      `#${rankNumber}`
                    )}
                  </div>

                  <Avatar
                    name={row.member.name}
                    color={row.member.avatarColor}
                    size="sm"
                  />

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {row.member.name}
                      </span>
                      {row.isYou && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-600 text-white">
                          YOU
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        <Flame className="w-3 h-3" aria-hidden="true" />
                        {row.streakDays}d streak
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                      <span>{formatStudyTime(row.courseMins)} courses</span>
                      <span>•</span>
                      <span>
                        {formatStudyTime(row.completedSessionMins + row.scheduledSessionMins)} peer
                        sessions ({row.sessionsCount})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Metrics + Cheer Button */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="text-left sm:text-right">
                    <div className="inline-flex items-center gap-1 font-display font-extrabold text-sm sm:text-base text-purple-700 dark:text-purple-300">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                      <span>{formatStudyTime(row.totalStudyMinutes)}</span>
                    </div>
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Total Studied
                    </div>
                  </div>

                  {!row.isYou && (
                    <motion.button
                      type="button"
                      whileTap={reduceMotion ? undefined : { scale: 0.9 }}
                      onClick={() => handleCheer(row.member)}
                      aria-label={`Cheer ${row.member.name}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 text-xs font-bold transition-colors"
                    >
                      <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cheer</span>
                      {cheerCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-purple-100 dark:bg-purple-900 text-[10px]">
                          {cheerCount}
                        </span>
                      )}
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Relative Study Progress Bar */}
              <div className="mt-2.5 w-full h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                <motion.div
                  initial={reduceMotion ? false : { width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    row.isYou
                      ? 'bg-gradient-to-r from-purple-600 via-violet-500 to-indigo-500'
                      : rankNumber === 1
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                      : 'bg-gradient-to-r from-indigo-400 to-teal-400'
                  }`}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Show your own rank below if compact and you are outside top 3 */}
      {compact && yourRow && yourIndex >= 3 && (
        <div className="pt-2 border-t border-purple-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-purple-700 dark:text-purple-300">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            You are currently #{yourIndex + 1} with {formatStudyTime(yourRow.totalStudyMinutes)} studied
          </span>
          {onViewFull && (
            <button
              type="button"
              onClick={onViewFull}
              className="font-bold underline"
            >
              See full standings
            </button>
          )}
        </div>
      )}
    </section>
  );
}
