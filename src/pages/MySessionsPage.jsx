import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  CalendarDays,
  Clock,
  Coins,
  List,
  Star,
  XCircle,
} from 'lucide-react';
import { useStore } from '../store/useStore.js';
import {
  formatCountdown,
  formatDateTime,
  formatDayHeading,
  formatTimeOnly,
} from '../utils/format.js';
import { Avatar } from '../components/Avatar.jsx';
import { CancelModal } from '../components/CancelModal.jsx';

const STATUS_BADGE = {
  Booked: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
};

function StarRatingWidget({ booking, onRate }) {
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(0);

  if (booking.rating !== null && booking.rating !== undefined) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5" aria-label={`Rated ${booking.rating} out of 5`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`w-4 h-4 ${
                star <= booking.rating
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-300 dark:text-slate-600'
              }`}
            />
          ))}
        </div>
        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          Rated {booking.rating}/5
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
        Rate mentor:
      </span>
      <div className="flex items-center gap-1" role="group" aria-label="Rate this session 1 to 5 stars">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= hovered;
          return (
            <motion.button
              key={star}
              type="button"
              whileHover={reduceMotion ? undefined : { scale: 1.2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.9 }}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => onRate(booking.id, star)}
              aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
              className="p-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Star
                className={`w-5 h-5 transition-colors ${
                  active
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300 dark:text-slate-600 hover:text-amber-300'
                }`}
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function MySessionsPage({ onExploreMarketplace }) {
  const { bookings, offers, members, selectedMember, now, rateBooking } = useStore();
  const reduceMotion = useReducedMotion();
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'agenda'
  const [cancelling, setCancelling] = useState(null);

  const offersById = useMemo(() => new Map(offers.map((o) => [o.id, o])), [offers]);
  const membersById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const myBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.learnerId === selectedMember.id)
        .sort((a, b) => new Date(a.startISO).getTime() - new Date(b.startISO).getTime()),
    [bookings, selectedMember.id]
  );

  const counts = useMemo(
    () => ({
      All: myBookings.length,
      Booked: myBookings.filter((b) => b.status === 'Booked').length,
      Completed: myBookings.filter((b) => b.status === 'Completed').length,
      Cancelled: myBookings.filter((b) => b.status === 'Cancelled').length,
    }),
    [myBookings]
  );

  const visibleBookings = useMemo(() => {
    if (statusFilter === 'All') return myBookings;
    return myBookings.filter((b) => b.status === statusFilter);
  }, [myBookings, statusFilter]);

  // Agenda grouped by day for upcoming (Booked) or filtered sessions
  const agendaGroups = useMemo(() => {
    const groups = new Map();
    for (const b of visibleBookings) {
      const dayKey = new Date(b.startISO).toDateString();
      if (!groups.has(dayKey)) {
        groups.set(dayKey, {
          dayHeading: formatDayHeading(b.startISO),
          items: [],
        });
      }
      groups.get(dayKey).items.push(b);
    }
    return Array.from(groups.values());
  }, [visibleBookings]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            My Learning Sessions
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track upcoming sessions, cancel with instant refund preview, and rate mentors.
          </p>
        </div>

        {/* List / Agenda toggle */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              viewMode === 'list'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <List className="w-3.5 h-3.5" aria-hidden="true" />
            List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('agenda')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              viewMode === 'agenda'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
            Calendar Agenda
          </button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {['All', 'Booked', 'Completed', 'Cancelled'].map((tab) => {
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {counts[tab]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sessions Content */}
      {visibleBookings.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-500">
            <Calendar className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              No {statusFilter === 'All' ? '' : `${statusFilter.toLowerCase()} `}sessions found
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Browse the Marketplace to book a session with a peer mentor using your time credits.
            </p>
          </div>
          <button
            type="button"
            onClick={onExploreMarketplace}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-colors"
          >
            Browse Marketplace
          </button>
        </div>
      ) : viewMode === 'agenda' ? (
        <div className="space-y-4">
          {agendaGroups.map((group) => (
            <div
              key={group.dayHeading}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm"
            >
              <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 font-display font-bold text-sm text-slate-800 dark:text-slate-200">
                {group.dayHeading}
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {group.items.map((b) => {
                  const offer = offersById.get(b.offerId);
                  const mentor = membersById.get(b.mentorId);
                  return (
                    <div
                      key={b.id}
                      className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start sm:items-center gap-3">
                        <div className="px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold whitespace-nowrap">
                          {formatTimeOnly(b.startISO)}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-slate-900 dark:text-white">
                            {offer?.title || 'Skill Session'}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            with {mentor?.name} • {b.duration || offer?.duration || 60} min •{' '}
                            <span className="font-mono">{b.id}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            STATUS_BADGE[b.status]
                          }`}
                        >
                          {b.status}
                        </span>
                        {b.status === 'Booked' && (
                          <button
                            type="button"
                            onClick={() => setCancelling(b)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-rose-200 dark:border-rose-800 transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                        {b.status === 'Completed' && (
                          <StarRatingWidget booking={b} onRate={rateBooking} />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleBookings.map((b, idx) => {
            const offer = offersById.get(b.offerId);
            const mentor = membersById.get(b.mentorId);
            const countdown = b.status === 'Booked' ? formatCountdown(b.startISO, now) : null;

            return (
              <motion.article
                key={b.id}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.04, 0.28) }}
                whileHover={reduceMotion ? undefined : { y: -2 }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-shadow"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {b.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        STATUS_BADGE[b.status]
                      }`}
                    >
                      {b.status}
                    </span>
                    {countdown && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {countdown}
                      </span>
                    )}
                    {b.status === 'Cancelled' && b.refundAmount !== null && (
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                        Refunded {b.refundAmount} cr
                      </span>
                    )}
                  </div>

                  <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                    {offer?.title || 'Skill Session'}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                      <Avatar
                        name={mentor?.name || 'Mentor'}
                        color={mentor?.avatarColor}
                        size="xs"
                      />
                      {mentor?.name}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      {formatDateTime(b.startISO)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                      <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                      {b.cost} {b.cost === 1 ? 'credit' : 'credits'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start lg:self-center">
                  {b.status === 'Booked' && (
                    <button
                      type="button"
                      onClick={() => setCancelling(b)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                    >
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      Cancel Session
                    </button>
                  )}

                  {b.status === 'Completed' && (
                    <StarRatingWidget booking={b} onRate={rateBooking} />
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <CancelModal
        booking={cancelling}
        offerTitle={offersById.get(cancelling?.offerId)?.title || 'Skill Session'}
        isOpen={Boolean(cancelling)}
        onClose={() => setCancelling(null)}
      />
    </div>
  );
}
