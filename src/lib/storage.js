import { getProblemById } from '../data/problems';

const KEY = 'codecoach:v2';
const LEGACY_KEYS = ['currentProblem', 'code', 'hints', 'solvedCount', 'hintIndex'];

export const DEFAULT_SETTINGS = { theme: 'dark', fontSize: 14, mascotMode: 'chatty', companionRoam: true, weeklyGoal: 3, goalChosen: false };

export const emptyState = () => ({
  version: 2,
  problems: {}, // id -> { code, notes, hintsRevealed, hintTimes, status, submissions, solvedAt, solvedWithHints, timeSpent, review, solutionViewed, mascotMuted, notNow, editedAt }
  activity: {}, // 'YYYY-MM-DD' -> number of submissions that day
  events: [], // newest first: { type: 'solve' | 'review' | 'hint', problemId, ts, hints? }
  visualizersOpened: [],
  badgesSeen: [],
  lastSeenStats: null, // snapshot from the previous dashboard visit, for "+N since last visit"
  settings: { ...DEFAULT_SETTINGS },
  lastProblemId: null,
  updatedAt: 0, // ms timestamp of the last change made through an action (used to merge with the cloud copy)
  resetAt: 0, // ms timestamp of the last "Reset all progress", so old copies elsewhere can't bring progress back
});

// Fill in fields missing from older or partial saves (e.g. a copy downloaded from the cloud).
export function normalizeState(saved) {
  const base = emptyState();
  return { ...base, ...saved, settings: { ...base.settings, ...saved?.settings } };
}

const readJSON = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

// Carry over in-progress code from the original single-problem version of the app.
function migrateLegacy() {
  const state = emptyState();
  const legacyProblem = readJSON('currentProblem');
  const legacyCode = readJSON('code');
  const problem = legacyProblem && getProblemById(legacyProblem.id);
  if (problem) {
    state.lastProblemId = problem.id;
    if (typeof legacyCode === 'string' && legacyCode.trim() && legacyCode !== '// Write your solution here\n\n') {
      state.problems[problem.id] = { code: legacyCode };
    }
  }
  try {
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* storage unavailable */
  }
  return state;
}

export function loadState() {
  const saved = readJSON(KEY);
  if (saved && saved.version === 2) return normalizeState(saved);
  return migrateLegacy();
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    console.error('CodeCoach: could not save progress', err);
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}
