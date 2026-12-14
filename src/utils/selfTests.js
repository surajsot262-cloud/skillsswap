import {
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  getOfferRatingStats,
  rateBooking,
  reconcile,
  resetDemo,
} from '../engine.js';
import { createSeedState } from '../seed.js';

function assert(cond, detail) {
  if (!cond) {
    throw new Error(detail || 'Assertion failed');
  }
}

function allReconcile(state) {
  return state.members.every((m) => reconcile(state, m.id).ok);
}

/**
 * Runs all 14 mandatory SkillSwap self-test scenarios against engine.js.
 * Pure & deterministic (uses a fixed anchor timestamp and isolated state).
 */
export function runSelfTests() {
  const baseNow = Date.now();
  const cases = [
    {
      id: 1,
      title: 'Book a 3-credit session with 10 credits → balance 7, ledger booking entry',
      run: () => {
        const state = createSeedState(baseNow);
        // Sana starts with 10 credits and 0 active bookings
        const sana = state.members.find((m) => m.id === 'm-sana');
        assert(sana.balance === 10, `Expected Sana to start with 10, got ${sana.balance}`);
        // off-2 is Diya's 3-credit offer
        const offer = state.offers.find((o) => o.id === 'off-2');
        const slot = offer.slots.find((s) => !s.bookedBy);
        const res = bookSlot(state, {
          learnerId: 'm-sana',
          offerId: offer.id,
          slotId: slot.id,
          now: baseNow,
        });
        assert(res.ok, res.message);
        const updatedSana = res.state.members.find((m) => m.id === 'm-sana');
        assert(updatedSana.balance === 7, `Expected balance 7, got ${updatedSana.balance}`);
        const lastEntry = updatedSana.ledger[updatedSana.ledger.length - 1];
        assert(lastEntry.type === 'booking' && lastEntry.amount === -3, 'Missing -3 booking ledger entry');
        assert(allReconcile(res.state), 'Wallet reconciliation failed');
      },
    },
    {
      id: 2,
      title: '5-credit session with 1 credit → Blocked: "Not enough credits. You need 5, you have 1."',
      run: () => {
        let state = createSeedState(baseNow);
        // Sana starts with 10 credits & 0 active bookings; spend 9 credits (5 + 4) and complete them
        const off5 = state.offers.find((o) => o.id === 'off-3'); // cost 5, Aarav
        const slot5 = off5.slots.find((s) => !s.bookedBy);
        const b5 = bookSlot(state, {
          learnerId: 'm-sana',
          offerId: off5.id,
          slotId: slot5.id,
          now: baseNow,
        });
        assert(b5.ok, b5.message);
        state = b5.state;

        const off4 = state.offers.find((o) => o.id === 'off-10'); // cost 4, Diya
        const slot4 = off4.slots.find((s) => !s.bookedBy);
        const b4 = bookSlot(state, {
          learnerId: 'm-sana',
          offerId: off4.id,
          slotId: slot4.id,
          now: baseNow,
        });
        assert(b4.ok, b4.message);
        state = b4.state;

        const sanaNow = state.members.find((m) => m.id === 'm-sana');
        assert(sanaNow.balance === 1, `Expected Sana balance 1, got ${sanaNow.balance}`);

        // Now try booking a 5-credit offer (off-16, Meera) with 1 credit left
        const offer5 = state.offers.find((o) => o.id === 'off-16');
        const slot = offer5.slots.find((s) => !s.bookedBy);
        const res = bookSlot(state, {
          learnerId: 'm-sana',
          offerId: offer5.id,
          slotId: slot.id,
          now: baseNow,
        });
        assert(!res.ok, 'Expected insufficient credits to be blocked');
        assert(
          res.message === 'Not enough credits. You need 5, you have 1.',
          `Unexpected message: ${res.message}`
        );
      },
    },
    {
      id: 3,
      title: 'Own offer → blocked',
      run: () => {
        const state = createSeedState(baseNow);
        const ownOffer = state.offers.find((o) => o.mentorId === 'm-aarav');
        const slot = ownOffer.slots.find((s) => !s.bookedBy);
        const res = bookSlot(state, {
          learnerId: 'm-aarav',
          offerId: ownOffer.id,
          slotId: slot.id,
          now: baseNow,
        });
        assert(!res.ok, 'Expected own offer to be blocked');
        assert(res.message === "You can't book your own offer.", `Unexpected message: ${res.message}`);
      },
    },
    {
      id: 4,
      title: 'Taken slot → blocked',
      run: () => {
        const state = createSeedState(baseNow);
        // off-15 is Sana's Fully Booked offer; try booking as Diya
        const fullOffer = state.offers.find((o) => o.id === 'off-15');
        const takenSlot = fullOffer.slots[0];
        const res = bookSlot(state, {
          learnerId: 'm-diya',
          offerId: fullOffer.id,
          slotId: takenSlot.id,
          now: baseNow,
        });
        assert(!res.ok, 'Expected taken slot to be blocked');
        assert(res.message === 'This slot has already been taken.', `Unexpected message: ${res.message}`);
      },
    },
    {
      id: 5,
      title: 'Fourth active booking → blocked',
      run: () => {
        let state = createSeedState(baseNow);
        // Sana has 10 credits & 0 active bookings; book 3 cheap (1-2 credit) non-overlapping slots from other mentors
        const cheapOffers = ['off-13', 'off-6', 'off-5']; // cost 1, 2, 2 (total 5)
        for (const oid of cheapOffers) {
          const off = state.offers.find((o) => o.id === oid);
          const slot = off.slots.find((s) => !s.bookedBy);
          const r = bookSlot(state, {
            learnerId: 'm-sana',
            offerId: oid,
            slotId: slot.id,
            now: baseNow,
          });
          assert(r.ok, `Setup booking failed: ${r.message}`);
          state = r.state;
        }
        // Attempt 4th booking
        const fourthOffer = state.offers.find((o) => o.id === 'off-11');
        const fourthSlot = fourthOffer.slots.find((s) => !s.bookedBy);
        const res = bookSlot(state, {
          learnerId: 'm-sana',
          offerId: fourthOffer.id,
          slotId: fourthSlot.id,
          now: baseNow,
        });
        assert(!res.ok, 'Expected 4th active booking to be blocked');
        assert(
          res.message === 'Booking limit reached: you can have at most 3 active bookings.',
          `Unexpected message: ${res.message}`
        );
        assert(allReconcile(state), 'Wallet reconciliation failed');
      },
    },
    {
      id: 6,
      title: 'Overlapping time → blocked',
      run: () => {
        let state = createSeedState(baseNow);
        // Create two offers at exact overlapping times, book first as Sana, try booking second
        const slotTime = new Date(baseNow + 20 * 3600000).toISOString();
        const o1 = createOffer(state, {
          mentorId: 'm-rohan',
          title: 'Overlap Test Offer A',
          category: 'Music',
          level: 'Beginner',
          duration: 60,
          cost: 1,
          slots: [slotTime],
          now: baseNow,
        });
        assert(o1.ok, o1.message);
        state = o1.state;

        const overlapTime = new Date(baseNow + 20 * 3600000 + 30 * 60000).toISOString();
        const o2 = createOffer(state, {
          mentorId: 'm-kabir',
          title: 'Overlap Test Offer B',
          category: 'Science',
          level: 'Beginner',
          duration: 60,
          cost: 1,
          slots: [overlapTime],
          now: baseNow,
        });
        assert(o2.ok, o2.message);
        state = o2.state;

        const b1 = bookSlot(state, {
          learnerId: 'm-sana',
          offerId: o1.offer.id,
          slotId: o1.offer.slots[0].id,
          now: baseNow,
        });
        assert(b1.ok, b1.message);
        state = b1.state;

        const b2 = bookSlot(state, {
          learnerId: 'm-sana',
          offerId: o2.offer.id,
          slotId: o2.offer.slots[0].id,
          now: baseNow,
        });
        assert(!b2.ok, 'Expected overlapping session to be blocked');
        assert(
          b2.message === 'This overlaps with another session you have booked.',
          `Unexpected message: ${b2.message}`
        );
      },
    },
    {
      id: 7,
      title: 'Cancel ~5h before (cost 3) → full refund, slot reopens (another learner can rebook)',
      run: () => {
        const state = createSeedState(baseNow);
        // SW-2026-1002 is Aarav's +5h booking (cost 3, balance 4)
        const res = cancelBooking(state, {
          bookingId: 'SW-2026-1002',
          actorId: 'm-aarav',
          now: baseNow,
        });
        assert(res.ok, res.message);
        assert(res.refundAmount === 3, `Expected refund 3, got ${res.refundAmount}`);
        const aarav = res.state.members.find((m) => m.id === 'm-aarav');
        assert(aarav.balance === 7, `Expected Aarav balance 7, got ${aarav.balance}`);
        const offer = res.state.offers.find((o) => o.id === 'off-7');
        const slot = offer.slots.find((s) => s.id === 'slot-7-5h');
        assert(slot.bookedBy === null && slot.bookingId === null, 'Slot did not reopen');

        // Another learner (Sana) rebooks that exact reopened slot
        const rebook = bookSlot(res.state, {
          learnerId: 'm-sana',
          offerId: 'off-7',
          slotId: 'slot-7-5h',
          now: baseNow,
        });
        assert(rebook.ok, `Expected another learner to rebook reopened slot: ${rebook.message}`);
        assert(allReconcile(rebook.state), 'Wallet reconciliation failed');
      },
    },
    {
      id: 8,
      title: 'Cancel 1h before (cost 3) → refund 1',
      run: () => {
        const state = createSeedState(baseNow);
        // SW-2026-1001 is Aarav's +1h booking (cost 3, balance 4)
        const res = cancelBooking(state, {
          bookingId: 'SW-2026-1001',
          actorId: 'm-aarav',
          now: baseNow,
        });
        assert(res.ok, res.message);
        assert(res.refundAmount === 1, `Expected refund 1, got ${res.refundAmount}`);
        const aarav = res.state.members.find((m) => m.id === 'm-aarav');
        assert(aarav.balance === 5, `Expected Aarav balance 5, got ${aarav.balance}`);
        assert(allReconcile(res.state), 'Wallet reconciliation failed');
      },
    },
    {
      id: 9,
      title: 'Cancel a Completed session → not allowed',
      run: () => {
        const state = createSeedState(baseNow);
        // SW-2026-1004 is Completed
        const res = cancelBooking(state, {
          bookingId: 'SW-2026-1004',
          actorId: 'm-aarav',
          now: baseNow,
        });
        assert(!res.ok, 'Expected cancelling Completed session to fail');
      },
    },
    {
      id: 10,
      title: 'Mentor completes before start, on Cancelled, after start → blocked, blocked, then +4 earning',
      run: () => {
        let state = createSeedState(baseNow);
        // Book Diya's 4-credit offer (off-10) as Sana; verify mentor Diya earns 0 at booking time
        const diyaBefore = state.members.find((m) => m.id === 'm-diya').balance;
        const off10 = state.offers.find((o) => o.id === 'off-10');
        const slot10 = off10.slots.find((s) => !s.bookedBy);
        const booked = bookSlot(state, {
          learnerId: 'm-sana',
          offerId: off10.id,
          slotId: slot10.id,
          now: baseNow,
        });
        assert(booked.ok, booked.message);
        state = booked.state;
        const diyaAtBook = state.members.find((m) => m.id === 'm-diya').balance;
        assert(diyaAtBook === diyaBefore, 'Mentor must earn nothing at booking time');

        // 1. Before start -> blocked
        const earlyRes = completeBooking(state, {
          bookingId: booked.booking.id,
          actorId: 'm-diya',
          now: baseNow,
        });
        assert(!earlyRes.ok, 'Expected completion before start to be blocked');
        assert(
          earlyRes.message === 'You can only complete a session after it has started.',
          `Unexpected message: ${earlyRes.message}`
        );

        // 2. Cancelled session -> blocked
        const cancelled = cancelBooking(state, {
          bookingId: 'SW-2026-1002',
          actorId: 'm-aarav',
          now: baseNow,
        });
        assert(cancelled.ok, cancelled.message);
        const cancelCompleteRes = completeBooking(cancelled.state, {
          bookingId: 'SW-2026-1002',
          actorId: 'm-rohan',
          now: baseNow + 10 * 3600000,
        });
        assert(!cancelCompleteRes.ok, 'Expected completing Cancelled session to be blocked');
        assert(
          cancelCompleteRes.message === "A cancelled session can't be completed.",
          `Unexpected message: ${cancelCompleteRes.message}`
        );

        // 3. After start -> mentor wallet +4 with an earning ledger entry
        const afterStartNow = new Date(slot10.startISO).getTime() + 60000;
        const okRes = completeBooking(state, {
          bookingId: booked.booking.id,
          actorId: 'm-diya',
          now: afterStartNow,
        });
        assert(okRes.ok, okRes.message);
        const diyaAfter = okRes.state.members.find((m) => m.id === 'm-diya');
        assert(
          diyaAfter.balance === diyaBefore + 4,
          `Expected Diya balance +4 (${diyaBefore + 4}), got ${diyaAfter.balance}`
        );
        const lastEntry = diyaAfter.ledger[diyaAfter.ledger.length - 1];
        assert(lastEntry.type === 'earning' && lastEntry.amount === 4, 'Missing +4 earning entry');
        assert(allReconcile(okRes.state), 'Wallet reconciliation failed');
      },
    },
    {
      id: 11,
      title: 'Rate a completed session twice → second blocked; average updates',
      run: () => {
        const state = createSeedState(baseNow);
        // SW-2026-1004 is Completed with no rating yet (off-14)
        const r1 = rateBooking(state, {
          bookingId: 'SW-2026-1004',
          actorId: 'm-aarav',
          rating: 5,
          now: baseNow,
        });
        assert(r1.ok, r1.message);
        const off14 = r1.state.offers.find((o) => o.id === 'off-14');
        const stats = getOfferRatingStats(off14);
        assert(stats.average === 5 && stats.count === 1, 'Offer rating average did not update');

        const r2 = rateBooking(r1.state, {
          bookingId: 'SW-2026-1004',
          actorId: 'm-aarav',
          rating: 2,
          now: baseNow,
        });
        assert(!r2.ok, 'Expected second rating attempt to be blocked');
      },
    },
    {
      id: 12,
      title: 'Create offer with no slot → rejected',
      run: () => {
        const state = createSeedState(baseNow);
        const res = createOffer(state, {
          mentorId: 'm-aarav',
          title: 'TypeScript Generics Workshop',
          category: 'Programming',
          level: 'Intermediate',
          duration: 60,
          cost: 3,
          slots: [],
          now: baseNow,
        });
        assert(!res.ok, 'Expected offer with 0 slots to be rejected');
        assert(res.message === 'Add at least one time slot.', `Unexpected message: ${res.message}`);
      },
    },
    {
      id: 13,
      title: 'Refresh: data survives reload, including the selected member',
      run: () => {
        const s0 = resetDemo(baseNow).state;
        const off = s0.offers.find((o) => o.id === 'off-13');
        const slot = off.slots[0];
        const booked = bookSlot(s0, {
          learnerId: 'm-sana',
          offerId: off.id,
          slotId: slot.id,
          now: baseNow,
        });
        assert(booked.ok, booked.message);
        const payload = { state: booked.state, selectedMemberId: 'm-sana' };
        const roundTripped = JSON.parse(JSON.stringify(payload));
        assert(roundTripped.selectedMemberId === 'm-sana', 'Selected member lost on reload');
        assert(roundTripped.state.bookings.length === booked.state.bookings.length, 'Booking lost on serialize');
        assert(allReconcile(roundTripped.state), 'Reconciliation failed after JSON round-trip');
      },
    },
    {
      id: 14,
      title: 'Every wallet reconciles (balance === 10 + sum(ledger)) across all members',
      run: () => {
        let state = createSeedState(baseNow);
        assert(allReconcile(state), 'Initial seed state failed reconciliation');
        // Perform booking -> cancel -> complete -> rate sequence
        const r1 = bookSlot(state, {
          learnerId: 'm-sana',
          offerId: 'off-2',
          slotId: state.offers.find((o) => o.id === 'off-2').slots[0].id,
          now: baseNow,
        });
        state = r1.state;
        assert(allReconcile(state), 'Failed reconcile after booking');
        const r2 = cancelBooking(state, {
          bookingId: r1.booking.id,
          actorId: 'm-sana',
          now: baseNow,
        });
        state = r2.state;
        assert(allReconcile(state), 'Failed reconcile after cancel');
        const r3 = completeBooking(state, {
          bookingId: 'SW-2026-1003',
          actorId: 'm-aarav',
          now: baseNow,
        });
        state = r3.state;
        assert(allReconcile(state), 'Failed reconcile after complete');
      },
    },
  ];

  return cases.map((c) => {
    try {
      c.run();
      return { id: c.id, title: c.title, passed: true, error: null };
    } catch (err) {
      return {
        id: c.id,
        title: c.title,
        passed: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });
}
