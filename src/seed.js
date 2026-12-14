export const ROLL_NUMBER = '2601010032';
export const INITIAL_CREDITS = 10;

export const CATEGORIES = [
  'Programming',
  'Design',
  'Music',
  'Languages',
  'Maths',
  'Science',
  'Productivity',
  'Career',
];

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const MEMBERS_META = [
  {
    id: 'm-aarav',
    name: 'Aarav Sharma',
    avatarColor: '#6366f1',
    role: 'Full-Stack Engineer & CS Mentor',
    email: 'aarav.sharma@skillswap.local',
    skills: 'React, TypeScript, System Design, Git',
    weeklyGoalHours: 4,
    bio: 'Full-stack engineer & systems mentor who loves breaking down complex CS concepts into intuitive mental models.',
  },
  {
    id: 'm-meera',
    name: 'Meera Nair',
    avatarColor: '#ec4899',
    role: 'Product Designer & Motion Lead',
    email: 'meera.nair@skillswap.local',
    skills: 'Figma, Design Systems, UI Motion, Portfolios',
    weeklyGoalHours: 5,
    bio: 'Product designer & Figma specialist focused on design systems, micro-interactions, and accessible interfaces.',
  },
  {
    id: 'm-rohan',
    name: 'Rohan Verma',
    avatarColor: '#10b981',
    role: 'Acoustic Guitarist & Math Tutor',
    email: 'rohan.verma@skillswap.local',
    skills: 'Acoustic Guitar, Music Theory, Calculus',
    weeklyGoalHours: 3,
    bio: 'Acoustic guitarist, music theorist, and calculus tutor who believes rhythm and math share the same language.',
  },
  {
    id: 'm-sana',
    name: 'Sana Khan',
    avatarColor: '#f59e0b',
    role: 'Polyglot & Deep Work Coach',
    email: 'sana.khan@skillswap.local',
    skills: 'Spanish, Japanese, Sprint Planning, Writing',
    weeklyGoalHours: 4,
    bio: 'Polyglot & technical communicator helping peers master conversational Spanish, Japanese, and deep work habits.',
  },
  {
    id: 'm-kabir',
    name: 'Kabir Patel',
    avatarColor: '#06b6d4',
    role: 'Astrophysics Grad & Notion Architect',
    email: 'kabir.patel@skillswap.local',
    skills: 'Quantum Mechanics, Research Papers, Notion',
    weeklyGoalHours: 4,
    bio: 'Astrophysics grad & Notion architect teaching scientific paper reading and distraction-free workflows.',
  },
  {
    id: 'm-diya',
    name: 'Diya Sen',
    avatarColor: '#8b5cf6',
    role: 'Data Scientist & ML Educator',
    email: 'diya.sen@skillswap.local',
    skills: 'Python, Pandas, Linear Algebra, Storytelling',
    weeklyGoalHours: 5,
    bio: 'Data scientist & ML tutor specializing in Python, Pandas, linear algebra, and clean analytical storytelling.',
  },
];

function isoOffset(now, hoursOffset, minutesOffset = 0) {
  return new Date(now + hoursOffset * 3600000 + minutesOffset * 60000).toISOString();
}

function makeFutureSlots(now, offerIndex, hourOffsets) {
  return hourOffsets.map((h, idx) => ({
    id: `slot-${offerIndex}-${idx + 1}`,
    startISO: isoOffset(now, h),
    bookedBy: null,
    bookingId: null,
  }));
}

/**
 * Generates fresh demo state strictly relative to `now` (real current timestamp).
 * Every seeded booking creates matching ledger entries so every member reconciles from t=0.
 */
export function createSeedState(now = Date.now()) {
  const membersMap = new Map(
    MEMBERS_META.map((m) => [
      m.id,
      {
        ...m,
        balance: INITIAL_CREDITS,
        ledger: [],
      },
    ])
  );

  const offers = [
    {
      id: 'off-1',
      title: 'React Performance & Custom Hooks Deep Dive',
      mentorId: 'm-aarav',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      // Slot 1 is already in the past for the seeded past Booked session (SW-2026-1003)
      slots: [
        { id: 'slot-1-past', startISO: isoOffset(now, -2), bookedBy: 'm-meera', bookingId: 'SW-2026-1003' },
        ...makeFutureSlots(now, 1, [14, 38, 64, 112]),
      ],
      ratings: [],
    },
    {
      id: 'off-2',
      title: 'Python Data Wrangling with Pandas',
      mentorId: 'm-diya',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      cost: 3,
      slots: makeFutureSlots(now, 2, [10, 34, 58, 96]),
      ratings: [],
    },
    {
      id: 'off-3',
      title: 'System Design Mock Interview & Feedback',
      mentorId: 'm-aarav',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      cost: 5,
      slots: makeFutureSlots(now, 3, [18, 44, 88]),
      ratings: [],
    },
    {
      id: 'off-4',
      title: 'Figma Auto-Layout & Design Tokens',
      mentorId: 'm-meera',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      // Slot 1 starts ~1 hour from now (booked by Aarav to test <2h 50% refund)
      slots: [
        { id: 'slot-4-1h', startISO: isoOffset(now, 1), bookedBy: 'm-aarav', bookingId: 'SW-2026-1001' },
        ...makeFutureSlots(now, 4, [26, 52, 100]),
      ],
      ratings: [],
    },
    {
      id: 'off-5',
      title: 'UI Motion & Micro-Interactions Critique',
      mentorId: 'm-meera',
      category: 'Design',
      level: 'Advanced',
      duration: 30,
      cost: 2,
      slots: makeFutureSlots(now, 5, [16, 40, 76, 120]),
      ratings: [],
    },
    {
      id: 'off-6',
      title: 'Fingerstyle Acoustic Guitar Foundations',
      mentorId: 'm-rohan',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      slots: makeFutureSlots(now, 6, [12, 36, 84]),
      ratings: [],
    },
    {
      id: 'off-7',
      title: 'Music Theory: Chord Progressions by Ear',
      mentorId: 'm-rohan',
      category: 'Music',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      // Slot 1 starts ~5 hours from now (booked by Aarav to test >=2h full refund)
      slots: [
        { id: 'slot-7-5h', startISO: isoOffset(now, 5), bookedBy: 'm-aarav', bookingId: 'SW-2026-1002' },
        ...makeFutureSlots(now, 7, [28, 60, 108]),
      ],
      ratings: [],
    },
    {
      id: 'off-8',
      title: 'Conversational Spanish for Travel & Work',
      mentorId: 'm-sana',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      cost: 1,
      slots: makeFutureSlots(now, 8, [9, 31, 55, 95]),
      ratings: [],
    },
    {
      id: 'off-9',
      title: 'Japanese Hiragana & Everyday Phrases',
      mentorId: 'm-sana',
      category: 'Languages',
      level: 'Beginner',
      duration: 60,
      cost: 3,
      slots: makeFutureSlots(now, 9, [20, 46, 70, 118]),
      ratings: [],
    },
    {
      id: 'off-10',
      title: 'Linear Algebra Intuition for Machine Learning',
      mentorId: 'm-diya',
      category: 'Maths',
      level: 'Intermediate',
      duration: 60,
      cost: 4,
      slots: makeFutureSlots(now, 10, [15, 42, 78]),
      ratings: [],
    },
    {
      id: 'off-11',
      title: 'Calculus Limits & Derivatives Bootcamp',
      mentorId: 'm-rohan',
      category: 'Maths',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      slots: makeFutureSlots(now, 11, [22, 50, 92, 130]),
      ratings: [],
    },
    {
      id: 'off-12',
      title: 'Intro to Quantum Mechanics (Zero Jargon)',
      mentorId: 'm-kabir',
      category: 'Science',
      level: 'Intermediate',
      duration: 60,
      cost: 4,
      slots: makeFutureSlots(now, 12, [19, 45, 82]),
      ratings: [],
    },
    {
      id: 'off-13',
      title: 'Scientific Paper Reading & Hypothesis Lab',
      mentorId: 'm-kabir',
      category: 'Science',
      level: 'Beginner',
      duration: 30,
      cost: 1,
      slots: makeFutureSlots(now, 13, [11, 33, 67, 105]),
      ratings: [],
    },
    {
      id: 'off-14',
      title: 'Second Brain in Notion: Weekly System',
      mentorId: 'm-kabir',
      category: 'Productivity',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      slots: makeFutureSlots(now, 14, [13, 39, 74, 116]),
      ratings: [],
    },
    {
      id: 'off-15',
      title: 'Deep Work & Exam Sprint Planning',
      mentorId: 'm-sana',
      category: 'Productivity',
      level: 'Intermediate',
      duration: 30,
      cost: 2,
      // Fully Booked offer (all 3 slots taken)
      slots: [
        { id: 'slot-15-1', startISO: isoOffset(now, 24), bookedBy: 'm-rohan', bookingId: 'SW-2026-1005' },
        { id: 'slot-15-2', startISO: isoOffset(now, 48), bookedBy: 'm-meera', bookingId: 'SW-2026-1006' },
        { id: 'slot-15-3', startISO: isoOffset(now, 72), bookedBy: 'm-kabir', bookingId: 'SW-2026-1007' },
      ],
      ratings: [],
    },
    {
      id: 'off-16',
      title: 'Portfolio & Resume Tear-Down for Tech Roles',
      mentorId: 'm-meera',
      category: 'Career',
      level: 'Advanced',
      duration: 60,
      cost: 5,
      slots: makeFutureSlots(now, 16, [27, 54, 98, 140]),
      ratings: [],
    },
    {
      id: 'off-17',
      title: 'Git & GitHub Clean Branching Workflow',
      mentorId: 'm-aarav',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      slots: makeFutureSlots(now, 17, [17, 41, 86]),
      ratings: [],
    },
  ];

  const offersById = new Map(offers.map((o) => [o.id, o]));
  const bookings = [];
  let ledgerSeq = 100;

  function pushLedger(memberId, entry) {
    const member = membersMap.get(memberId);
    ledgerSeq += 1;
    member.ledger.push({
      id: `led-${ledgerSeq}`,
      ...entry,
    });
    member.balance += entry.amount;
  }

  function seedBooking({
    id,
    offerId,
    slotId,
    learnerId,
    startISO,
    status,
    createdHoursAgo,
    completedHoursAgo = null,
    rating = null,
  }) {
    const offer = offersById.get(offerId);
    const createdAt = isoOffset(now, -createdHoursAgo);
    const completedAt = completedHoursAgo !== null ? isoOffset(now, -completedHoursAgo) : null;

    pushLedger(learnerId, {
      type: 'booking',
      amount: -offer.cost,
      date: createdAt,
      bookingId: id,
      skillTitle: offer.title,
      note: `Booked "${offer.title}" (${offer.duration}m)`,
    });

    if (status === 'Completed') {
      pushLedger(offer.mentorId, {
        type: 'earning',
        amount: offer.cost,
        date: completedAt,
        bookingId: id,
        skillTitle: offer.title,
        note: `Earned ${offer.cost} credit${offer.cost === 1 ? '' : 's'} teaching "${offer.title}"`,
      });
    }

    if (rating !== null) {
      offer.ratings.push({
        bookingId: id,
        learnerId,
        rating,
        createdAt: completedAt || createdAt,
      });
    }

    bookings.push({
      id,
      offerId,
      slotId,
      learnerId,
      mentorId: offer.mentorId,
      startISO,
      duration: offer.duration,
      cost: offer.cost,
      status,
      createdAt,
      rating,
      completedAt,
      cancelledAt: null,
      refundAmount: null,
    });
  }

  // 1. Booked ~1h from now (Aarav -> Meera, cost 3) — tests 50% refund rounded down (= 1)
  seedBooking({
    id: 'SW-2026-1001',
    offerId: 'off-4',
    slotId: 'slot-4-1h',
    learnerId: 'm-aarav',
    startISO: isoOffset(now, 1),
    status: 'Booked',
    createdHoursAgo: 4,
  });

  // 2. Booked ~5h from now (Aarav -> Rohan, cost 3) — tests full refund (= 3)
  seedBooking({
    id: 'SW-2026-1002',
    offerId: 'off-7',
    slotId: 'slot-7-5h',
    learnerId: 'm-aarav',
    startISO: isoOffset(now, 5),
    status: 'Booked',
    createdHoursAgo: 3,
  });

  // 3. Booked in the past (Meera -> Aarav, cost 3, started 2h ago) — Aarav can Mark Completed right away
  seedBooking({
    id: 'SW-2026-1003',
    offerId: 'off-1',
    slotId: 'slot-1-past',
    learnerId: 'm-meera',
    startISO: isoOffset(now, -2),
    status: 'Booked',
    createdHoursAgo: 10,
  });

  // 4. Completed with NO rating yet (Aarav -> Kabir, cost 2) — Aarav can rate immediately
  seedBooking({
    id: 'SW-2026-1004',
    offerId: 'off-14',
    slotId: 'slot-14-hist',
    learnerId: 'm-aarav',
    startISO: isoOffset(now, -26),
    status: 'Completed',
    createdHoursAgo: 36,
    completedHoursAgo: 25,
    rating: null,
  });

  // 5-7. Bookings filling all 3 slots of off-15 (Fully Booked offer)
  seedBooking({
    id: 'SW-2026-1005',
    offerId: 'off-15',
    slotId: 'slot-15-1',
    learnerId: 'm-rohan',
    startISO: isoOffset(now, 24),
    status: 'Booked',
    createdHoursAgo: 6,
  });
  seedBooking({
    id: 'SW-2026-1006',
    offerId: 'off-15',
    slotId: 'slot-15-2',
    learnerId: 'm-meera',
    startISO: isoOffset(now, 48),
    status: 'Booked',
    createdHoursAgo: 5,
  });
  seedBooking({
    id: 'SW-2026-1007',
    offerId: 'off-15',
    slotId: 'slot-15-3',
    learnerId: 'm-kabir',
    startISO: isoOffset(now, 72),
    status: 'Booked',
    createdHoursAgo: 4,
  });

  // 8-11. Historical Completed & Rated sessions for realistic ratings + Leaderboard
  // Diya -> Aarav (off-17, cost 2) keeps Aarav at exactly 4 credits (10 - 3 - 3 - 2 + 2 = 4)
  seedBooking({
    id: 'SW-2026-1008',
    offerId: 'off-17',
    slotId: 'slot-17-hist',
    learnerId: 'm-diya',
    startISO: isoOffset(now, -50),
    status: 'Completed',
    createdHoursAgo: 72,
    completedHoursAgo: 49,
    rating: 5,
  });
  seedBooking({
    id: 'SW-2026-1009',
    offerId: 'off-5',
    slotId: 'slot-5-hist',
    learnerId: 'm-rohan',
    startISO: isoOffset(now, -64),
    status: 'Completed',
    createdHoursAgo: 80,
    completedHoursAgo: 63,
    rating: 5,
  });
  seedBooking({
    id: 'SW-2026-1010',
    offerId: 'off-6',
    slotId: 'slot-6-hist',
    learnerId: 'm-kabir',
    startISO: isoOffset(now, -75),
    status: 'Completed',
    createdHoursAgo: 96,
    completedHoursAgo: 74,
    rating: 4,
  });
  seedBooking({
    id: 'SW-2026-1011',
    offerId: 'off-2',
    slotId: 'slot-2-hist',
    learnerId: 'm-meera',
    startISO: isoOffset(now, -40),
    status: 'Completed',
    createdHoursAgo: 60,
    completedHoursAgo: 39,
    rating: 5,
  });

  return {
    members: Array.from(membersMap.values()),
    offers,
    bookings,
    seededAt: new Date(now).toISOString(),
  };
}
