import { PROBLEMS, TOPICS, DIFFICULTIES } from '../data/problems';
import { addDays, dateKey } from './dates';

// Spaced-repetition schedule (days until the next review after each successful solve).
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30, 60];

export const getStatus = (state, id) => state.problems[id]?.status ?? 'todo';

export function computeStreaks(activity) {
  const today = dateKey();
  // A streak is still alive if you haven't practised yet today but did yesterday.
  let cursor = activity[today] ? today : addDays(today, -1);
  let current = 0;
  while (activity[cursor]) {
    current++;
    cursor = addDays(cursor, -1);
  }

  const days = Object.keys(activity).filter((k) => activity[k] > 0).sort();
  let longest = 0;
  let run = 0;
  let prev = null;
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  return { current, longest, activeToday: Boolean(activity[today]) };
}

export function computeStats(state) {
  const byDifficulty = Object.fromEntries(DIFFICULTIES.map((d) => [d, { solved: 0, total: 0 }]));
  const byTopic = Object.fromEntries(TOPICS.map((t) => [t, { solved: 0, attempted: 0, total: 0 }]));
  let solved = 0;
  let attempted = 0;
  let submissions = 0;
  let accepted = 0;
  let timeSpent = 0;
  const recent = [];
  const today = dateKey();
  const dueReviews = [];

  for (const p of PROBLEMS) {
    const ps = state.problems[p.id];
    byDifficulty[p.difficulty].total++;
    byTopic[p.topic].total++;
    if (!ps) continue;
    timeSpent += ps.timeSpent ?? 0;
    if (ps.status === 'solved') {
      solved++;
      byDifficulty[p.difficulty].solved++;
      byTopic[p.topic].solved++;
    } else if (ps.status === 'attempted') {
      attempted++;
      byTopic[p.topic].attempted++;
    }
    for (const s of ps.submissions ?? []) {
      submissions++;
      if (s.status === 'Accepted') accepted++;
      recent.push({ ...s, problem: p });
    }
    if (ps.review && ps.review.due <= today) dueReviews.push({ problem: p, review: ps.review });
  }

  recent.sort((a, b) => b.ts - a.ts);
  dueReviews.sort((a, b) => a.review.due.localeCompare(b.review.due));

  return {
    total: PROBLEMS.length,
    solved,
    attempted,
    submissions,
    accepted,
    acceptance: submissions ? Math.round((accepted / submissions) * 100) : null,
    timeSpent,
    byDifficulty,
    byTopic,
    recent: recent.slice(0, 6),
    dueReviews,
    streaks: computeStreaks(state.activity),
  };
}

// Deterministic "problem of the day": stable for a date, prefers unsolved problems.
export function dailyProblem(state, key = dateKey()) {
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const unsolved = PROBLEMS.filter((p) => getStatus(state, p.id) !== 'solved');
  const pool = unsolved.length ? unsolved : PROBLEMS;
  return pool[hash % pool.length];
}

export function randomProblem(state, excludeId) {
  const pool = PROBLEMS.filter((p) => p.id !== excludeId && getStatus(state, p.id) !== 'solved');
  const fallback = PROBLEMS.filter((p) => p.id !== excludeId);
  const list = pool.length ? pool : fallback;
  return list[Math.floor(Math.random() * list.length)];
}
