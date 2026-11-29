// Everything Brackets says. Rules from the research:
// one or two sentences (< 140 chars), at most one question, second person, praise the
// strategy, never intelligence; normalise failure; no "Easy!", "Just…", or exclamation spam.

export const MASCOT_NAME = 'Brackets';

export const LINES = {
  greetNew: [
    "Hi, I'm Brackets. I'll stay quiet while you code and offer a nudge if you get stuck.",
  ],
  idleIntro: [
    'Need a nudge? Click me any time.',
    "I'm here if you want a hint. No pressure.",
  ],
  // T1 — two failed runs, no hints yet
  firstStuck: [
    'Two runs without a pass. Want a nudge? Hint 1 is a gentle one.',
    "That's two tries. Want a small hint to point you the right way?",
    'Still red? Hint 1 just points at the key detail. No spoilers.',
  ],
  // T2 — the same test keeps failing
  sameCase: [
    'Test {case} keeps failing. Want to compare expected vs actual side by side?',
    "Test {case} is the stubborn one. Let's look at what it expects.",
  ],
  // T4 — starter code untouched for a while
  blankStart: [
    'Not sure where to start? Try the brute-force version first. Correct beats clever.',
    'Blank editor? Write the simplest thing that could work, then improve it.',
  ],
  // T5 — partial code, long pause
  longPause: [
    'Taking a breather is fine. Want me to point you at the next step?',
    'Thinking it through? Talking the example out loud often unlocks it.',
  ],
  // T6 — wheel-spinning: everything revealed and still stuck
  wheelSpin: [
    'Studying a worked example is a valid move. Read the solution, then re-type it from memory.',
    "You've given this a real go. The visualizer or the solution might make it click.",
  ],
  // T7 — success
  solvedFirstTry: [
    'All tests pass on your first submit, with no hints. That approach was spot on.',
    'First-try accept! Your edge-case handling held up.',
  ],
  solvedNoHints: [
    'Accepted, with no hints needed. Check the coach review for complexity notes.',
    'All green, and you got there on your own. Nice persistence through the failing runs.',
  ],
  solvedWithHints: [
    'Accepted with {hints} hint{s}. Using hints well is a skill too.',
    'All green! The hint pointed the way, and you wrote it. It comes back for review in a day.',
  ],
  resolved: ['Solved again. That recall is what spaced repetition is for.', 'Still got it. Nice review.'],
  samplesPass: ['Samples pass. Submit to try the hidden tests.', 'Looking good on the samples. Edge cases live in the hidden tests.'],
  progress: ['{passed}/{total} passing. That\'s progress. Look at the first red case.', 'Getting closer: {passed} of {total} pass.'],
  // Soft gate between hints
  tryHintFirst: ['Did hint {n} help? Give it a quick try first. You might not need the next one.'],
  allHintsUsed: ["That's every hint. The Solution tab has a full walkthrough when you're ready."],
  hintRevealed: ['Hint {n} is open on the left. Take your time.'],
  running: ['Running your tests…'],
  menu: ['How can I help?'],
  noError: ['No error to explain right now. Run your code and I\'ll take a look.'],
  muted: ["Got it. I'll stay quiet on this problem. Click me if you need me."],
  // Dashboard / home
  dashNew: ["Hi, I'm Brackets! Let's solve your first problem together."],
  dashSolvedToday: ['You practised today. That counts.', 'Nice work today. Your heatmap just got brighter.'],
  dashGoalMet: ['Weekly goal reached! Anything extra is a bonus.'],
  dashReviewsDue: ['{n} review{s} due. Re-solving from memory is how patterns stick.'],
  dashGap: ["Welcome back, no pressure. Let's pick up something friendly."],
  dashDefault: ['Ready when you are. Up next is a good place to start.'],
};

export function pickLine(key, vars = {}, seed = 0) {
  const options = LINES[key] ?? [key];
  const line = options[Math.abs(seed) % options.length];
  return line.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}
