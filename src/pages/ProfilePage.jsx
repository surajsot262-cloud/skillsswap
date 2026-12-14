import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Save,
  Sparkles,
  User,
} from 'lucide-react';
import { useStore } from '../store/useStore.js';
import { Avatar } from '../components/Avatar.jsx';

const AVATAR_COLORS = [
  '#6366f1',
  '#ec4899',
  '#10b981',
  '#f59e0b',
  '#06b6d4',
  '#8b5cf6',
  '#ef4444',
  '#14b8a6',
];

export function ProfilePage() {
  const {
    selectedMember,
    updateProfile,
    geminiApiKey,
    setGeminiApiKey,
    geminiModel,
    setGeminiModel,
  } = useStore();

  const [name, setName] = useState(selectedMember.name || '');
  const [role, setRole] = useState(selectedMember.role || '');
  const [email, setEmail] = useState(selectedMember.email || '');
  const [bio, setBio] = useState(selectedMember.bio || '');
  const [skills, setSkills] = useState(selectedMember.skills || '');
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(
    selectedMember.weeklyGoalHours || 4
  );
  const [avatarColor, setAvatarColor] = useState(
    selectedMember.avatarColor || '#6366f1'
  );
  const [error, setError] = useState(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const [keyInput, setKeyInput] = useState(geminiApiKey);
  const [showKey, setShowKey] = useState(false);

  // Sync form when user switches active member
  useEffect(() => {
    setName(selectedMember.name || '');
    setRole(selectedMember.role || '');
    setEmail(selectedMember.email || '');
    setBio(selectedMember.bio || '');
    setSkills(selectedMember.skills || '');
    setWeeklyGoalHours(selectedMember.weeklyGoalHours || 4);
    setAvatarColor(selectedMember.avatarColor || '#6366f1');
    setError(null);
    setSavedFlag(false);
  }, [selectedMember]);

  useEffect(() => {
    setKeyInput(geminiApiKey);
  }, [geminiApiKey]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const res = updateProfile({
      name,
      role,
      email,
      bio,
      skills,
      weeklyGoalHours,
      avatarColor,
    });
    if (res.ok) {
      setError(null);
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2500);
    } else {
      setError(res.message);
    }
  };

  const handleSaveKey = (e) => {
    e.preventDefault();
    setGeminiApiKey(keyInput);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Personal Information Form */}
      <section
        aria-label="Personal Information"
        className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5"
      >
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <Avatar name={name || selectedMember.name} color={avatarColor} size="lg" />
          <div>
            <h2 className="font-display font-extrabold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-500" aria-hidden="true" />
              Personal Information
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Update your display name, bio, learning goal, and avatar color. Changes sync
              across Marketplace, Leaderboard, and Wallet.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                placeholder="Enter your name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label
                htmlFor="profile-role"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Role / Headline
              </label>
              <input
                id="profile-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., CS Student & React Mentor"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label
                htmlFor="profile-goal"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Weekly Learning Goal (hours)
              </label>
              <input
                id="profile-goal"
                type="number"
                min={1}
                max={40}
                value={weeklyGoalHours}
                onChange={(e) => {
                  setWeeklyGoalHours(e.target.value);
                  setError(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-skills"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Skills &amp; Interests
            </label>
            <input
              id="profile-skills"
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="React, Figma, Guitar, Spanish..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="profile-bio"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Bio / About Me
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell peers what you teach and what you'd love to learn..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              Avatar Color
            </span>
            <div className="flex flex-wrap gap-2">
              {AVATAR_COLORS.map((hex) => {
                const selected = avatarColor === hex;
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAvatarColor(hex)}
                    aria-label={`Select color ${hex}`}
                    style={{ backgroundColor: hex }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white transition-transform ${
                      selected ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {selected && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs sm:text-sm font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 hover:brightness-110 text-white text-sm font-bold shadow-md transition-all"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save Personal Info</span>
            </button>
            {savedFlag && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Check className="w-4 h-4" /> Saved!
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Gemini API Key Settings Card */}
      <section
        aria-label="Gemini AI Configuration"
        className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Gemini AI Doubt Chatbox Key
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stored only in your browser&apos;s localStorage.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveKey} className="space-y-3">
          <div>
            <label
              htmlFor="profile-gemini-key"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Gemini API Key
            </label>
            <div className="relative">
              <KeyRound
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="profile-gemini-key"
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Paste your Gemini API key (AIza...)"
                className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-gemini-model"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Gemini Model
            </label>
            <select
              id="profile-gemini-model"
              value={geminiModel}
              onChange={(e) => setGeminiModel(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Recommended)</option>
              <option value="gemini-3.5-flash">gemini-3.5-flash</option>
              <option value="gemini-2.5-flash-lite">gemini-2.5-flash-lite</option>
              <option value="gemini-2.5-flash">gemini-2.5-flash</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              className="flex-1 py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              Save API Key
            </button>
            {geminiApiKey && (
              <button
                type="button"
                onClick={() => {
                  setKeyInput('');
                  setGeminiApiKey('');
                }}
                className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Need a free key? Create one in{' '}
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noreferrer"
            className="font-bold text-indigo-600 dark:text-indigo-400 underline"
          >
            Google AI Studio
          </a>{' '}
          and paste it above or directly in the floating <strong>Ask Gemini AI</strong>{' '}
          chatbox.
        </p>
      </section>
    </div>
  );
}
