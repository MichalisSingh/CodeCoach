// Verifies mergeStates, the pure function that combines this browser's progress with
// the cloud copy (or another device's). Run with `npm test`.
import { mergeStates, deepEqual } from '../src/lib/mergeStates.js';

let failures = 0;
let checks = 0;
const check = (cond, msg) => {
  checks++;
  if (!cond) {
    failures++;
    console.error(`  ✗ ${msg}`);
  }
};
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);

const base = (over = {}) => ({
  version: 2,
  problems: {},
  activity: {},
  events: [],
  visualizersOpened: [],
  badgesSeen: [],
  lastSeenStats: null,
  settings: { theme: 'dark', fontSize: 14 },
  lastProblemId: null,
  updatedAt: 0,
  resetAt: 0,
  ...over,
});

// Device A solved two-sum; device B solved valid-parentheses and only attempted two-sum.
const laptop = base({
  updatedAt: 2000,
  problems: {
    'two-sum': {
      status: 'solved',
      solvedAt: 1500,
      solvedWithHints: 0,
      firstTry: true,
      code: 'laptop code',
      notes: 'laptop notes',
      hintsRevealed: 1,
      timeSpent: 300,
      submissions: [{ ts: 1500, status: 'Accepted' }],
      review: { step: 0, due: '2026-12-10' },
    },
  },
  activity: { '2026-12-01': 3, '2026-12-02': 1 },
  events: [{ type: 'solve', problemId: 'two-sum', ts: 1500 }],
  visualizersOpened: ['bst'],
  badgesSeen: ['first-solve'],
  settings: { theme: 'light', fontSize: 16 },
  lastProblemId: 'two-sum',
});
const phone = base({
  updatedAt: 3000,
  problems: {
    'two-sum': {
      status: 'attempted',
      code: 'phone code',
      notes: 'phone notes',
      hintsRevealed: 2,
      timeSpent: 120,
      submissions: [{ ts: 2500, status: 'Wrong Answer' }],
    },
    'valid-parentheses': { status: 'solved', solvedAt: 2800, firstTry: false, submissions: [{ ts: 2800, status: 'Accepted' }] },
  },
  activity: { '2026-12-01': 1, '2026-12-03': 2 },
  events: [{ type: 'solve', problemId: 'valid-parentheses', ts: 2800 }],
  visualizersOpened: ['sorting'],
  badgesSeen: ['first-solve', 'streak-3'],
  settings: { theme: 'dark', fontSize: 14 },
  lastProblemId: 'valid-parentheses',
});

console.log('mergeStates');
const m = mergeStates(laptop, phone);

// Problems solved on two devices are both kept.
check(m.problems['two-sum']?.status === 'solved', 'two-sum stays solved (solved on the laptop)');
check(m.problems['valid-parentheses']?.status === 'solved', 'valid-parentheses stays solved (solved on the phone)');
check(m.problems['two-sum'].solvedAt === 1500 && m.problems['two-sum'].firstTry === true, 'solve facts come from the side that solved first');
check(same(m.problems['two-sum'].submissions.map((s) => s.ts), [2500, 1500]), 'submissions are unioned, newest first');
check(m.problems['two-sum'].hintsRevealed === 2 && m.problems['two-sum'].timeSpent === 300, 'hints and time take the max, not the sum');
check(same(m.problems['two-sum'].review, { step: 0, due: '2026-12-10' }), 'review schedule is kept');
check(same(m.events.map((e) => e.ts), [2800, 1500]), 'events are unioned, newest first');
check(same([...m.visualizersOpened].sort(), ['bst', 'sorting']), 'visualizers opened are unioned');
check(same([...m.badgesSeen].sort(), ['first-solve', 'streak-3']), 'badges seen are unioned');

// Activity: per-day max.
check(same(m.activity, { '2026-12-01': 3, '2026-12-02': 1, '2026-12-03': 2 }), 'activity takes the per-day max');

// Code and notes (and settings) come from the side with the newer updatedAt.
check(m.problems['two-sum'].code === 'phone code', 'code comes from the newer side');
check(m.problems['two-sum'].notes === 'phone notes', 'notes come from the newer side');
check(same(m.settings, phone.settings) && m.lastProblemId === 'valid-parentheses', 'settings and last problem come from the newer side');
check(m.updatedAt === 3000, 'updatedAt is the max of both sides');
const older = mergeStates(laptop, { ...phone, updatedAt: 1000 });
check(older.problems['two-sum'].code === 'laptop code' && older.problems['two-sum'].notes === 'laptop notes', 'newer side wins whichever argument it is');

// Per-problem editedAt: the device with the newer state can still hold the older code.
// The desktop edited two-sum last, but the tablet later solved something else.
const desktop = base({
  updatedAt: 1000,
  problems: { 'two-sum': { status: 'attempted', code: 'desktop code (latest edit)', notes: 'desktop notes', editedAt: 1000 } },
});
const tablet = base({
  updatedAt: 3000,
  problems: {
    'two-sum': { status: 'attempted', code: 'tablet code (stale)', notes: 'tablet notes', editedAt: 400 },
    'valid-parentheses': { status: 'solved', solvedAt: 3000 },
  },
});
const e = mergeStates(desktop, tablet);
check(e.updatedAt === 3000, 'editedAt: state-level updatedAt still comes from the newer state');
check(e.problems['two-sum'].code === 'desktop code (latest edit)', 'editedAt: code comes from the newer edit, not the newer state');
check(e.problems['two-sum'].notes === 'desktop notes', 'editedAt: notes come from the newer edit, not the newer state');
check(e.problems['two-sum'].editedAt === 1000, 'editedAt: merged editedAt is the newest edit');
check(e.problems['valid-parentheses']?.status === 'solved', 'editedAt: other progress from the newer state is kept');
check(deepEqual(mergeStates(tablet, desktop), e), 'editedAt: same result in either order');
check(deepEqual(mergeStates(e, tablet), e) && deepEqual(mergeStates(e, desktop), e), 'editedAt: merging again changes nothing');

// "Reset code" is an edit too: a newer reset beats older code, even from the newer state.
const resetCode = base({ updatedAt: 1000, problems: { 'two-sum': { status: 'attempted', notes: 'kept notes', editedAt: 900 } } });
const staleCode = base({ updatedAt: 2000, problems: { 'two-sum': { status: 'attempted', code: 'old code', notes: 'kept notes', editedAt: 100 } } });
check(mergeStates(resetCode, staleCode).problems['two-sum'].code === undefined, 'editedAt: a newer code reset is not undone by older code');

// Data saved before editedAt existed counts as older than a timestamped edit.
const legacy = base({ updatedAt: 5000, problems: { 'two-sum': { code: 'legacy code' } } });
const stamped = base({ updatedAt: 1000, problems: { 'two-sum': { code: 'stamped code', editedAt: 1000 } } });
check(mergeStates(legacy, stamped).problems['two-sum'].code === 'stamped code', 'editedAt: a timestamped edit beats one without editedAt');

// Order doesn't matter, and merging the same data twice changes nothing.
check(deepEqual(mergeStates(phone, laptop), m), 'merge is the same in either order');
check(deepEqual(mergeStates(m, phone), m), 'merging the phone in again changes nothing');
check(deepEqual(mergeStates(m, laptop), m), 'merging the laptop in again changes nothing');
check(deepEqual(mergeStates(m, m), m), 'merging a state with itself changes nothing');
check(deepEqual(mergeStates(mergeStates(m, laptop), phone), m), 'repeated merges are stable');

// A reset newer than the other side's last change wins whole.
const reset = base({ updatedAt: 5000, resetAt: 5000, settings: { theme: 'light', fontSize: 18 } });
const r = mergeStates(m, reset);
check(deepEqual(r, reset), 'a reset beats older data from another device');
check(deepEqual(mergeStates(reset, m), reset), 'a reset beats older data in either order');
check(deepEqual(mergeStates(r, m), reset), 'old data merged in again does not undo the reset');
const afterReset = { ...reset, updatedAt: 6000, problems: { 'two-sum': { status: 'attempted', code: 'fresh' } } };
const progressSince = { ...m, updatedAt: 7000 };
const both = mergeStates(afterReset, progressSince);
check(both.problems['valid-parentheses']?.status === 'solved', 'progress made after a reset is merged normally');

// Caps.
const many = (n, offset) => Array.from({ length: n }, (_, i) => ({ ts: offset + i, status: 'Wrong Answer' }));
const capped = mergeStates(
  base({ updatedAt: 1, problems: { p: { submissions: many(20, 0) } } }),
  base({ updatedAt: 2, problems: { p: { submissions: many(20, 100) } } }),
);
check(capped.problems.p.submissions.length === 20 && capped.problems.p.submissions[0].ts === 119, 'submissions are capped at the newest 20');

// Missing sides.
check(mergeStates(null, phone) === phone && mergeStates(laptop, undefined) === laptop, 'a missing side returns the other');

if (failures) {
  console.error(`\n${failures} of ${checks} merge check(s) failed.`);
  process.exit(1);
}
console.log(`✓ ${checks} merge checks passed.`);
