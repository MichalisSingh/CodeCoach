// Pure merge of two copies of CodeCoach progress (e.g. this browser and the cloud).
// No imports, no side effects, so it can run in Node tests. Safe to apply repeatedly:
// mergeStates(a, mergeStates(a, b)) deep-equals mergeStates(a, b).

const MAX_SUBMISSIONS = 20;
const MAX_EVENTS = 200;

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

// Max of two optional numbers; undefined only when both are missing.
const maxOpt = (x, y) => (x === undefined && y === undefined ? undefined : Math.max(num(x), num(y)));

// Drop undefined values so merged objects compare equal to their sources.
function compact(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined) out[k] = v;
  return out;
}

// Union of two arrays by key, keeping the first occurrence (a's entries first).
function unionBy(a, b, key) {
  const seen = new Set();
  const out = [];
  for (const item of [...(a ?? []), ...(b ?? [])]) {
    const k = key(item);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

// Like unionBy, but stays undefined when neither side has the list.
const unionOpt = (a, b, key) => (a === undefined && b === undefined ? undefined : unionBy(a, b, key));

// Newest first; ties broken by key so the result doesn't depend on argument order.
const newestFirst = (list, cap, key = () => '') =>
  [...list].sort((x, y) => num(y?.ts) - num(x?.ts) || (key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0)).slice(0, cap);

// Order-free lists (ids) are kept sorted, so every device ends up with the identical array.
const sortedUnion = (a, b) => {
  const u = unionOpt(a, b, (v) => v);
  return u && u.sort();
};
const eventKey = (e) => `${e?.type}|${e?.problemId}|${e?.ts}`;

function pickReview(a, b, newer) {
  if (!a) return b;
  if (!b) return a;
  if (num(a.step) !== num(b.step)) return num(a.step) > num(b.step) ? a : b;
  if ((a.due ?? '') !== (b.due ?? '')) return (a.due ?? '') > (b.due ?? '') ? a : b;
  return newer === 'a' ? a : b;
}

function mergeProblem(a, b, aIsNewer) {
  if (!a) return b;
  if (!b) return a;
  const newer = aIsNewer ? a : b;
  const older = aIsNewer ? b : a;

  const status =
    a.status === 'solved' || b.status === 'solved'
      ? 'solved'
      : a.status === 'attempted' || b.status === 'attempted'
        ? 'attempted'
        : newer.status;

  // The side that solved it first owns the "how was it first solved" facts.
  let firstSolver = null;
  if (a.solvedAt != null && b.solvedAt != null) firstSolver = num(a.solvedAt) <= num(b.solvedAt) ? a : b;
  else if (a.solvedAt != null) firstSolver = a;
  else if (b.solvedAt != null) firstSolver = b;

  // Code and notes follow the most recent edit to them. A side without editedAt (saved
  // before it existed) counts as older; when neither side has one, the newer state wins.
  const editor =
    a.editedAt == null && b.editedAt == null
      ? newer
      : num(a.editedAt) === num(b.editedAt)
        ? newer
        : num(a.editedAt) > num(b.editedAt)
          ? a
          : b;

  const hasSubs = Array.isArray(a.submissions) || Array.isArray(b.submissions);
  const submissions = hasSubs
    ? newestFirst(unionBy(a.submissions, b.submissions, (s) => s?.ts), MAX_SUBMISSIONS)
    : undefined;

  const aHints = a.hintTimes?.length ?? -1;
  const bHints = b.hintTimes?.length ?? -1;
  const hintTimes = aHints === bHints ? newer.hintTimes : aHints > bHints ? a.hintTimes : b.hintTimes;

  return compact({
    ...older,
    ...newer,
    status,
    solvedAt: firstSolver ? firstSolver.solvedAt : newer.solvedAt,
    solvedWithHints: firstSolver ? firstSolver.solvedWithHints : newer.solvedWithHints,
    firstTry: firstSolver ? firstSolver.firstTry : newer.firstTry,
    submissions,
    hintsRevealed: maxOpt(a.hintsRevealed, b.hintsRevealed),
    timeSpent: maxOpt(a.timeSpent, b.timeSpent),
    reviewCount: maxOpt(a.reviewCount, b.reviewCount),
    hintTimes,
    review: pickReview(a.review, b.review, aIsNewer ? 'a' : 'b'),
    solutionViewed: a.solutionViewed || b.solutionViewed ? true : newer.solutionViewed,
    // Free-form, last-writer-wins fields.
    code: editor.code,
    notes: editor.notes,
    editedAt: maxOpt(a.editedAt, b.editedAt),
    mascotMuted: newer.mascotMuted,
    notNow: newer.notNow,
  });
}

export function mergeStates(a, b) {
  if (!a) return b;
  if (!b) return a;
  const ua = num(a.updatedAt);
  const ub = num(b.updatedAt);

  // A reset newer than everything on the other side wins outright.
  if (num(a.resetAt) > ub) return a;
  if (num(b.resetAt) > ua) return b;

  const aIsNewer = ua >= ub;
  const newer = aIsNewer ? a : b;
  const older = aIsNewer ? b : a;

  const problems = a.problems || b.problems ? {} : undefined;
  const ids = new Set([...Object.keys(a.problems ?? {}), ...Object.keys(b.problems ?? {})]);
  for (const id of ids) problems[id] = mergeProblem(a.problems?.[id], b.problems?.[id], aIsNewer);

  let activity;
  if (a.activity || b.activity) {
    activity = { ...(a.activity ?? {}) };
    for (const [day, n] of Object.entries(b.activity ?? {})) activity[day] = Math.max(num(activity[day]), num(n));
  }

  const eventUnion = unionOpt(a.events, b.events, eventKey);
  const events = eventUnion && newestFirst(eventUnion, MAX_EVENTS, eventKey);

  return compact({
    ...older,
    ...newer,
    problems,
    activity,
    events,
    visualizersOpened: sortedUnion(a.visualizersOpened, b.visualizersOpened),
    badgesSeen: sortedUnion(a.badgesSeen, b.badgesSeen),
    settings: newer.settings ?? older.settings,
    // From the newer side, unless it has nothing yet (e.g. a fresh browser).
    lastSeenStats: newer.lastSeenStats ?? older.lastSeenStats,
    lastProblemId: newer.lastProblemId ?? older.lastProblemId,
    updatedAt: maxOpt(a.updatedAt, b.updatedAt),
    resetAt: maxOpt(a.resetAt, b.resetAt),
  });
}

// Structural equality that treats `{ x: undefined }` the same as `{}` (as JSON does).
export function deepEqual(x, y) {
  if (x === y) return true;
  if (typeof x !== 'object' || typeof y !== 'object' || x === null || y === null) return false;
  if (Array.isArray(x) !== Array.isArray(y)) return false;
  if (Array.isArray(x)) return x.length === y.length && x.every((v, i) => deepEqual(v, y[i]));
  const kx = Object.keys(x).filter((k) => x[k] !== undefined);
  const ky = Object.keys(y).filter((k) => y[k] !== undefined);
  return kx.length === ky.length && kx.every((k) => deepEqual(x[k], y[k]));
}
