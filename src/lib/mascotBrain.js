// Decides when the mascot should speak unprompted. Pure and deterministic, so it's
// unit-tested in `npm test`. Encodes the research-backed rules:
//
//   Quiet rules
//   - never while typing (needs ≥ 2.5 s since the last keystroke)
//   - nothing in the first 2 min on a problem (errors/results are exempt)
//   - at most one unsolicited bubble per 4 min
//   - a trigger fires at most once per problem; errors once per error kind
//   - muted problems, mode 'off', hidden tab, or a solved+passing state → silent
//
//   Triggers (checked in priority order)
//   T3 error       → explain it (right after a run)
//   T6 wheel-spin  → (≥ 6 failed runs or ≥ 15 min) and all hints revealed
//   T2 same case   → the same test failed on ≥ 3 consecutive runs
//   T1 first stuck → ≥ 2 consecutive failed runs and no hints revealed
//   T4 blank start → starter code unchanged for ≥ 3 min
//   T5 long pause  → partial code, no edits for ≥ 5 min

export const RULES = {
  typingQuietMs: 2500,
  graceMs: 2 * 60 * 1000,
  cooldownMs: 4 * 60 * 1000,
  blankStartMs: 3 * 60 * 1000,
  longPauseMs: 5 * 60 * 1000,
  wheelSpinRuns: 6,
  wheelSpinMs: 15 * 60 * 1000,
  firstStuckRuns: 2,
  sameCaseRuns: 3,
  sleepyMs: 10 * 60 * 1000,
};

/**
 * @param {object} ctx
 *   now, openedAt, lastKeyAt, lastBubbleAt   timestamps (ms)
 *   codeIsStarter                             boolean
 *   failStreak                                consecutive failed runs
 *   sameCaseStreak, sameCaseIndex             consecutive runs failing on the same case
 *   hintsRevealed, hintsTotal
 *   fired                                     Set of trigger ids already used on this problem
 *   errorKind                                 kind of the latest error (from explainResult), if just ran
 *   muted, hidden                             booleans
 *   solved                                    problem already solved and last run passed
 * @returns {{ id: string, kind: string, caseIndex?: number } | null}
 */
export function decideTrigger(ctx) {
  const { now, openedAt, lastKeyAt, lastBubbleAt = 0, fired } = ctx;
  if (ctx.muted || ctx.hidden || ctx.solved) return null;
  // Right after a run the user is waiting for feedback, not typing.
  if (!ctx.justRan && now - lastKeyAt < RULES.typingQuietMs) return null;

  // Errors are explained right after the run that caused them — exempt from grace/cooldown,
  // but each error kind is only explained once per problem.
  if (ctx.errorKind && !fired.has(`error:${ctx.errorKind}`)) {
    return { id: `error:${ctx.errorKind}`, kind: 'error' };
  }

  if (now - openedAt < RULES.graceMs) return null;
  if (now - lastBubbleAt < RULES.cooldownMs) return null;

  const allHints = ctx.hintsRevealed >= ctx.hintsTotal;
  if (
    !fired.has('wheelSpin') &&
    allHints &&
    (ctx.failStreak >= RULES.wheelSpinRuns || now - openedAt >= RULES.wheelSpinMs)
  ) {
    return { id: 'wheelSpin', kind: 'wheelSpin' };
  }
  if (!fired.has('sameCase') && ctx.sameCaseStreak >= RULES.sameCaseRuns) {
    return { id: 'sameCase', kind: 'sameCase', caseIndex: ctx.sameCaseIndex };
  }
  if (!fired.has('firstStuck') && ctx.failStreak >= RULES.firstStuckRuns && ctx.hintsRevealed === 0) {
    return { id: 'firstStuck', kind: 'firstStuck' };
  }
  if (!fired.has('blankStart') && ctx.codeIsStarter && now - openedAt >= RULES.blankStartMs) {
    return { id: 'blankStart', kind: 'blankStart' };
  }
  if (!fired.has('longPause') && !ctx.codeIsStarter && now - lastKeyAt >= RULES.longPauseMs) {
    return { id: 'longPause', kind: 'longPause' };
  }
  return null;
}

// Soft gate between hint reveals: wait for one run or 45 s before the next hint.
export const HINT_GATE_MS = 45 * 1000;
export function hintGate({ hintsRevealed, lastHintAt, runsSinceHint, now }) {
  if (hintsRevealed === 0 || !lastHintAt) return 'ok';
  if (runsSinceHint > 0 || now - lastHintAt >= HINT_GATE_MS) return 'ok';
  return 'tryFirst';
}

export function idleMood({ now, lastKeyAt, running, lastOutcome }) {
  if (running) return 'thinking';
  if (lastOutcome === 'accepted') return 'celebrate';
  if (lastOutcome === 'passing') return 'happy';
  if (lastOutcome === 'failing') return 'concerned';
  if (now - lastKeyAt >= RULES.sleepyMs) return 'sleepy';
  return 'idle';
}
