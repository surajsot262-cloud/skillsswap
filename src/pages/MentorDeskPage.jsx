import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, LEVELS } from '../seed.js';
import { useStore } from '../store/useStore.js';
import {
  formatCountdown,
  formatDateTime,
  toLocalDateTimeInputValue,
} from '../utils/format.js';
import { Avatar } from '../components/Avatar.jsx';
import { LeaderboardCard } from '../components/LeaderboardCard.jsx';

export function MentorDeskPage() {
  const {
    offers,
    bookings,
    members,
    selectedMember,
    now,
    createOffer,
    completeBooking,
  } = useStore();

  const membersById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const offersById = useMemo(() => new Map(offers.map((o) => [o.id, o])), [offers]);

  // Create Offer Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [duration, setDuration] = useState(60);
  const [cost, setCost] = useState(2);
  const [slotInputs, setSlotInputs] = useState(() => [
    toLocalDateTimeInputValue(Date.now() + 24 * 3600000),
  ]);
  const [formError, setFormError] = useState(null);
  const [completionError, setCompletionError] = useState(null);

  const myOffers = useMemo(
    () => offers.filter((o) => o.mentorId === selectedMember.id),
    [offers, selectedMember.id]
  );

  const mentorBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.mentorId === selectedMember.id)
        .sort((a, b) => new Date(a.startISO).getTime() - new Date(b.startISO).getTime()),
    [bookings, selectedMember.id]
  );

  const sessionsTaught = useMemo(
    () => mentorBookings.filter((b) => b.status === 'Completed').length,
    [mentorBookings]
  );

  const creditsEarned = useMemo(
    () =>
      mentorBookings
        .filter((b) => b.status === 'Completed')
        .reduce((sum, b) => sum + b.cost, 0),
    [mentorBookings]
  );

  const addSlotInput = () => {
    const baseMs = Date.now() + (slotInputs.length + 2) * 24 * 3600000;
    setSlotInputs((prev) => [...prev, toLocalDateTimeInputValue(baseMs)]);
    setFormError(null);
  };

  const removeSlotInput = (index) => {
    setSlotInputs((prev) => prev.filter((_, idx) => idx !== index));
    setFormError(null);
  };

  const updateSlotInput = (index, val) => {
    setSlotInputs((prev) => prev.map((item, idx) => (idx === index ? val : item)));
    setFormError(null);
  };

  const handleSubmitOffer = (e) => {
    e.preventDefault();
    const cleanedSlots = slotInputs.filter((s) => s.trim() !== '');
    const res = createOffer({
      title,
      category,
      level,
      duration: Number(duration),
      cost: Number(cost),
      slots: cleanedSlots,
    });
    if (res.ok) {
      setFormError(null);
      setTitle('');
      setSlotInputs([toLocalDateTimeInputValue(Date.now() + 24 * 3600000)]);
    } else {
      setFormError(res.message);
    }
  };

  const handleMarkCompleted = (bookingId) => {
    const res = completeBooking(bookingId);
    if (res.ok) {
      setCompletionError(null);
    } else {
      setCompletionError({ bookingId, message: res.message });
    }
  };

  return (
    <div className="space-y-8">
      {/* Mini Stats */}
      <section aria-label="Mentor Statistics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Award className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Sessions Taught
            </div>
            <div className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              {sessionsTaught}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Coins className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Credits Earned
            </div>
            <div className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              {creditsEarned} cr
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <Calendar className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Published Offers
            </div>
            <div className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              {myOffers.length}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Offer Form */}
        <section
          aria-label="Create New Skill Offer"
          className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm"
        >
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Create a Skill Offer
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
            Share a skill to earn credits when sessions are completed.
          </p>

          <form onSubmit={handleSubmitOffer} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Skill Title
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setFormError(null);
                }}
                placeholder="e.g., TypeScript Generics Workshop"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {LEVELS.map((lv) => (
                    <option key={lv} value={lv}>
                      {lv}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Credit Cost (1–5)
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={1}
                  max={5}
                  step={1}
                  value={cost}
                  onChange={(e) => {
                    setCost(e.target.value);
                    setFormError(null);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Dynamic Time Slots */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Time Slots (future)
                </span>
                <button
                  type="button"
                  onClick={addSlotInput}
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add Slot
                </button>
              </div>

              {slotInputs.length === 0 ? (
                <div className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 text-center">
                  No slots added yet. Click &ldquo;Add Slot&rdquo; above.
                </div>
              ) : (
                <div className="space-y-2">
                  {slotInputs.map((slotVal, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <label htmlFor={`slot-input-${idx}`} className="sr-only">
                        Slot {idx + 1} date and time
                      </label>
                      <input
                        id={`slot-input-${idx}`}
                        type="datetime-local"
                        value={slotVal}
                        onChange={(e) => updateSlotInput(idx, e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeSlotInput(idx)}
                        aria-label={`Remove slot ${idx + 1}`}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs sm:text-sm font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 hover:brightness-110 text-white font-bold text-sm shadow-md transition-all"
            >
              Publish Offer
            </button>
          </form>
        </section>

        {/* Right Column: Bookings on My Offers + My Offers */}
        <div className="lg:col-span-7 space-y-6">
          {/* Bookings on My Offers */}
          <section
            aria-label="Bookings on My Offers"
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4"
          >
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Bookings on My Offers
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sorted chronologically. Credits are released to your wallet once you mark a
                started session as completed.
              </p>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500 dark:text-slate-400">
                No peer bookings on your offers yet.
              </div>
            ) : (
              <div className="space-y-3">
                {mentorBookings.map((b) => {
                  const learner = membersById.get(b.learnerId);
                  const offer = offersById.get(b.offerId);
                  const hasStarted = now >= new Date(b.startISO).getTime();
                  const rowError =
                    completionError?.bookingId === b.id ? completionError.message : null;

                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={learner?.name || 'Learner'}
                            color={learner?.avatarColor}
                            size="sm"
                          />
                          <div>
                            <div className="font-bold text-sm text-slate-900 dark:text-white">
                              {offer?.title || 'Skill Session'}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                              <span>Learner: {learner?.name}</span>
                              <span>•</span>
                              <span>{formatDateTime(b.startISO)}</span>
                              <span>•</span>
                              <span className="font-bold text-amber-600 dark:text-amber-400">
                                {b.cost} cr
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {b.status === 'Booked' ? (
                            <button
                              type="button"
                              onClick={() => handleMarkCompleted(b.id)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                                hasStarted
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Mark Completed
                            </button>
                          ) : (
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                b.status === 'Completed'
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              }`}
                            >
                              {b.status}
                            </span>
                          )}
                        </div>
                      </div>

                      {b.status === 'Booked' && !hasStarted && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          <span>{formatCountdown(b.startISO, now)} — completion unlocks at start time</span>
                        </div>
                      )}

                      {rowError && (
                        <div
                          role="alert"
                          className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-medium"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{rowError}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* My Offers List */}
          <section
            aria-label="My Offers"
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              My Offers ({myOffers.length})
            </h2>

            {myOffers.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500 dark:text-slate-400">
                You haven&apos;t published any offers yet. Create one using the form!
              </div>
            ) : (
              <div className="space-y-3">
                {myOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                          {offer.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {offer.category} • {offer.level} • {offer.duration}m • {offer.cost} cr
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {offer.slots.map((slot) => {
                        const learner = slot.bookedBy ? membersById.get(slot.bookedBy) : null;
                        const isPast = new Date(slot.startISO).getTime() <= now;
                        return (
                          <span
                            key={slot.id}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                              learner
                                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300'
                                : isPast
                                ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                                : 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            <span>{formatDateTime(slot.startISO)}</span>
                            <span>•</span>
                            <span>
                              {learner
                                ? `Booked (${learner.name.split(' ')[0]})`
                                : isPast
                                ? 'Past'
                                : 'Open'}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Mentor Leaderboard */}
      <LeaderboardCard />
    </div>
  );
}
