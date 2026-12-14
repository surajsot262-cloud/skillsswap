import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CalendarCheck,
  Check,
  ChevronDown,
  Coins,
  Compass,
  Focus,
  GraduationCap,
  LayoutDashboard,
  Lock,
  Moon,
  Pencil,
  RotateCcw,
  Sparkles,
  Sun,
  Wallet,
} from 'lucide-react';
import { useStore } from '../store/useStore.js';
import { Avatar } from './Avatar.jsx';

export const NAV_ITEMS = [
  { id: 'marketplace', label: 'Marketplace', icon: Compass, lockInFocus: true },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, lockInFocus: false },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck, lockInFocus: false },
  { id: 'wallet', label: 'Wallet', icon: Wallet, lockInFocus: false },
  { id: 'mentor', label: 'Mentor Desk', icon: GraduationCap, lockInFocus: true },
];

export function Navbar({ activeTab, onSelectTab, onOpenReset }) {
  const {
    members,
    selectedMember,
    selectMember,
    darkMode,
    toggleDarkMode,
    focusMode,
    toggleFocusMode,
    addToast,
    bookings,
  } = useStore();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onDocClick = (e) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target)) {
        setSwitcherOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSwitcherOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const activeLearnerCount = bookings.filter(
    (b) => b.learnerId === selectedMember.id && b.status === 'Booked'
  ).length;
  const pendingMentorCount = bookings.filter(
    (b) => b.mentorId === selectedMember.id && b.status === 'Booked'
  ).length;

  const handleNavClick = (item) => {
    if (focusMode && item.lockInFocus) {
      addToast('info', `Focus Mode is active — exit Focus Mode to open ${item.label}.`);
      return;
    }
    onSelectTab(item.id);
  };

  return (
    <>
      <header className="sticky top-9 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectTab(focusMode ? 'dashboard' : 'marketplace')}
            className="flex items-center gap-2 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl p-1 shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
                Skill<span className="text-indigo-600 dark:text-indigo-400">Swap</span>
              </span>
              <span className="hidden xl:block text-[11px] text-slate-500 dark:text-slate-400 -mt-1">
                Time-Credit Exchange
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-900/90 p-1 rounded-2xl border border-slate-200/60 dark:border-slate-800"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isLocked = focusMode && item.lockInFocus;
              const badge =
                item.id === 'sessions' && activeLearnerCount > 0
                  ? activeLearnerCount
                  : item.id === 'mentor' && pendingMentorCount > 0
                  ? pendingMentorCount
                  : null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  aria-disabled={isLocked}
                  className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isLocked
                      ? 'opacity-45 cursor-not-allowed text-slate-500 dark:text-slate-500'
                      : isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {isActive && !isLocked && (
                    <motion.span
                      layoutId="activeNavTab"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-xl bg-white dark:bg-slate-800 shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {isLocked ? (
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{item.label}</span>
                    {badge !== null && !isLocked && (
                      <span className="ml-0.5 px-1.5 py-0.2 text-[11px] font-bold rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {badge}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Focus Mode Button */}
            <button
              type="button"
              onClick={toggleFocusMode}
              aria-pressed={focusMode}
              aria-label={focusMode ? 'Exit Focus Mode' : 'Enable Focus Mode'}
              title={focusMode ? 'Exit Focus Mode' : 'Focus Mode'}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                focusMode
                  ? 'bg-amber-500 border-amber-500 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-amber-400'
              }`}
            >
              <Focus className="w-4 h-4" aria-hidden="true" />
              <span className="hidden xl:inline">{focusMode ? 'Focused' : 'Focus'}</span>
            </button>

            {/* Name Edit / Personal Info Button */}
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              aria-label="Edit personal name and profile details"
              title="Edit Name & Profile"
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                activeTab === 'profile'
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Edit Name</span>
            </button>

            {/* Member Switcher */}
            <div className="relative" ref={switcherRef}>
              <button
                type="button"
                onClick={() => {
                  if (focusMode) {
                    addToast('info', 'Focus Mode is active — exit Focus Mode to switch accounts.');
                    return;
                  }
                  setSwitcherOpen((o) => !o);
                }}
                aria-haspopup="listbox"
                aria-expanded={switcherOpen}
                aria-label={`Switch active member (current: ${selectedMember.name})`}
                className={`flex items-center gap-2 pl-1.5 pr-2 py-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  focusMode
                    ? 'opacity-65 cursor-not-allowed'
                    : 'hover:border-indigo-300 dark:hover:border-indigo-700'
                }`}
              >
                <Avatar
                  name={selectedMember.name}
                  color={selectedMember.avatarColor}
                  size="sm"
                />
                <div className="text-left leading-tight">
                  <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white max-w-[82px] sm:max-w-[115px] truncate">
                    {selectedMember.name.split(' ')[0]}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                    <Coins className="w-3 h-3" aria-hidden="true" />
                    <span>{selectedMember.balance} cr</span>
                  </div>
                </div>
                {focusMode ? (
                  <Lock className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                ) : (
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      switcherOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>

              <AnimatePresence>
                {switcherOpen && (
                  <motion.div
                    initial={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8, scale: 0.96 }
                    }
                    animate={
                      reduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0, scale: 1 }
                    }
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -6, scale: 0.96 }
                    }
                    transition={{ duration: 0.16 }}
                    role="listbox"
                    aria-label="Select Demo Member"
                    className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50"
                  >
                    <div className="px-3.5 py-1.5 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Switch Demo Member
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSwitcherOpen(false);
                          onSelectTab('profile');
                        }}
                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Edit Info
                      </button>
                    </div>
                    {members.map((m) => {
                      const isSelected = m.id === selectedMember.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            selectMember(m.id);
                            setSwitcherOpen(false);
                          }}
                          className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left transition-colors ${
                            isSelected
                              ? 'bg-indigo-50/80 dark:bg-indigo-950/50'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <Avatar name={m.name} color={m.avatarColor} size="sm" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {m.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                              <span className="font-semibold text-amber-600 dark:text-amber-400">
                                {m.balance} credits
                              </span>
                              <span>•</span>
                              <span className="truncate">{m.ledger.length} txns</span>
                            </div>
                          </div>
                          {isSelected && (
                            <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Reset Demo Button */}
            <button
              type="button"
              onClick={() => {
                if (focusMode) {
                  addToast('info', 'Focus Mode is active — exit Focus Mode to reset demo.');
                  return;
                }
                onOpenReset();
              }}
              aria-label="Reset demo data"
              title="Reset Demo"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                focusMode
                  ? 'opacity-45 cursor-not-allowed'
                  : 'hover:border-rose-300 hover:text-rose-600 dark:hover:border-rose-800 dark:hover:text-rose-400'
              }`}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span className="hidden xl:inline">Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 px-1.5 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isLocked = focusMode && item.lockInFocus;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] sm:text-[11px] font-semibold transition-colors ${
                  isLocked
                    ? 'opacity-40 text-slate-400'
                    : isActive
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isLocked ? (
                  <Lock className="w-4 h-4 mb-0.5" aria-hidden="true" />
                ) : (
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5" aria-hidden="true" />
                )}
                <span className="truncate max-w-full px-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
