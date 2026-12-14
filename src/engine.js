import { CATEGORIES, INITIAL_CREDITS, LEVELS, createSeedState } from './seed.js';

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const MAX_ACTIVE_BOOKINGS = 3;

function cloneState(state) {
  return {
    ...state,
    members: state.members.map((m) => ({
      ...m,
      ledger: m.ledger.map((entry) => ({ ...entry })),
    })),
    offers: state.offers.map((o) => ({
      ...o,
      slots: o.slots.map((s) => ({ ...s })),
      ratings: o.ratings.map((r) => (typeof r === 'object' ? { ...r } : r)),
    })),
    bookings: state.bookings.map((b) => ({ ...b })),
  };
}

function generateBookingId(existingBookings) {
  const used = new Set(existingBookings.map((b) => b.id));
  for (let i = 0; i < 100; i += 1) {
    const num = 2000 + Math.floor(Math.random() * 7999);
    const candidate = `SW-2026-${num}`;
    if (!used.has(candidate)) return candidate;
  }
  return `SW-2026-${Date.now().toString().slice(-5)}`;
}

function generateLedgerId(members) {
  let maxSeq = 0;
  for (const member of members) {
    for (const entry of member.ledger) {
      const match = /^led-(\d+)$/.exec(entry.id || '');
      if (match) {
        const n = Number(match[1]);
        if (n > maxSeq) maxSeq = n;
      }
    }
  }
  return `led-${maxSeq + 1}`;
}

/**
 * Pure helper to verify wallet balance === 10 + sum(ledger amounts).
 * Accepts either (state, memberId) or a member object directly.
 */
export function reconcile(stateOrMember, memberId) {
  const member =
    stateOrMember && Array.isArray(stateOrMember.members)
      ? stateOrMember.members.find((m) => m.id === memberId)
      : stateOrMember;

  if (!member) {
    return {
      ok: false,
      memberId: memberId || null,
      balance: 0,
      expected: INITIAL_CREDITS,
      ledgerSum: 0,
      message: 'Member not found.',
    };
  }

  const ledgerSum = member.ledger.reduce(
    (sum, entry) => sum + Number(entry.amount || 0),
    0
  );
  const expected = INITIAL_CREDITS + ledgerSum;
  const ok = member.balance === expected;

  return {
    ok,
    memberId: member.id,
    balance: member.balance,
    expected,
    ledgerSum,
  };
}

/**
 * Computes average rating & count for an offer.
 */
export function getOfferRatingStats(offer) {
  const ratings = offer?.ratings || [];
  if (ratings.length === 0) {
    return { average: null, count: 0 };
  }
  const sum = ratings.reduce(
    (acc, item) => acc + (typeof item === 'number' ? item : Number(item.rating || 0)),
    0
  );
  return {
    average: Number((sum / ratings.length).toFixed(1)),
    count: ratings.length,
  };
}

/**
 * Computes refund preview for cancelling a booking at `now`.
 */
export function getRefundPreview(booking, now = Date.now()) {
  const startMs = new Date(booking.startISO).getTime();
  const msRemaining = startMs - now;
  const isFullRefund = msRemaining >= TWO_HOURS_MS;
  const refundAmount = isFullRefund
    ? booking.cost
    : Math.floor(booking.cost / 2);

  const previewText = isFullRefund
    ? `You'll get ${refundAmount} ${refundAmount === 1 ? 'credit' : 'credits'} back`
    : `Less than 2 hours left: 50% refund = ${refundAmount} ${refundAmount === 1 ? 'credit' : 'credits'}`;

  return {
    isFullRefund,
    refundAmount,
    msRemaining,
    previewText,
  };
}

/**
 * Pure booking engine function.
 * Enforces exact validation order:
 * 1. Own offer
 * 2. Slot taken
 * 3. Slot in the past
 * 4. >= 3 active Booked sessions
 * 5. Overlapping with another Booked session
 * 6. Insufficient credits
 */
export function bookSlot(state, { learnerId, offerId, slotId, now = Date.now() }) {
  const learner = state.members.find((m) => m.id === learnerId);
  const offer = state.offers.find((o) => o.id === offerId);
  const slot = offer?.slots.find((s) => s.id === slotId);

  if (!learner || !offer || !slot) {
    return { ok: false, message: 'Selected member, offer, or slot could not be found.' };
  }

  // 1. Own offer
  if (offer.mentorId === learnerId) {
    return { ok: false, message: "You can't book your own offer." };
  }

  // 2. Slot taken
  if (slot.bookedBy !== null || slot.bookingId !== null) {
    return { ok: false, message: 'This slot has already been taken.' };
  }

  // 3. Slot in the past (real current time)
  const newStart = new Date(slot.startISO).getTime();
  if (Number.isNaN(newStart) || newStart <= now) {
    return { ok: false, message: 'This slot is in the past.' };
  }

  // 4. Learner already has 3 Booked sessions
  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      message: 'Booking limit reached: you can have at most 3 active bookings.',
    };
  }

  // 5. Overlapping with learner's other Booked session
  const newEnd = newStart + offer.duration * 60 * 1000;
  for (const existing of activeBookings) {
    const existingOffer = state.offers.find((o) => o.id === existing.offerId);
    const existingDuration = existing.duration || existingOffer?.duration || 60;
    const existingStart = new Date(existing.startISO).getTime();
    const existingEnd = existingStart + existingDuration * 60 * 1000;
    if (newStart < existingEnd && existingStart < newEnd) {
      return {
        ok: false,
        message: 'This overlaps with another session you have booked.',
      };
    }
  }

  // 6. Insufficient credits
  if (learner.balance < offer.cost) {
    return {
      ok: false,
      message: `Not enough credits. You need ${offer.cost}, you have ${learner.balance}.`,
    };
  }

  // Apply immutable state transition
  const nextState = cloneState(state);
  const nextLearner = nextState.members.find((m) => m.id === learnerId);
  const nextOffer = nextState.offers.find((o) => o.id === offerId);
  const nextSlot = nextOffer.slots.find((s) => s.id === slotId);

  const bookingId = generateBookingId(nextState.bookings);
  const ledgerId = generateLedgerId(nextState.members);
  const nowISO = new Date(now).toISOString();

  nextLearner.balance -= offer.cost;
  nextLearner.ledger.push({
    id: ledgerId,
    type: 'booking',
    amount: -offer.cost,
    date: nowISO,
    bookingId,
    skillTitle: offer.title,
    note: `Booked "${offer.title}" (${offer.duration}m)`,
  });

  nextSlot.bookedBy = learnerId;
  nextSlot.bookingId = bookingId;

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    startISO: slot.startISO,
    duration: offer.duration,
    cost: offer.cost,
    status: 'Booked',
    createdAt: nowISO,
    rating: null,
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
  };

  nextState.bookings.push(newBooking);

  return {
    ok: true,
    message: `Session booked! Booking ID: ${bookingId}`,
    state: nextState,
    booking: newBooking,
  };
}

/**
 * Pure cancellation engine function.
 * >= 2h before start: full refund; < 2h: Math.floor(cost / 2).
 * Frees the slot, sets status Cancelled, writes 'refund' ledger entry even when refund is 0.
 */
export function cancelBooking(state, { bookingId, actorId, now = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.' };
  }

  if (actorId && booking.learnerId !== actorId) {
    return { ok: false, message: 'Only the learner who booked this session can cancel it.' };
  }

  if (booking.status === 'Completed') {
    return { ok: false, message: 'Completed sessions cannot be cancelled.' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, message: 'This session is already cancelled.' };
  }

  const { isFullRefund, refundAmount } = getRefundPreview(booking, now);

  const nextState = cloneState(state);
  const nextBooking = nextState.bookings.find((b) => b.id === bookingId);
  const nextLearner = nextState.members.find((m) => m.id === booking.learnerId);
  const nextOffer = nextState.offers.find((o) => o.id === booking.offerId);
  const nextSlot = nextOffer?.slots.find((s) => s.id === booking.slotId);

  const nowISO = new Date(now).toISOString();
  const ledgerId = generateLedgerId(nextState.members);
  const skillTitle = nextOffer ? nextOffer.title : 'Skill Session';

  if (nextSlot && (nextSlot.bookingId === booking.id || nextSlot.bookedBy === booking.learnerId)) {
    nextSlot.bookedBy = null;
    nextSlot.bookingId = null;
  }

  nextBooking.status = 'Cancelled';
  nextBooking.cancelledAt = nowISO;
  nextBooking.refundAmount = refundAmount;

  nextLearner.balance += refundAmount;
  nextLearner.ledger.push({
    id: ledgerId,
    type: 'refund',
    amount: refundAmount,
    date: nowISO,
    bookingId: booking.id,
    skillTitle,
    note: isFullRefund
      ? `Full refund (${refundAmount} ${refundAmount === 1 ? 'credit' : 'credits'}) — cancelled ≥2h before start`
      : `50% late-cancel refund (${refundAmount} of ${booking.cost} credits) — <2h before start`,
  });

  return {
    ok: true,
    message: `Booking ${booking.id} cancelled. Refunded ${refundAmount} ${refundAmount === 1 ? 'credit' : 'credits'}.`,
    state: nextState,
    refundAmount,
    isFullRefund,
  };
}

/**
 * Pure session completion engine function.
 * Allowed only if status === 'Booked' AND now >= startISO.
 * Credits mentor wallet with an 'earning' ledger entry.
 */
export function completeBooking(state, { bookingId, actorId, now = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.' };
  }

  if (actorId && booking.mentorId !== actorId) {
    return { ok: false, message: 'Only the mentor can mark this session completed.' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, message: "A cancelled session can't be completed." };
  }

  if (booking.status === 'Completed') {
    return { ok: false, message: 'This session has already been completed.' };
  }

  const startMs = new Date(booking.startISO).getTime();
  if (now < startMs) {
    return { ok: false, message: 'You can only complete a session after it has started.' };
  }

  const nextState = cloneState(state);
  const nextBooking = nextState.bookings.find((b) => b.id === bookingId);
  const nextMentor = nextState.members.find((m) => m.id === booking.mentorId);
  const nextOffer = nextState.offers.find((o) => o.id === booking.offerId);

  const nowISO = new Date(now).toISOString();
  const ledgerId = generateLedgerId(nextState.members);
  const skillTitle = nextOffer ? nextOffer.title : 'Skill Session';

  nextBooking.status = 'Completed';
  nextBooking.completedAt = nowISO;

  nextMentor.balance += booking.cost;
  nextMentor.ledger.push({
    id: ledgerId,
    type: 'earning',
    amount: booking.cost,
    date: nowISO,
    bookingId: booking.id,
    skillTitle,
    note: `Earned ${booking.cost} ${booking.cost === 1 ? 'credit' : 'credits'} teaching "${skillTitle}"`,
  });

  return {
    ok: true,
    message: `Session completed! +${booking.cost} ${booking.cost === 1 ? 'credit' : 'credits'} earned.`,
    state: nextState,
  };
}

/**
 * Pure session rating engine function.
 * Allowed once on a Completed session. Updates offer ratings immediately.
 */
export function rateBooking(state, { bookingId, actorId, rating, now = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.' };
  }

  if (actorId && booking.learnerId !== actorId) {
    return { ok: false, message: 'Only the learner can rate this session.' };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, message: 'You can only rate a completed session.' };
  }

  if (booking.rating !== null && booking.rating !== undefined) {
    return { ok: false, message: 'You have already rated this session.' };
  }

  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { ok: false, message: 'Rating must be a whole number from 1 to 5.' };
  }

  const nextState = cloneState(state);
  const nextBooking = nextState.bookings.find((b) => b.id === bookingId);
  const nextOffer = nextState.offers.find((o) => o.id === booking.offerId);
  const nowISO = new Date(now).toISOString();

  nextBooking.rating = numericRating;
  if (nextOffer) {
    nextOffer.ratings.push({
      bookingId: booking.id,
      learnerId: booking.learnerId,
      rating: numericRating,
      createdAt: nowISO,
    });
  }

  return {
    ok: true,
    message: `Rated ${numericRating}/5 stars! Thank you for your feedback.`,
    state: nextState,
  };
}

/**
 * Pure offer creation engine function.
 * Validates title (>=3 chars), category, level, duration (30|60), cost (1-5 int),
 * >=1 slot, all slots in the future, no duplicate slots.
 */
export function createOffer(
  state,
  { mentorId, title, category, level, duration, cost, slots, now = Date.now() }
) {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { ok: false, message: 'Mentor account not found.', field: 'mentorId' };
  }

  const trimmedTitle = String(title || '').trim();
  if (trimmedTitle.length < 3) {
    return {
      ok: false,
      message: 'Title must be at least 3 characters.',
      field: 'title',
    };
  }

  if (!CATEGORIES.includes(category)) {
    return {
      ok: false,
      message: 'Please select a valid category.',
      field: 'category',
    };
  }

  if (!LEVELS.includes(level)) {
    return {
      ok: false,
      message: 'Please select a valid skill level.',
      field: 'level',
    };
  }

  const numDuration = Number(duration);
  if (numDuration !== 30 && numDuration !== 60) {
    return {
      ok: false,
      message: 'Duration must be 30 or 60 minutes.',
      field: 'duration',
    };
  }

  const numCost = Number(cost);
  if (!Number.isInteger(numCost) || numCost < 1 || numCost > 5) {
    return {
      ok: false,
      message: 'Credit cost must be an integer between 1 and 5.',
      field: 'cost',
    };
  }

  if (!Array.isArray(slots) || slots.length === 0) {
    return {
      ok: false,
      message: 'Add at least one time slot.',
      field: 'slots',
    };
  }

  const parsedSlots = [];
  const seenTimestamps = new Set();

  for (let i = 0; i < slots.length; i += 1) {
    const raw = typeof slots[i] === 'string' ? slots[i] : slots[i]?.startISO;
    const ms = new Date(raw).getTime();
    if (!raw || Number.isNaN(ms)) {
      return {
        ok: false,
        message: 'One or more time slots have an invalid date/time.',
        field: 'slots',
      };
    }
    if (ms <= now) {
      return {
        ok: false,
        message: 'All time slots must be in the future.',
        field: 'slots',
      };
    }
    // Deduplicate to the minute
    const minuteBucket = Math.floor(ms / 60000);
    if (seenTimestamps.has(minuteBucket)) {
      return {
        ok: false,
        message: 'Duplicate time slots are not allowed.',
        field: 'slots',
      };
    }
    seenTimestamps.add(minuteBucket);
    parsedSlots.push({
      ms,
      startISO: new Date(ms).toISOString(),
    });
  }

  parsedSlots.sort((a, b) => a.ms - b.ms);

  const nextState = cloneState(state);
  const existingNumbers = nextState.offers.map((o) => {
    const m = /^off-(\d+)$/.exec(o.id);
    return m ? Number(m[1]) : 0;
  });
  const nextNum = (existingNumbers.length ? Math.max(...existingNumbers) : 0) + 1;
  const offerId = `off-${nextNum}`;

  const newOffer = {
    id: offerId,
    title: trimmedTitle,
    mentorId,
    category,
    level,
    duration: numDuration,
    cost: numCost,
    slots: parsedSlots.map((s, idx) => ({
      id: `slot-${nextNum}-${idx + 1}`,
      startISO: s.startISO,
      bookedBy: null,
      bookingId: null,
    })),
    ratings: [],
  };

  nextState.offers.unshift(newOffer);

  return {
    ok: true,
    message: `Offer "${trimmedTitle}" created with ${newOffer.slots.length} time slot${newOffer.slots.length === 1 ? '' : 's'}!`,
    state: nextState,
    offer: newOffer,
  };
}

/**
 * Pure profile update function. Keeps balance & ledger untouched.
 */
export function updateMemberProfile(
  state,
  { memberId, name, role, email, bio, skills, weeklyGoalHours, avatarColor }
) {
  const member = state.members.find((m) => m.id === memberId);
  if (!member) {
    return { ok: false, message: 'Member not found.' };
  }

  const trimmedName = String(name || '').trim();
  if (trimmedName.length < 2) {
    return { ok: false, message: 'Name must be at least 2 characters.', field: 'name' };
  }

  const parsedGoal = Number(weeklyGoalHours);
  if (Number.isNaN(parsedGoal) || parsedGoal < 1 || parsedGoal > 40) {
    return {
      ok: false,
      message: 'Weekly learning goal must be between 1 and 40 hours.',
      field: 'weeklyGoalHours',
    };
  }

  const nextState = cloneState(state);
  const nextMember = nextState.members.find((m) => m.id === memberId);
  nextMember.name = trimmedName;
  nextMember.role = String(role || '').trim();
  nextMember.email = String(email || '').trim();
  nextMember.bio = String(bio || '').trim();
  nextMember.skills = String(skills || '').trim();
  nextMember.weeklyGoalHours = parsedGoal;
  if (avatarColor) {
    nextMember.avatarColor = avatarColor;
  }

  return {
    ok: true,
    message: `Profile updated for ${trimmedName}.`,
    state: nextState,
    member: nextMember,
  };
}

/**
 * Pure reset function restoring fresh relative-to-now demo data.
 */
export function resetDemo(now = Date.now()) {
  return {
    ok: true,
    message: 'Demo data reset to fresh state.',
    state: createSeedState(now),
  };
}
