import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Award,
  Bookmark,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  CloudSun,
  Compass,
  Flame,
  Focus,
  GraduationCap,
  Layers,
  LayoutGrid,
  MoonStar,
  Pencil,
  Play,
  Search,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { LEARNING_COURSES } from '../data/learningCourses.js';
import { useStore } from '../store/useStore.js';
import { formatDateTime } from '../utils/format.js';
import { Avatar } from '../components/Avatar.jsx';
import { BookModal } from '../components/BookModal.jsx';
import { CourseIllustration } from '../components/CourseIllustrations.jsx';
import { Modal } from '../components/Modal.jsx';
import { SkillOrb3D } from '../components/SkillOrb3D.jsx';
import { StudyLeaderboard } from '../components/StudyLeaderboard.jsx';
import { Tilt3DCard } from '../components/Tilt3DCard.jsx';

const LEARNING_STORAGE_KEY = 'skillswap_learning_progress_v1';

function formatMinutesAsHours(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

function loadLearningPreferences(memberId) {
  try {
    const raw = localStorage.getItem(LEARNING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed[memberId]) {
        return parsed[memberId];
      }
    }
  } catch {
    // Ignore storage errors
  }

  const progressMap = {};
  const savedMap = {};
  for (const c of LEARNING_COURSES) {
    progressMap[c.id] = c.defaultProgress;
    savedMap[c.id] = c.defaultSaved;
  }
  return { progressMap, savedMap };
}

function saveLearningPreferences(memberId, pref) {
  try {
    const raw = localStorage.getItem(LEARNING_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    all[memberId] = pref;
    localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage errors
  }
}

export function DashboardPage({
  onGoToProfile,
  onGoToSessions,
  onGoToMarketplace,
}) {
  const {
    selectedMember,
    bookings,
    offers,
    focusMode,
    toggleFocusMode,
    wallpaperEnabled,
    toggleWallpaper,
    wallpaperMood,
    setWallpaperMood,
    addToast,
  } = useStore();

  const [section, setSection] = useState('overview'); // 'overview' | 'courses' | 'saved' | 'activity'
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'in-progress' | 'saved'
  const [statusMessage, setStatusMessage] = useState('');
  const [activeCourseId, setActiveCourseId] = useState(null);
  const [bookingOffer, setBookingOffer] = useState(null);
  const reduceMotion = useReducedMotion();

  const [prefs, setPrefs] = useState(() => loadLearningPreferences(selectedMember.id));

  // Reload per-member saved/progress state when switching members
  useEffect(() => {
    setPrefs(loadLearningPreferences(selectedMember.id));
  }, [selectedMember.id]);

  // Persist per-member course progress & bookmarks
  useEffect(() => {
    saveLearningPreferences(selectedMember.id, prefs);
  }, [selectedMember.id, prefs]);

  const offersById = useMemo(() => new Map(offers.map((o) => [o.id, o])), [offers]);

  // Real SkillSwap learning time & activity metrics
  const sessionStats = useMemo(() => {
    const asLearner = bookings.filter((b) => b.learnerId === selectedMember.id);
    const asMentor = bookings.filter((b) => b.mentorId === selectedMember.id);
    const completedLearned = asLearner.filter((b) => b.status === 'Completed');
    const bookedUpcoming = asLearner.filter((b) => b.status === 'Booked');
    const completedTaught = asMentor.filter((b) => b.status === 'Completed');

    const minutesLearned = completedLearned.reduce(
      (sum, b) => sum + (b.duration || offersById.get(b.offerId)?.duration || 60),
      0
    );
    const minutesScheduled = bookedUpcoming.reduce(
      (sum, b) => sum + (b.duration || offersById.get(b.offerId)?.duration || 60),
      0
    );

    const byCategory = new Map();
    for (const b of [...completedLearned, ...bookedUpcoming]) {
      const offer = offersById.get(b.offerId);
      const cat = offer?.category || 'General';
      const dur = b.duration || offer?.duration || 60;
      const prev = byCategory.get(cat) || { category: cat, completedMins: 0, scheduledMins: 0 };
      if (b.status === 'Completed') prev.completedMins += dur;
      else prev.scheduledMins += dur;
      byCategory.set(cat, prev);
    }

    const recentSessions = [...asLearner]
      .sort((a, b) => new Date(b.startISO).getTime() - new Date(a.startISO).getTime())
      .slice(0, 6);

    return {
      completedSessionsCount: completedLearned.length,
      upcomingCount: bookedUpcoming.length,
      taughtCount: completedTaught.length,
      minutesLearned,
      minutesScheduled,
      categoryBreakdown: Array.from(byCategory.values()).sort(
        (a, b) => b.completedMins + b.scheduledMins - (a.completedMins + a.scheduledMins)
      ),
      recentSessions,
    };
  }, [bookings, offersById, selectedMember.id]);

  // Enrich sample courses with persisted progress & saved state
  const courses = useMemo(
    () =>
      LEARNING_COURSES.map((c) => ({
        ...c,
        progress: prefs.progressMap[c.id] ?? c.defaultProgress,
        saved: Boolean(prefs.savedMap[c.id] ?? c.defaultSaved),
      })),
    [prefs]
  );

  // Featured "Continue Learning" course
  const featuredCourse = useMemo(() => {
    const inProgress = courses
      .filter((c) => c.progress > 0 && c.progress < 100)
      .sort((a, b) => b.progress - a.progress);
    return inProgress[0] || courses[0];
  }, [courses]);

  const completedCoursesCount = useMemo(
    () => courses.filter((c) => c.progress >= 100).length,
    [courses]
  );

  const savedCount = useMemo(() => courses.filter((c) => c.saved).length, [courses]);

  const totalWeeklyStudyMinutes = useMemo(() => {
    const courseStudyMins = courses.reduce(
      (sum, c) => sum + Math.round((c.durationMinutes * c.progress) / 100),
      0
    );
    return sessionStats.minutesLearned + sessionStats.minutesScheduled + courseStudyMins;
  }, [courses, sessionStats.minutesLearned, sessionStats.minutesScheduled]);

  const lessonsCompletedTotal =
    sessionStats.completedSessionsCount + completedCoursesCount;

  const learnerLevel =
    lessonsCompletedTotal >= 6
      ? 'Level 4 • Mentor Ready'
      : lessonsCompletedTotal >= 3
      ? 'Level 3 • Rising Peer'
      : 'Level 2 • Active Explorer';

  const currentStreakDays = Math.max(3, 3 + sessionStats.completedSessionsCount + completedCoursesCount);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      if (query && !c.title.toLowerCase().includes(query)) return false;
      if (filterMode === 'in-progress' && !(c.progress > 0 && c.progress < 100)) {
        return false;
      }
      if (filterMode === 'saved' && !c.saved) return false;
      return true;
    });
  }, [courses, searchQuery, filterMode]);

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === activeCourseId) || null,
    [courses, activeCourseId]
  );

  const handleSidebarSelect = (nextSection) => {
    setSection(nextSection);
    if (nextSection === 'saved') {
      setFilterMode('saved');
    } else if (nextSection === 'courses') {
      setFilterMode('all');
    }
  };

  const toggleBookmark = (course) => {
    const nextSaved = !course.saved;
    setPrefs((prev) => ({
      ...prev,
      savedMap: {
        ...prev.savedMap,
        [course.id]: nextSaved,
      },
    }));
    const msg = nextSaved
      ? `Saved "${course.title}" to Saved Lessons.`
      : `Removed "${course.title}" from Saved Lessons.`;
    setStatusMessage(msg);
    addToast('info', msg);
  };

  const openCourse = (course) => {
    setActiveCourseId(course.id);
    setStatusMessage(`Opened "${course.title}" (${course.progress}% complete).`);
  };

  const advanceCourseProgress = (course, stepAmount = 25) => {
    const nextProgress = Math.min(100, (course.progress || 0) + stepAmount);
    setPrefs((prev) => ({
      ...prev,
      progressMap: {
        ...prev.progressMap,
        [course.id]: nextProgress,
      },
    }));
    const msg =
      nextProgress >= 100
        ? `Completed "${course.title}"! 100% milestone reached.`
        : `Updated "${course.title}" progress to ${nextProgress}%.`;
    setStatusMessage(msg);
    addToast('success', msg);
  };

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'courses', label: 'My Courses', icon: BookOpen },
    { id: 'saved', label: `Saved Lessons (${savedCount})`, icon: Bookmark },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  const firstName = selectedMember.name.split(' ')[0];

  return (
    <div
      className={`rounded-3xl border p-4 sm:p-6 shadow-sm transition-colors ${
        wallpaperEnabled
          ? 'bg-white/45 dark:bg-slate-900/50 backdrop-blur-[3px] border-white/60 dark:border-slate-700/60'
          : 'bg-gradient-to-br from-purple-50/90 via-violet-50/50 to-indigo-50/80 dark:from-slate-900/90 dark:via-slate-900 dark:to-purple-950/30 border-purple-100 dark:border-slate-800'
      }`}
    >
      {/* Screen-reader & visible accessible status region */}
      <div
        role="status"
        aria-live="polite"
        className={
          statusMessage
            ? 'mb-4 px-4 py-2.5 rounded-2xl bg-white/95 dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-xs sm:text-sm font-semibold text-purple-800 dark:text-purple-200 flex items-center justify-between gap-2 shadow-sm'
            : 'sr-only'
        }
      >
        <span>{statusMessage}</span>
        {statusMessage && (
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
          >
            Dismiss
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Navigation Sidebar (collapses to compact bar on mobile/tablet) */}
        <aside
          aria-label="Learning Dashboard Navigation"
          className="w-full lg:w-60 shrink-0 rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100/90 dark:border-slate-800 p-3 sm:p-4 shadow-sm space-y-4"
        >
          <div className="hidden lg:flex items-center gap-2.5 px-2 pb-3 border-b border-purple-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
                LearnLoop Hub
              </div>
              <div className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold">
                {learnerLevel}
              </div>
            </div>
          </div>

          <nav aria-label="Dashboard sections" className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSidebarSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800 hover:text-purple-700 dark:hover:text-purple-300'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Connected App Shortcuts */}
          <div className="hidden lg:block pt-3 border-t border-purple-100 dark:border-slate-800 space-y-1.5">
            <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Connected Views
            </div>
            <button
              type="button"
              onClick={onGoToSessions}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors"
            >
              <CalendarClock className="w-4 h-4 text-purple-500" aria-hidden="true" />
              <span>My Booked Sessions ({sessionStats.upcomingCount})</span>
            </button>
            {!focusMode && (
              <button
                type="button"
                onClick={onGoToMarketplace}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Compass className="w-4 h-4 text-indigo-500" aria-hidden="true" />
                <span>Explore Marketplace</span>
              </button>
            )}
            <button
              type="button"
              onClick={onGoToProfile}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Pencil className="w-4 h-4 text-pink-500" aria-hidden="true" />
              <span>Edit Personal Info</span>
            </button>
          </div>

          <SkillOrb3D mood={wallpaperMood} />
        </aside>

        {/* Main Dashboard Workspace */}
        <div className="flex-1 min-w-0 space-y-6 w-full">
          {/* Welcome Area */}
          {section !== 'activity' && (
            <section
              aria-label="Learner Welcome"
              className="rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Avatar
                    name={selectedMember.name}
                    color={selectedMember.avatarColor}
                    size="lg"
                  />
                  <div>
                    <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white">
                      Welcome back, {firstName}!
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                      Every focused 30-minute sprint brings you closer to your{' '}
                      <span className="font-bold text-purple-700 dark:text-purple-400">
                        {selectedMember.weeklyGoalHours || 4}h weekly goal
                      </span>
                      . Keep your streak alive!
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={onGoToProfile}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-100 dark:hover:bg-purple-950 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    Edit Name
                  </button>
                  <button
                    type="button"
                    onClick={toggleFocusMode}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                      focusMode
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                    }`}
                  >
                    <Focus className="w-3.5 h-3.5" aria-hidden="true" />
                    {focusMode ? 'Exit Focus' : 'Focus Mode'}
                  </button>
                </div>
              </div>

              {/* Live Study Wallpaper Controls */}
              <div className="pt-3 border-t border-purple-100/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={wallpaperEnabled}
                    aria-label="Live study wallpaper"
                    onClick={() => {
                      const next = !wallpaperEnabled;
                      toggleWallpaper();
                      setStatusMessage(
                        next
                          ? `Live study wallpaper enabled (${wallpaperMood} mood).`
                          : 'Live study wallpaper turned off.'
                      );
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                      wallpaperEnabled
                        ? 'bg-purple-600'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        wallpaperEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                      Live study wallpaper
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Calming animated backdrop active only during your study dashboard
                    </div>
                  </div>
                </div>

                {/* 3 Selectable Wallpaper Moods */}
                <div
                  role="group"
                  aria-label="Study wallpaper mood"
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-purple-50/80 dark:bg-slate-800 border border-purple-100 dark:border-slate-700 self-start sm:self-auto"
                >
                  {[
                    { id: 'focus', label: 'Focus', icon: Focus },
                    { id: 'calm', label: 'Calm', icon: CloudSun },
                    { id: 'night', label: 'Night', icon: MoonStar },
                  ].map((m) => {
                    const MoodIcon = m.icon;
                    const active = wallpaperMood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={active}
                        disabled={!wallpaperEnabled}
                        onClick={() => {
                          setWallpaperMood(m.id);
                          setStatusMessage(`Study wallpaper mood switched to ${m.label}.`);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 disabled:opacity-45 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-purple-600 text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-purple-300'
                        }`}
                      >
                        <MoodIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Overview Top Row: Featured Continue Learning + 4 Learning Stats */}
          {section === 'overview' && (
            <>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Featured Continue Learning Card */}
                {featuredCourse && (
                  <section
                    aria-label="Continue Learning"
                    className="xl:col-span-6 rounded-2xl bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-600 text-white p-6 shadow-md flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider">
                          <Sparkles className="w-3 h-3 text-amber-200" aria-hidden="true" />
                          Continue Learning
                        </span>
                        <h3 className="font-display font-extrabold text-xl sm:text-2xl leading-snug">
                          {featuredCourse.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-purple-100">
                          {featuredCourse.category} • {featuredCourse.durationMinutes} min •{' '}
                          {featuredCourse.lessons.length} lessons
                        </p>
                      </div>
                      <div className="hidden sm:flex items-center justify-center rounded-2xl bg-white/95 p-2 shadow-sm shrink-0">
                        <CourseIllustration type={featuredCourse.illustration} />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span>Course Progress</span>
                          <span>{featuredCourse.progress}%</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-white/25 overflow-hidden">
                          <div
                            style={{ width: `${featuredCourse.progress}%` }}
                            className="h-full rounded-full bg-amber-300 transition-all duration-500"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => openCourse(featuredCourse)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-purple-700 font-extrabold text-xs sm:text-sm shadow-sm hover:bg-purple-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <Play className="w-4 h-4 fill-purple-700" aria-hidden="true" />
                          Resume Lesson
                        </button>
                        <span className="text-xs text-purple-100 font-medium">
                          Next: {featuredCourse.lessons[0]}
                        </span>
                      </div>
                    </div>
                  </section>
                )}

                {/* 4 Small Learning Stats */}
                <section
                  aria-label="Learning Statistics"
                  className="xl:col-span-6 grid grid-cols-2 gap-4"
                >
                  <div className="rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span>Weekly Study Time</span>
                      <Clock className="w-4 h-4 text-purple-500" aria-hidden="true" />
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                      {formatMinutesAsHours(totalWeeklyStudyMinutes)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {formatMinutesAsHours(sessionStats.minutesLearned)} live sessions + courses
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span>Current Streak</span>
                      <Flame className="w-4 h-4 text-amber-500" aria-hidden="true" />
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                      {currentStreakDays} days
                    </div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                      Personal best active
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span>Lessons Completed</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                      {lessonsCompletedTotal}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {completedCoursesCount} courses • {sessionStats.completedSessionsCount} peer sessions
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <span>Learner Level</span>
                      <Award className="w-4 h-4 text-indigo-500" aria-hidden="true" />
                    </div>
                    <div className="font-display text-lg sm:text-xl font-extrabold text-purple-700 dark:text-purple-400 mt-2 leading-tight">
                      {learnerLevel}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {selectedMember.balance} time credits available
                    </div>
                  </div>
                </section>
              </div>

              <StudyLeaderboard
                compact
                onViewFull={() => handleSidebarSelect('leaderboard')}
              />
            </>
          )}

          {/* Full Friends Study Leaderboard */}
          {section === 'leaderboard' && <StudyLeaderboard />}

          {/* Course Catalog Section (Overview, My Courses, Saved Lessons) */}
          {section !== 'activity' && section !== 'leaderboard' && (
            <section aria-label="Learning Courses" className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-purple-600" aria-hidden="true" />
                    <span>
                      {section === 'saved'
                        ? 'Saved Lessons'
                        : 'Interactive Learning Paths'}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                      {filteredCourses.length}
                    </span>
                  </h3>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  {/* Search by title */}
                  <div className="relative">
                    <label htmlFor="dashboard-course-search" className="sr-only">
                      Search courses by title
                    </label>
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="dashboard-course-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search courses by title..."
                      className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-xl bg-purple-50/60 dark:bg-slate-800 border border-purple-100 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  {/* Filter Pills: All, In Progress, Saved */}
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-purple-50/70 dark:bg-slate-800 border border-purple-100 dark:border-slate-700">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'in-progress', label: 'In Progress' },
                      { id: 'saved', label: `Saved (${savedCount})` },
                    ].map((pill) => {
                      const active = filterMode === pill.id;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setFilterMode(pill.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                            active
                              ? 'bg-purple-600 text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-purple-300'
                          }`}
                        >
                          {pill.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 10-Course Responsive Grid */}
              {filteredCourses.length === 0 ? (
                <div className="rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100 dark:border-slate-800 p-10 text-center space-y-3">
                  <p className="font-display font-bold text-base text-slate-900 dark:text-white">
                    No courses match your current search or filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterMode('all');
                      setSection('courses');
                    }}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors"
                  >
                    Show All 10 Courses
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredCourses.map((course, idx) => {
                    const actionLabel =
                      course.progress >= 100
                        ? 'Review'
                        : course.progress > 0
                        ? 'Continue'
                        : 'Start Lesson';

                    return (
                      <Tilt3DCard key={course.id} maxTilt={5}>
                        <motion.article
                          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                          transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.3) }}
                          className="group h-full rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm hover:shadow-xl hover:border-purple-300 dark:hover:border-purple-700 transition-all flex flex-col justify-between gap-4"
                        >
                        <div className="space-y-3">
                          {/* Pastel Illustration Stage + Bookmark */}
                          <div className="relative rounded-2xl bg-gradient-to-br from-purple-50 via-violet-50 to-indigo-50/70 dark:from-slate-800 dark:to-purple-950/40 p-4 flex items-center justify-center border border-purple-100/70 dark:border-slate-700/70">
                            <CourseIllustration type={course.illustration} />
                            <motion.button
                              type="button"
                              whileTap={reduceMotion ? undefined : { scale: 0.86 }}
                              onClick={() => toggleBookmark(course)}
                              aria-pressed={course.saved}
                              aria-label={
                                course.saved
                                  ? `Remove ${course.title} from saved lessons`
                                  : `Save ${course.title} to saved lessons`
                              }
                              className={`absolute top-2.5 right-2.5 p-2 rounded-xl border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                                course.saved
                                  ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                                  : 'bg-white/90 dark:bg-slate-900/90 text-slate-400 hover:text-purple-600 border-purple-100 dark:border-slate-700'
                              }`}
                            >
                              <Bookmark
                                className={`w-4 h-4 ${course.saved ? 'fill-white' : ''}`}
                                aria-hidden="true"
                              />
                            </motion.button>
                          </div>

                          {/* Category & Duration */}
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="px-2.5 py-0.5 rounded-full font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200/70 dark:border-purple-800">
                              {course.category}
                            </span>
                            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-semibold">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              {course.durationMinutes} min
                            </span>
                          </div>

                          {/* Title & Short Description */}
                          <div>
                            <h4 className="font-display font-bold text-base text-slate-900 dark:text-white leading-snug group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors">
                              {course.title}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {course.description}
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar + Action Button */}
                        <div className="space-y-3 pt-1">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className="text-slate-500 dark:text-slate-400">
                                Progress
                              </span>
                              <span className="text-purple-700 dark:text-purple-400">
                                {course.progress}%
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-purple-100/80 dark:bg-slate-800 overflow-hidden">
                              <motion.div
                                initial={reduceMotion ? false : { width: 0 }}
                                animate={{ width: `${course.progress}%` }}
                                transition={{ duration: 0.5, ease: 'easeOut' }}
                                className="h-full rounded-full bg-gradient-to-r from-purple-600 to-indigo-500"
                              />
                            </div>
                          </div>

                          <motion.button
                            type="button"
                            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                            onClick={() => openCourse(course)}
                            className="w-full py-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                          >
                            {actionLabel}
                          </motion.button>
                        </div>
                      </motion.article>
                      </Tilt3DCard>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Activity View (Live Learning Time by Category + Recent Sessions) */}
          {section === 'activity' && (
            <section aria-label="Learning Activity" className="space-y-5">
              <div className="rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100 dark:border-slate-800 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-600" aria-hidden="true" />
                    <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                      Time Learned by Category
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onGoToSessions}
                    className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
                  >
                    Open My Sessions
                  </button>
                </div>

                {sessionStats.categoryBreakdown.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No booked or completed peer sessions yet. Book a session in the Marketplace to
                    see category study time here!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {sessionStats.categoryBreakdown.map((item) => {
                      const total = item.completedMins + item.scheduledMins;
                      const maxMins = Math.max(
                        ...sessionStats.categoryBreakdown.map(
                          (c) => c.completedMins + c.scheduledMins
                        ),
                        60
                      );
                      const pct = Math.max(8, Math.round((total / maxMins) * 100));
                      return (
                        <div key={item.category} className="space-y-1">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {item.category}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              {formatMinutesAsHours(item.completedMins)} learned
                              {item.scheduledMins > 0 &&
                                ` • ${formatMinutesAsHours(item.scheduledMins)} scheduled`}
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-purple-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-indigo-500"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-purple-100 dark:border-slate-800 p-6 shadow-sm space-y-3">
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  Recent Peer Sessions
                </h3>
                {sessionStats.recentSessions.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No peer sessions recorded for {firstName} yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {sessionStats.recentSessions.map((b) => {
                      const offer = offersById.get(b.offerId);
                      return (
                        <div
                          key={b.id}
                          className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm"
                        >
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {offer?.title || 'Skill Session'}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {formatDateTime(b.startISO)} • {b.duration || 60} min
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                            {b.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Course / Lesson Modal (Integration Point to SkillSwap Offers & Sessions) */}
      <Modal
        isOpen={Boolean(activeCourse)}
        onClose={() => setActiveCourseId(null)}
        title={activeCourse?.title || 'Course Details'}
        subtitle={
          activeCourse
            ? `${activeCourse.category} • ${activeCourse.durationMinutes} min • ${activeCourse.progress}% complete`
            : ''
        }
      >
        {activeCourse && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-purple-50 dark:bg-slate-800 p-4 flex items-center justify-center">
              <CourseIllustration type={activeCourse.illustration} />
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">
              {activeCourse.description}
            </p>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>Lesson Progress</span>
                <span className="text-purple-600 dark:text-purple-400">
                  {activeCourse.progress}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-purple-100 dark:bg-slate-800 overflow-hidden">
                <div
                  style={{ width: `${activeCourse.progress}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-purple-600 to-indigo-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Lesson Checklist
              </div>
              <ul className="space-y-2">
                {activeCourse.lessons.map((lessonTitle, idx) => {
                  const threshold = Math.round(
                    ((idx + 1) / activeCourse.lessons.length) * 100
                  );
                  const done = activeCourse.progress >= threshold;
                  return (
                    <li
                      key={lessonTitle}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs sm:text-sm"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                      <span
                        className={
                          done
                            ? 'font-semibold text-slate-900 dark:text-white'
                            : 'text-slate-600 dark:text-slate-300'
                        }
                      >
                        {idx + 1}. {lessonTitle}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => advanceCourseProgress(activeCourse, 25)}
                disabled={activeCourse.progress >= 100}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-45 text-white text-xs sm:text-sm font-bold transition-colors"
              >
                {activeCourse.progress >= 100
                  ? 'Course Completed ✓'
                  : 'Complete Next Lesson (+25%)'}
              </button>

              {offersById.get(activeCourse.offerId) && !focusMode && (
                <button
                  type="button"
                  onClick={() => {
                    const linkedOffer = offersById.get(activeCourse.offerId);
                    setActiveCourseId(null);
                    if (linkedOffer.mentorId === selectedMember.id) {
                      onGoToSessions();
                    } else {
                      setBookingOffer(linkedOffer);
                    }
                  }}
                  className="px-4 py-2 rounded-xl border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 text-xs sm:text-sm font-bold transition-colors"
                >
                  Book Live Mentor Session
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Integration with SkillSwap Booking Modal */}
      <BookModal
        offer={bookingOffer}
        isOpen={Boolean(bookingOffer)}
        onClose={() => setBookingOffer(null)}
        onGoToSessions={onGoToSessions}
      />
    </div>
  );
}
