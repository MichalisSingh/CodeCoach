// Verifies the problem bank: every reference solution must pass all of its tests,
// and the untouched starter code must fail (so tests actually test something).
// Run with `npm test`.
import { PROBLEMS, TOPICS, DIFFICULTIES, SAMPLE_COUNT } from '../src/data/problems.js';
import { judge } from '../src/lib/judge.js';

let failures = 0;
const fail = (msg) => {
  failures++;
  console.error(`  ✗ ${msg}`);
};

// Problems from this id on must set solution.timeRank (older ones predate it).
const TIME_RANK_REQUIRED_FROM = 31;

const ids = new Set();
const titles = new Set();
const functionNames = new Set();
for (const p of PROBLEMS) {
  if (ids.has(p.id)) fail(`duplicate id ${p.id}`);
  ids.add(p.id);
  if (titles.has(p.title)) fail(`duplicate title "${p.title}"`);
  titles.add(p.title);
  if (functionNames.has(p.functionName)) fail(`${p.title}: duplicate functionName "${p.functionName}"`);
  functionNames.add(p.functionName);
  if (!TOPICS.includes(p.topic)) fail(`${p.title}: unknown topic "${p.topic}"`);
  if (!DIFFICULTIES.includes(p.difficulty)) fail(`${p.title}: unknown difficulty "${p.difficulty}"`);
  if (p.tests.length < SAMPLE_COUNT) fail(`${p.title}: needs at least ${SAMPLE_COUNT} tests`);
  if (!p.examples?.length) fail(`${p.title}: has no examples`);
  if (p.hints?.length !== 3) fail(`${p.title}: needs exactly 3 hints (has ${p.hints?.length ?? 0})`);
  if (p.hints.some((h) => !h.trim())) fail(`${p.title}: has an empty hint`);
  if (p.id >= TIME_RANK_REQUIRED_FROM && p.solution.timeRank == null) fail(`${p.title}: solution.timeRank is missing`);
  p.tests.forEach((t, i) => {
    if (t.args.length !== p.params.length) fail(`${p.title}: test ${i + 1} has ${t.args.length} args, expected ${p.params.length}`);
  });

  const base = { functionName: p.functionName, params: p.params, returns: p.returns, compare: p.compare, tests: p.tests };

  const ref = judge({ ...base, code: p.solution.code });
  if (ref.status !== 'Accepted') {
    const bad = ref.cases.findIndex((c) => !c.pass);
    fail(`${p.title}: reference solution ${ref.status} (${ref.passed}/${ref.total})` +
      (bad >= 0 ? ` — case ${bad + 1}: got ${ref.cases[bad].output ?? ref.cases[bad].error}, expected ${ref.cases[bad].expected}` : ` — ${ref.error}`));
  }

  const starter = judge({ ...base, code: p.starterCode });
  if (starter.status === 'Accepted') fail(`${p.title}: starter code passes all tests`);
  if (starter.status === 'Compile Error') fail(`${p.title}: starter code does not compile — ${starter.error}`);
}

if (failures) {
  console.error(`\n${failures} problem(s) failed verification.`);
  process.exit(1);
}
console.log(`✓ ${PROBLEMS.length} problems verified (${PROBLEMS.reduce((n, p) => n + p.tests.length, 0)} test cases).`);

// ---- Visualizer sorting algorithms must actually sort ----
const { SORTING_ALGORITHMS, PRESETS } = await import('../src/visualizer/sorting.js');
let vizFailures = 0;
for (const algo of SORTING_ALGORITHMS) {
  for (const preset of PRESETS) {
    for (const n of [2, 3, 8, 17, 40]) {
      const input = preset.make(n);
      const frames = algo.run(input);
      const out = frames.at(-1).items.map((x) => x.value);
      const expected = [...input].sort((a, b) => a - b);
      const ids = new Set(frames.at(-1).items.map((x) => x.id));
      if (JSON.stringify(out) !== JSON.stringify(expected) || ids.size !== n) {
        vizFailures++;
        console.error(`  ✗ ${algo.name} (${preset.label}, n=${n}) produced ${JSON.stringify(out)}`);
      }
      if (frames.some((f) => f.items.length !== n)) {
        vizFailures++;
        console.error(`  ✗ ${algo.name} (${preset.label}, n=${n}) has a frame with the wrong length`);
      }
    }
  }
}
if (vizFailures) process.exit(1);
console.log(`✓ ${SORTING_ALGORITHMS.length} visualizer sorting algorithms verified.`);

// ---- Mascot trigger rules (src/lib/mascotBrain.js) ----
const { decideTrigger, hintGate, RULES } = await import('../src/lib/mascotBrain.js');
const { explainResult } = await import('../src/lib/errorExplainer.js');
let brainFailures = 0;
const expect = (name, got, want) => {
  if (got !== want) {
    brainFailures++;
    console.error(`  ✗ ${name}: got ${got}, want ${want}`);
  }
};
const T0 = 1_000_000_000;
const base = (o = {}) => ({
  now: T0 + 10 * 60_000, openedAt: T0, lastKeyAt: T0 + 5 * 60_000, lastBubbleAt: 0, codeIsStarter: false,
  failStreak: 0, sameCaseStreak: 0, sameCaseIndex: -1, hintsRevealed: 0, hintsTotal: 3, fired: new Set(),
  muted: false, hidden: false, solved: false, ...o,
});
const id = (ctx) => decideTrigger(ctx)?.id ?? null;
expect('firstStuck after 2 fails', id(base({ failStreak: 2 })), 'firstStuck');
expect('no firstStuck once a hint is open', id(base({ failStreak: 2, hintsRevealed: 1, lastKeyAt: base().now - 1000 * 10 })), null);
expect('quiet while typing', id(base({ failStreak: 2, lastKeyAt: base().now - 1000 })), null);
expect('grace period (first 2 min)', id(base({ failStreak: 2, now: T0 + 60_000, lastKeyAt: T0 })), null);
expect('cooldown after a bubble', id(base({ failStreak: 2, lastBubbleAt: base().now - 60_000 })), null);
expect('never repeats a trigger', id(base({ failStreak: 2, fired: new Set(['firstStuck']) })), 'longPause');
expect('muted problem is silent', id(base({ failStreak: 5, muted: true })), null);
expect('hidden tab is silent', id(base({ failStreak: 5, hidden: true })), null);
expect('sameCase beats firstStuck', id(base({ failStreak: 3, sameCaseStreak: 3, sameCaseIndex: 1 })), 'sameCase');
expect('wheel-spin when all hints used', id(base({ failStreak: 6, hintsRevealed: 3 })), 'wheelSpin');
expect('blank start after 3 min', id(base({ codeIsStarter: true, now: T0 + RULES.blankStartMs + 5000, lastKeyAt: T0 })), 'blankStart');
expect('error explained right after a run, even mid-grace', id(base({ now: T0 + 5000, lastKeyAt: T0 + 4000, justRan: true, errorKind: 'not-defined' })), 'error:not-defined');
expect('same error kind explained once', id(base({ justRan: true, errorKind: 'x', fired: new Set(['error:x']), now: T0 + 5000, lastKeyAt: T0 + 4000 })), null);
expect('hint gate: second hint too soon', hintGate({ hintsRevealed: 1, lastHintAt: T0, runsSinceHint: 0, now: T0 + 10_000 }), 'tryFirst');
expect('hint gate: after a run', hintGate({ hintsRevealed: 1, lastHintAt: T0, runsSinceHint: 1, now: T0 + 10_000 }), 'ok');
expect('hint gate: after 45s', hintGate({ hintsRevealed: 1, lastHintAt: T0, runsSinceHint: 0, now: T0 + 46_000 }), 'ok');

// ---- Error explanations (src/lib/errorExplainer.js), against real judge output ----
const runFor = (code, args = [[1, 2]], expected = 3, extra = {}) =>
  judge({ code, functionName: 'f', params: [{ name: 'a', type: 'number[]' }], returns: 'number', compare: 'exact', tests: [{ args, expected }], ...extra });
const kind = (r) => explainResult(r)?.kind ?? null;
expect('explain: read of undefined', kind(runFor('function f(a) {\n  return a[5].x;\n}')), 'read-undefined');
expect('explain: line number', explainResult(runFor('function f(a) {\n  let s = 0;\n  return a[5].x;\n}'))?.line, 3);
expect('explain: not defined', kind(runFor('function f(a) { return total; }')), 'not-defined');
expect('explain: not a function', kind(runFor('function f(a) { return a.push2(1); }')), 'not-function');
expect('explain: const reassign', kind(runFor('function f(a) { const s = 0; s = 1; return s; }')), 'const-assign');
expect('explain: syntax', kind(runFor('function f(a) { return ( }')), 'syntax-token');
expect('explain: missing return', kind(runFor('function f(a) { let s = 0; for (const x of a) s += x; }')), 'returned-undefined');
expect('explain: wrong type', kind(runFor('function f(a) { return "3"; }')), 'wrong-type');
expect('explain: off by one', kind(judge({ code: 'function f(a) { return a.slice(1); }', functionName: 'f', params: [{ name: 'a', type: 'number[]' }], returns: 'number[]', tests: [{ args: [[1, 2, 3]], expected: [1, 2, 3] }] })), 'off-by-one');
expect('explain: recursion', kind(runFor('function f(a) { return f(a); }')), 'stack-overflow');
expect('explain: timeout', kind({ status: 'Time Limit Exceeded' }), 'timeout');
expect('explain: plain wrong value has no explanation', kind(runFor('function f(a) { return 4; }')), null);
if (brainFailures) process.exit(1);
console.log('✓ mascot trigger rules and error explanations verified.');

// ---- Companion physics (src/lib/companionPhysics.js) ----
const P = await import('../src/lib/companionPhysics.js');
let physFailures = 0;
const check = (name, ok, info = '') => { if (!ok) { physFailures++; console.error(`  ✗ ${name} ${info}`); } };
const floor = { x1: 0, x2: 1000, y: 800, id: 'floor' };
const shelf = { x1: 300, x2: 600, y: 400, id: 'shelf' };
const bounds = { left: 0, right: 1000, top: 56 };
const fallUntilRest = (b, surfaces, max = 2000) => {
  let landed = null, frames = 0, maxImpact = 0;
  while (!landed && frames++ < max) {
    const r = P.stepAir(b, 1, surfaces, bounds);
    b = r.body; landed = r.landedOn; maxImpact = Math.max(maxImpact, r.impact);
  }
  return { b, landed, frames, maxImpact };
};
{
  const r = fallUntilRest({ x: 100, y: 200, vx: 0, vy: 0 }, [floor, shelf]);
  check('falls to the floor', r.landed?.id === 'floor' && r.b.y === 800, JSON.stringify(r.b));
  check('bounces before settling', r.frames > 60);
}
{
  const r = fallUntilRest({ x: 450, y: 150, vx: 0, vy: 0 }, [floor, shelf]);
  check('lands on a shelf above the floor', r.landed?.id === 'shelf', r.landed?.id);
}
{
  const r = fallUntilRest({ x: 990, y: 300, vx: 25, vy: -5 }, [floor]);
  check('stays inside the walls', r.b.x <= 1000 - P.PHYS.size / 2 && r.b.x >= P.PHYS.size / 2, String(r.b.x));
}
{
  const r = fallUntilRest({ x: 500, y: 120, vx: 0, vy: -40 }, [floor]);
  check('ceiling stops a hard upward throw', r.landed?.id === 'floor');
}
{
  const v = P.jumpVelocity({ x: 100, y: 800 }, 450, 400, 50);
  const r = fallUntilRest({ x: 100, y: 800, vx: v.vx, vy: v.vy }, [floor, shelf]);
  check('jump arc lands on the target shelf', r.landed?.id === 'shelf' && Math.abs(r.b.x - 450) < 40, `${r.landed?.id} x=${r.b.x.toFixed(1)}`);
}
{
  let b = { x: 100, y: 800, vx: 0, vy: 0 }, arrived = false, n = 0;
  while (!arrived && n++ < 1000) ({ body: b, arrived } = P.stepWalk(b, 1, floor, 300));
  check('walks to its target', arrived && b.x === 300);
  check('walk target is clamped to the surface', P.stepWalk({ x: 590, y: 400 }, 1, shelf, 5000).body.x <= 600 - P.PHYS.edgePad);
  check('supported on its surface', P.supported({ x: 450, y: 400 }, shelf) && !P.supported({ x: 700, y: 400 }, shelf));
}
{
  const moved = { ...shelf, y: 250 };
  const f = P.followSurface({ x: 450, y: 400, vx: 0, vy: 0 }, shelf, [floor, moved]);
  check('follows its surface when a pane is resized', f.surface === moved && f.body.y === 250 && P.supported(f.body, f.surface));
  check('falls when its surface disappears', P.followSurface({ x: 450, y: 400 }, shelf, [floor]).surface === null);
}
{
  const t = P.throwVelocity(300, 400);
  check('throw speed is capped', Math.abs(Math.hypot(t.vx, t.vy) - P.PHYS.maxThrow) < 1e-9);
}
if (physFailures) process.exit(1);
console.log('✓ companion physics verified.');
