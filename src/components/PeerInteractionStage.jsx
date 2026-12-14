import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Calculator,
  Code2,
  Coins,
  GraduationCap,
  Music,
  Palette,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';
import { useStore } from '../store/useStore.js';

const SKILL_TOPICS = [
  { id: 'code', label: 'React', icon: Code2, color: '#6366f1', bubble: 'Hooks & state!' },
  { id: 'design', label: 'Figma', icon: Palette, color: '#ec4899', bubble: 'Auto-layout!' },
  { id: 'music', label: 'Guitar', icon: Music, color: '#10b981', bubble: 'Chord ear training!' },
  { id: 'math', label: 'Calculus', icon: Calculator, color: '#f59e0b', bubble: 'Visual derivatives!' },
];

export function PeerInteractionStage() {
  const { selectedMember } = useStore();
  const reduceMotion = useReducedMotion();

  const [topicIdx, setTopicIdx] = useState(0);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'teaching' | 'crediting' | 'highfive'
  const [swapCount, setSwapCount] = useState(0);
  const [mentorCredits, setMentorCredits] = useState(selectedMember.balance);
  const [studentHours, setStudentHours] = useState(1);

  useEffect(() => {
    setMentorCredits(selectedMember.balance);
  }, [selectedMember.balance]);

  const topic = SKILL_TOPICS[topicIdx];
  const TopicIcon = topic.icon;

  const triggerSwap = () => {
    if (phase !== 'idle') return;
    setPhase('teaching');
    setTimeout(() => {
      setStudentHours((h) => h + 1);
      setPhase('crediting');
      setTimeout(() => {
        setMentorCredits((c) => c + 1);
        setSwapCount((s) => s + 1);
        setPhase('idle');
      }, 950);
    }, 950);
  };

  const triggerHighFive = () => {
    if (phase !== 'idle') return;
    setPhase('highfive');
    setTimeout(() => {
      setPhase('idle');
    }, 900);
  };

  const firstName = selectedMember.name.split(' ')[0];

  return (
    <div
      aria-label="Interactive Mentor and Student Skill Exchange"
      className="relative rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-xl backdrop-blur-md overflow-hidden"
    >
      {/* Ambient gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-indigo-500/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-teal-500/10 blur-2xl"
      />

      {/* Top Topic Selector */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Interactive Swap Preview
        </span>
        <div className="flex items-center gap-1">
          {SKILL_TOPICS.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === topicIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTopicIdx(idx)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mentor <-> Student Stage */}
      <div className="relative flex items-center justify-between gap-2 py-5 px-2 sm:px-4 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/60 dark:from-slate-950/80 dark:to-indigo-950/30 border border-slate-200/70 dark:border-slate-800">
        {/* Mentor Character */}
        <motion.button
          type="button"
          onClick={triggerHighFive}
          aria-label="Interact with Mentor avatar"
          animate={
            reduceMotion
              ? undefined
              : phase === 'teaching'
              ? { scale: [1, 1.08, 1], rotate: [0, -4, 0] }
              : phase === 'crediting'
              ? { y: [0, -8, 0] }
              : phase === 'highfive'
              ? { x: [0, 18, 0], rotate: [0, 8, 0] }
              : { y: [0, -3, 0] }
          }
          transition={
            phase === 'idle'
              ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.55 }
          }
          className="relative z-10 flex flex-col items-center gap-1.5 group focus:outline-none"
        >
          <AnimatePresence>
            {(phase === 'teaching' || phase === 'highfive') && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute -top-9 left-0 whitespace-nowrap px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-[10px] font-bold shadow-md"
              >
                {phase === 'highfive' ? 'High five! 🙌' : topic.bubble}
              </motion.div>
            )}
            {phase === 'crediting' && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.85 }}
                animate={{ opacity: 1, y: -6, scale: 1.05 }}
                exit={{ opacity: 0 }}
                className="absolute -top-9 left-0 whitespace-nowrap px-2.5 py-1 rounded-xl bg-amber-500 text-white text-[10px] font-extrabold shadow-md"
              >
                +1 Credit!
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg ring-4 ring-white dark:ring-slate-900 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-7 h-7 sm:w-8 sm:h-8" aria-hidden="true" />
            <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold shadow">
              {mentorCredits} cr
            </span>
          </div>
          <div className="text-center">
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
              {firstName}
            </div>
            <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
              Mentor
            </div>
          </div>
        </motion.button>

        {/* Animated Connection Bridge & Flying Particles */}
        <div className="relative flex-1 h-16 flex items-center justify-center">
          {/* Dashed animated track */}
          <svg
            viewBox="0 0 180 60"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M 8 34 Q 90 4 172 34"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="5 5"
              className="text-indigo-300 dark:text-indigo-700"
            />
            <path
              d="M 172 38 Q 90 58 8 38"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 5"
              className="text-amber-300 dark:text-amber-700"
            />
          </svg>

          {/* Flying Skill Orb (Mentor -> Student) */}
          <AnimatePresence>
            {phase === 'teaching' && !reduceMotion && (
              <motion.div
                initial={{ x: -58, y: -2, scale: 0.7, opacity: 0 }}
                animate={{
                  x: [-58, 0, 58],
                  y: [-2, -22, -2],
                  scale: [0.85, 1.2, 0.9],
                  opacity: [0, 1, 1],
                }}
                exit={{ opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.85, ease: 'easeInOut' }}
                style={{ backgroundColor: topic.color }}
                className="absolute z-20 w-9 h-9 rounded-full text-white flex items-center justify-center shadow-lg ring-2 ring-white"
              >
                <TopicIcon className="w-4 h-4" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Flying Time-Credit Coin (Student -> Mentor) */}
          <AnimatePresence>
            {phase === 'crediting' && !reduceMotion && (
              <motion.div
                initial={{ x: 58, y: 6, scale: 0.7, opacity: 0 }}
                animate={{
                  x: [58, 0, -58],
                  y: [6, 20, 6],
                  scale: [0.85, 1.2, 0.95],
                  rotate: [0, 180, 360],
                  opacity: [0, 1, 1],
                }}
                exit={{ opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.85, ease: 'easeInOut' }}
                className="absolute z-20 w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 text-white flex items-center justify-center shadow-lg ring-2 ring-white"
              >
                <Coins className="w-4 h-4" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* High-five Sparkle Burst in center */}
          <AnimatePresence>
            {phase === 'highfive' && (
              <motion.div
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: [0.5, 1.35, 1], opacity: [0, 1, 0] }}
                transition={{ duration: 0.75 }}
                className="absolute z-20 text-amber-500"
              >
                <Sparkles className="w-8 h-8" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Student Character */}
        <motion.button
          type="button"
          onClick={triggerHighFive}
          aria-label="Interact with Student avatar"
          animate={
            reduceMotion
              ? undefined
              : phase === 'teaching'
              ? { y: [0, -8, 0], scale: [1, 1.08, 1] }
              : phase === 'crediting'
              ? { scale: [1, 1.06, 1] }
              : phase === 'highfive'
              ? { x: [0, -18, 0], rotate: [0, -8, 0] }
              : { y: [0, -3, 0] }
          }
          transition={
            phase === 'idle'
              ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }
              : { duration: 0.55 }
          }
          className="relative z-10 flex flex-col items-center gap-1.5 group focus:outline-none"
        >
          <AnimatePresence>
            {phase === 'teaching' && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute -top-9 right-0 whitespace-nowrap px-2.5 py-1 rounded-xl bg-teal-600 text-white text-[10px] font-bold shadow-md"
              >
                Learning {topic.label}!
              </motion.div>
            )}
            {phase === 'crediting' && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute -top-9 right-0 whitespace-nowrap px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[10px] font-bold shadow-md"
              >
                +1h Learned ✓
              </motion.div>
            )}
            {phase === 'highfive' && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute -top-9 right-0 whitespace-nowrap px-2.5 py-1 rounded-xl bg-pink-600 text-white text-[10px] font-bold shadow-md"
              >
                Awesome session!
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center shadow-lg ring-4 ring-white dark:ring-slate-900 group-hover:scale-105 transition-transform">
            <User className="w-7 h-7 sm:w-8 sm:h-8" aria-hidden="true" />
            <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-white text-teal-700 text-[10px] font-extrabold shadow border border-teal-200">
              {studentHours}h
            </span>
          </div>
          <div className="text-center">
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
              Peer Student
            </div>
            <div className="text-[10px] font-semibold text-teal-600 dark:text-teal-400">
              Learner
            </div>
          </div>
        </motion.button>
      </div>

      {/* Interactive Action Row */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Click avatars to wave •{' '}
          <strong className="text-slate-700 dark:text-slate-200">{swapCount}</strong>{' '}
          live {swapCount === 1 ? 'swap' : 'swaps'}
        </span>

        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.95 }}
          onClick={triggerSwap}
          disabled={phase !== 'idle'}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 text-white text-xs font-bold shadow-sm hover:brightness-110 disabled:opacity-60 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Zap className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {phase === 'teaching'
              ? 'Teaching...'
              : phase === 'crediting'
              ? 'Sending Credit...'
              : 'Swap 1 Hour'}
          </span>
        </motion.button>
      </div>
    </div>
  );
}
