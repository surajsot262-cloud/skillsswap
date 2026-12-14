import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  bookSlot as engineBookSlot,
  cancelBooking as engineCancelBooking,
  completeBooking as engineCompleteBooking,
  createOffer as engineCreateOffer,
  rateBooking as engineRateBooking,
  reconcile as engineReconcile,
  resetDemo as engineResetDemo,
  updateMemberProfile as engineUpdateMemberProfile,
} from '../engine.js';
import { createSeedState } from '../seed.js';

const STORAGE_STATE_KEY = 'skillswap_state_v1';
const STORAGE_MEMBER_KEY = 'skillswap_selected_member_v1';
const STORAGE_THEME_KEY = 'skillswap_theme_v1';
const STORAGE_FOCUS_KEY = 'skillswap_focus_mode_v1';
const STORAGE_GEMINI_KEY = 'skillswap_gemini_api_key_v1';
const STORAGE_GEMINI_MODEL_KEY = 'skillswap_gemini_model_v1';
const STORAGE_WALLPAPER_ENABLED_KEY = 'skillswap_study_wallpaper_v1';
const STORAGE_WALLPAPER_MOOD_KEY = 'skillswap_study_wallpaper_mood_v1';

const StoreContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.offers) &&
        Array.isArray(parsed.bookings) &&
        parsed.members.length > 0
      ) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed state if storage is unavailable or corrupted
  }
  const fresh = createSeedState(Date.now());
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(fresh));
  } catch {
    // Ignore storage quota errors
  }
  return fresh;
}

function loadInitialMemberId(members) {
  try {
    const saved = localStorage.getItem(STORAGE_MEMBER_KEY);
    if (saved && members.some((m) => m.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore
  }
  return members[0]?.id || 'm-aarav';
}

function loadInitialDarkMode() {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore
  }
  return false;
}

function loadInitialBool(key, fallback = false) {
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // Ignore
  }
  return fallback;
}

function loadInitialString(key, fallback = '') {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => loadInitialState());
  const [selectedMemberId, setSelectedMemberId] = useState(() =>
    loadInitialMemberId(state.members)
  );
  const [darkMode, setDarkMode] = useState(() => loadInitialDarkMode());
  const [focusMode, setFocusMode] = useState(() =>
    loadInitialBool(STORAGE_FOCUS_KEY, false)
  );
  const [wallpaperEnabled, setWallpaperEnabled] = useState(() =>
    loadInitialBool(STORAGE_WALLPAPER_ENABLED_KEY, true)
  );
  const [wallpaperMood, setWallpaperMoodState] = useState(() => {
    const saved = loadInitialString(STORAGE_WALLPAPER_MOOD_KEY, 'calm');
    return ['focus', 'calm', 'night'].includes(saved) ? saved : 'calm';
  });
  const [geminiApiKey, setGeminiApiKeyState] = useState(() =>
    loadInitialString(
      STORAGE_GEMINI_KEY,
      import.meta.env.VITE_GEMINI_API_KEY || ''
    )
  );
  const [geminiModel, setGeminiModelState] = useState(() => {
    const saved = loadInitialString(
      STORAGE_GEMINI_MODEL_KEY,
      'gemini-3.5-flash-lite'
    );
    const deprecated = new Set([
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-1.5-flash',
    ]);
    if (deprecated.has(saved)) {
      try {
        localStorage.setItem(STORAGE_GEMINI_MODEL_KEY, 'gemini-3.5-flash-lite');
      } catch {
        // Ignore
      }
      return 'gemini-3.5-flash-lite';
    }
    return saved;
  });
  const [toasts, setToasts] = useState([]);
  const [now, setNow] = useState(() => Date.now());
  const [isHydrating, setIsHydrating] = useState(true);

  // Brief initial skeleton shimmer for smooth visual polish
  useEffect(() => {
    const timer = setTimeout(() => setIsHydrating(false), 320);
    return () => clearTimeout(timer);
  }, []);

  // Live clock tick every 30s so countdowns & "Mark Completed" buttons update automatically
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Persist state on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  // Persist selected member
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MEMBER_KEY, selectedMemberId);
    } catch {
      // Ignore
    }
  }, [selectedMemberId]);

  // Persist & apply dark mode class
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type, message) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const selectedMember = useMemo(
    () => state.members.find((m) => m.id === selectedMemberId) || state.members[0],
    [state.members, selectedMemberId]
  );

  const selectMember = useCallback(
    (memberId) => {
      const target = state.members.find((m) => m.id === memberId);
      if (target) {
        setSelectedMemberId(memberId);
        addToast('info', `Switched profile to ${target.name}`);
      }
    },
    [state.members, addToast]
  );

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const toggleFocusMode = useCallback(() => {
    setFocusMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_FOCUS_KEY, String(next));
      } catch {
        // Ignore
      }
      addToast(
        'info',
        next
          ? 'Focus Mode enabled: non-essential interactions are locked.'
          : 'Focus Mode disabled: full Marketplace unlocked.'
      );
      return next;
    });
  }, [addToast]);

  const toggleWallpaper = useCallback(() => {
    setWallpaperEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_WALLPAPER_ENABLED_KEY, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const setWallpaperMood = useCallback((mood) => {
    if (!['focus', 'calm', 'night'].includes(mood)) return;
    setWallpaperMoodState(mood);
    try {
      localStorage.setItem(STORAGE_WALLPAPER_MOOD_KEY, mood);
    } catch {
      // Ignore
    }
  }, []);

  const setGeminiApiKey = useCallback(
    (key) => {
      const trimmed = String(key || '').trim();
      setGeminiApiKeyState(trimmed);
      try {
        if (trimmed) {
          localStorage.setItem(STORAGE_GEMINI_KEY, trimmed);
        } else {
          localStorage.removeItem(STORAGE_GEMINI_KEY);
        }
      } catch {
        // Ignore
      }
      addToast(
        trimmed ? 'success' : 'info',
        trimmed ? 'Gemini API key saved locally in browser.' : 'Gemini API key cleared.'
      );
    },
    [addToast]
  );

  const setGeminiModel = useCallback((model) => {
    setGeminiModelState(model);
    try {
      localStorage.setItem(STORAGE_GEMINI_MODEL_KEY, model);
    } catch {
      // Ignore
    }
  }, []);

  const updateProfile = useCallback(
    (payload) => {
      const res = engineUpdateMemberProfile(state, {
        ...payload,
        memberId: selectedMember.id,
      });
      if (res.ok) {
        setState(res.state);
        addToast('success', res.message);
      } else {
        addToast('error', res.message);
      }
      return res;
    },
    [state, selectedMember.id, addToast]
  );

  const bookSlot = useCallback(
    ({ offerId, slotId }) => {
      const currentNow = Date.now();
      setNow(currentNow);
      const res = engineBookSlot(state, {
        learnerId: selectedMember.id,
        offerId,
        slotId,
        now: currentNow,
      });
      if (res.ok) {
        setState(res.state);
        addToast('success', res.message);
      } else {
        addToast('error', res.message);
      }
      return res;
    },
    [state, selectedMember.id, addToast]
  );

  const cancelBooking = useCallback(
    (bookingId) => {
      const currentNow = Date.now();
      setNow(currentNow);
      const res = engineCancelBooking(state, {
        bookingId,
        actorId: selectedMember.id,
        now: currentNow,
      });
      if (res.ok) {
        setState(res.state);
        addToast('success', res.message);
      } else {
        addToast('error', res.message);
      }
      return res;
    },
    [state, selectedMember.id, addToast]
  );

  const completeBooking = useCallback(
    (bookingId) => {
      const currentNow = Date.now();
      setNow(currentNow);
      const res = engineCompleteBooking(state, {
        bookingId,
        actorId: selectedMember.id,
        now: currentNow,
      });
      if (res.ok) {
        setState(res.state);
        addToast('success', res.message);
      } else {
        addToast('error', res.message);
      }
      return res;
    },
    [state, selectedMember.id, addToast]
  );

  const rateBooking = useCallback(
    (bookingId, rating) => {
      const currentNow = Date.now();
      const res = engineRateBooking(state, {
        bookingId,
        actorId: selectedMember.id,
        rating,
        now: currentNow,
      });
      if (res.ok) {
        setState(res.state);
        addToast('success', res.message);
      } else {
        addToast('error', res.message);
      }
      return res;
    },
    [state, selectedMember.id, addToast]
  );

  const createOffer = useCallback(
    (payload) => {
      const currentNow = Date.now();
      setNow(currentNow);
      const res = engineCreateOffer(state, {
        ...payload,
        mentorId: selectedMember.id,
        now: currentNow,
      });
      if (res.ok) {
        setState(res.state);
        addToast('success', res.message);
      } else {
        addToast('error', res.message);
      }
      return res;
    },
    [state, selectedMember.id, addToast]
  );

  const resetDemo = useCallback(() => {
    const currentNow = Date.now();
    setNow(currentNow);
    const res = engineResetDemo(currentNow);
    if (res.ok) {
      setState(res.state);
      setSelectedMemberId('m-aarav');
      addToast('info', res.message);
    }
    return res;
  }, [addToast]);

  const reconcileMember = useCallback(
    (memberId = selectedMember.id) => engineReconcile(state, memberId),
    [state, selectedMember.id]
  );

  const value = {
    state,
    members: state.members,
    offers: state.offers,
    bookings: state.bookings,
    selectedMember,
    selectedMemberId: selectedMember.id,
    selectMember,
    darkMode,
    toggleDarkMode,
    focusMode,
    toggleFocusMode,
    wallpaperEnabled,
    toggleWallpaper,
    wallpaperMood,
    setWallpaperMood,
    geminiApiKey,
    setGeminiApiKey,
    geminiModel,
    setGeminiModel,
    updateProfile,
    toasts,
    addToast,
    dismissToast,
    now,
    isHydrating,
    bookSlot,
    cancelBooking,
    completeBooking,
    rateBooking,
    createOffer,
    resetDemo,
    reconcileMember,
  };

  return React.createElement(StoreContext.Provider, { value }, children);
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
