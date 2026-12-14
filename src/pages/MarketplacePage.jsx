import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Clock,
  Coins,
  FilterX,
  Search,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { getOfferRatingStats } from '../engine.js';
import { CATEGORIES, LEVELS } from '../seed.js';
import { useStore } from '../store/useStore.js';
import { Avatar } from '../components/Avatar.jsx';
import { BookModal } from '../components/BookModal.jsx';
import { Tilt3DCard } from '../components/Tilt3DCard.jsx';

const LEVEL_STYLES = {
  Beginner: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  Intermediate: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  Advanced: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
};

function OfferCard({ offer, mentor, isOwn, openSlotsCount, onBook, reduceMotion, index }) {
  const { average, count } = getOfferRatingStats(offer);
  const isFullyBooked = openSlotsCount === 0;

  return (
    <Tilt3DCard maxTilt={5}>
      <motion.article
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.3) }}
        className="group h-full flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:border-indigo-200 dark:hover:border-indigo-800 transition-all"
      >
      <div className="space-y-3.5">
        {/* Top Chips */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {offer.category}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                LEVEL_STYLES[offer.level] || ''
              }`}
            >
              {offer.level}
            </span>
          </div>

          {/* Rating */}
          {average !== null ? (
            <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span>{average}</span>
              <span className="text-slate-400 font-normal">({count})</span>
            </div>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800">
              New
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {offer.title}
        </h3>

        {/* Mentor row */}
        <div className="flex items-center gap-2.5">
          <Avatar
            name={mentor?.name || 'Mentor'}
            color={mentor?.avatarColor}
            size="sm"
          />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
              {mentor?.name}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" aria-hidden="true" />
                {offer.duration} min
              </span>
              <span>•</span>
              <span
                className={
                  isFullyBooked
                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                    : 'text-emerald-600 dark:text-emerald-400 font-semibold'
                }
              >
                {openSlotsCount} open {openSlotsCount === 1 ? 'slot' : 'slots'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer: Cost + CTA */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-extrabold text-sm">
          <Coins className="w-4 h-4" aria-hidden="true" />
          <span>
            {offer.cost} {offer.cost === 1 ? 'credit' : 'credits'}
          </span>
        </div>

        {isOwn ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-200 dark:border-indigo-800">
            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Your offer
          </span>
        ) : isFullyBooked ? (
          <button
            type="button"
            disabled
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold cursor-not-allowed border border-slate-200 dark:border-slate-700"
          >
            Fully Booked
          </button>
        ) : (
          <motion.button
            type="button"
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
            onClick={() => onBook(offer)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-110 text-white text-sm font-bold shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Book Slot
          </motion.button>
        )}
      </div>
    </motion.article>
    </Tilt3DCard>
  );
}

export function MarketplacePage({ onGoToSessions }) {
  const { offers, members, bookings, selectedMember, now, isHydrating } = useStore();
  const reduceMotion = useReducedMotion();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [bookingOffer, setBookingOffer] = useState(null);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
    }, 180);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const membersById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  const getOpenSlotsCount = (offer) =>
    offer.slots.filter(
      (s) => !s.bookedBy && new Date(s.startISO).getTime() > now
    ).length;

  // Optional Enhancement: "Recommended for you" based on categories member has booked before
  const recommendedOffers = useMemo(() => {
    const bookedOfferIds = new Set(
      bookings
        .filter((b) => b.learnerId === selectedMember.id)
        .map((b) => b.offerId)
    );
    const preferredCategories = new Set(
      offers.filter((o) => bookedOfferIds.has(o.id)).map((o) => o.category)
    );
    if (preferredCategories.size === 0) return [];

    return offers
      .filter(
        (o) =>
          o.mentorId !== selectedMember.id &&
          preferredCategories.has(o.category) &&
          !bookedOfferIds.has(o.id) &&
          getOpenSlotsCount(o) > 0
      )
      .slice(0, 3);
  }, [offers, bookings, selectedMember.id, now]);

  const filteredOffers = useMemo(() => {
    const list = offers.filter((offer) => {
      if (category !== 'All' && offer.category !== category) return false;
      if (level !== 'All' && offer.level !== level) return false;
      if (debouncedQuery) {
        const mentorName = (membersById.get(offer.mentorId)?.name || '').toLowerCase();
        const titleMatch = offer.title.toLowerCase().includes(debouncedQuery);
        const mentorMatch = mentorName.includes(debouncedQuery);
        if (!titleMatch && !mentorMatch) return false;
      }
      return true;
    });

    if (sortBy === 'cost-asc') {
      return [...list].sort((a, b) => a.cost - b.cost || a.title.localeCompare(b.title));
    }
    if (sortBy === 'cost-desc') {
      return [...list].sort((a, b) => b.cost - a.cost || a.title.localeCompare(b.title));
    }
    if (sortBy === 'rating-desc') {
      return [...list].sort((a, b) => {
        const ra = getOfferRatingStats(a).average ?? -1;
        const rb = getOfferRatingStats(b).average ?? -1;
        return rb - ra || b.ratings.length - a.ratings.length;
      });
    }
    return list;
  }, [offers, membersById, category, level, debouncedQuery, sortBy]);

  const hasActiveFilters =
    searchInput.trim() !== '' ||
    category !== 'All' ||
    level !== 'All' ||
    sortBy !== 'default';

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setCategory('All');
    setLevel('All');
    setSortBy('default');
  };

  return (
    <div className="space-y-8">
      {/* Recommended For You Row */}
      {recommendedOffers.length > 0 && !hasActiveFilters && (
        <section aria-label="Recommended for you" className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" aria-hidden="true" />
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Recommended for {selectedMember.name.split(' ')[0]}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Based on your past bookings
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedOffers.map((offer, i) => (
              <OfferCard
                key={`rec-${offer.id}`}
                offer={offer}
                mentor={membersById.get(offer.mentorId)}
                isOwn={offer.mentorId === selectedMember.id}
                openSlotsCount={getOpenSlotsCount(offer)}
                onBook={setBookingOffer}
                reduceMotion={reduceMotion}
                index={i}
              />
            ))}
          </div>
        </section>
      )}

      {/* Search, Filter & Sort Toolbar */}
      <section aria-label="Marketplace Filters" className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          {/* Search */}
          <div className="relative flex-1">
            <label htmlFor="marketplace-search" className="sr-only">
              Search offers by skill title or mentor name
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="marketplace-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Selects */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:w-auto">
            <div>
              <label htmlFor="filter-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="filter-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-level" className="sr-only">
                Filter by level
              </label>
              <select
                id="filter-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Levels</option>
                {LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    {lv}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sort-offers" className="sr-only">
                Sort offers
              </label>
              <select
                id="sort-offers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="default">Sort: Featured</option>
                <option value="cost-asc">Credit Cost: Low → High</option>
                <option value="cost-desc">Credit Cost: High → Low</option>
                <option value="rating-desc">Rating: High → Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Result Count & Clear Filters */}
        <div className="flex items-center justify-between text-sm">
          <div className="font-semibold text-slate-600 dark:text-slate-300">
            Showing <span className="text-slate-900 dark:text-white font-bold">{filteredOffers.length}</span>{' '}
            {filteredOffers.length === 1 ? 'skill offer' : 'skill offers'}
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-950 transition-colors"
            >
              <FilterX className="w-3.5 h-3.5" aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Offers Grid */}
      {isHydrating ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 skeleton-shimmer"
            />
          ))}
        </div>
      ) : filteredOffers.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-4">
          <svg
            viewBox="0 0 120 90"
            className="w-28 h-20 mx-auto text-indigo-400/70"
            aria-hidden="true"
          >
            <circle cx="52" cy="42" r="24" fill="currentColor" opacity="0.15" />
            <circle cx="52" cy="42" r="16" stroke="currentColor" strokeWidth="4" fill="none" />
            <line
              x1="64"
              y1="54"
              x2="82"
              y2="72"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              No matching skill offers
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Try clearing your search query or switching category and level filters.
            </p>
          </div>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors"
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOffers.map((offer, i) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              mentor={membersById.get(offer.mentorId)}
              isOwn={offer.mentorId === selectedMember.id}
              openSlotsCount={getOpenSlotsCount(offer)}
              onBook={setBookingOffer}
              reduceMotion={reduceMotion}
              index={i}
            />
          ))}
        </div>
      )}

      {/* Booking Modal */}
      <BookModal
        offer={bookingOffer}
        isOpen={Boolean(bookingOffer)}
        onClose={() => setBookingOffer(null)}
        onGoToSessions={onGoToSessions}
      />
    </div>
  );
}
