# SkillSwap — Peer Skill Exchange & Time-Credit Platform

> **"Teach one hour. Learn one hour. Keep every credit."**
>
> **Roll No: 2601010032**

SkillSwap is a client-side peer-to-peer skill exchange and time-credit web application built with Vite, React 18, Tailwind CSS, Framer Motion, and `lucide-react`. All business rules live in a single pure module (`src/engine.js`) and all state is persisted in browser `localStorage`—no backend or external APIs required.

---

## Features Completed

- **Single Pure Business Engine (`src/engine.js`)**
  - Pure functions: `bookSlot`, `cancelBooking`, `completeBooking`, `rateBooking`, `createOffer`, `resetDemo`, `reconcile`, `getOfferRatingStats`, `getRefundPreview`.
  - Wallet reconciliation invariant: `balance === 10 + sum(ledger amounts)` verified continuously with a green **"Ledger verified ✓"** badge.
- **Relative-to-Now Seed Data (`src/seed.js`)**
  - 6 fictional demo members (`Aarav`, `Meera`, `Rohan`, `Sana`, `Kabir`, `Diya`) switchable from the top bar.
  - 17 skill offers across all 8 categories (`Programming`, `Design`, `Music`, `Languages`, `Maths`, `Science`, `Productivity`, `Career`), including a **Fully Booked** offer.
  - Seeded test bookings relative to `Date.now()`: ~1h future (50% refund test), ~5h future (100% refund test), past `Booked` session (ready for Mentor completion), and `Completed` unrated session.
- **Module A — Skill Marketplace**: Live debounced search (title or mentor), category & level filters, cost/rating sorting, "Recommended for you" row, Fully Booked & Your Offer states, slot selector + confirmation modal with animated check & confetti.
- **Module B — Credit Wallet**: Animated count-up balance, ledger verification badge, running-balance transaction table, CSV export, empty state.
- **Module C & D — Session Booking & My Sessions**: Strict 6-step booking validation order, status filter tabs, live countdowns (`starts in ...`), calendar/agenda view grouped by day, cancellation with refund preview (`≥ 2h` full, `< 2h` `Math.floor(cost / 2)`), one-time 1–5 star rating widget.
- **Module E — Mentor Desk**: Create Offer form with dynamic `datetime-local` slots & inline validation, My Offers slot tracker, chronological Bookings on My Offers with start-time-gated "Mark Completed", mini stats, and Top Mentor Leaderboard with medals.
- **Dark Mode & Persistence**: Persisted dark/light mode toggle, localStorage persistence across refreshes, and Confirm **Reset Demo** modal.

---

## Self-Test Checklist (14/14 Verified)

Run all 14 scenarios via `npm test` (Vitest) or interactively via **Self-Test Suite (14)** in the app footer:

1. Book a 3-credit session with 10 credits → Balance 7, booking ledger entry.
2. 5-credit session with 1 credit → Blocked: `"Not enough credits. You need 5, you have 1."`
3. Own offer → Blocked.
4. Slot already taken → Blocked.
5. Fourth active booking → Blocked: booking limit reached.
6. Overlapping time → Blocked.
7. Cancel ~5h before → Full refund, slot reopens (and another learner can rebook it).
8. Cancel ~1h before (cost 3) → Refund 1 (50%, rounded down).
9. Cancel a Completed session → Blocked.
10. Mentor completes before start, on a Cancelled session, after start → Blocked, blocked, then mentor wallet +4 with an earning entry; mentors earn nothing at booking time.
11. Rate twice → Second rating blocked; average updates.
12. Offer with no slot → Rejected: `"Add at least one time slot."`
13. Refresh → Data survives a reload, including the selected member.
14. Wallet matches ledger → Every wallet reconciles after every action.

---

## How to Run Locally

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run all 14 pure-engine Vitest tests
npm run build    # Production build into dist/
```

## Deployment (Vercel / Netlify)

- **Vercel**: Import repository → Framework Preset `Vite` → Build command `npm run build` → Output directory `dist`.
- **Netlify**: Connect repository → Build command `npm run build` → Publish directory `dist`.

## AI Tools Used & Known Issues

- **AI Tools Used**: Antigravity AI coding assistant for architecture, engine implementation, UI components, and Vitest verification.
- **Known Issues**: All state is stored locally per browser profile (`localStorage`) with no multi-device sync, as designed for a zero-backend hackathon build.
