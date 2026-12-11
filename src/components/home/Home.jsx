import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  ArrowRight,
  ChartColumn,
  Check,
  ChevronDown,
  Circle,
  CircleCheck,
  CircleX,
  CodeXml,
  ExternalLink,
  Flame,
  Info,
  Lightbulb,
  Pause,
  Play,
  Repeat,
  ScanSearch,
  TriangleAlert,
} from 'lucide-react';
import { useProgress } from '../../context/progress';
import { useCloud } from '../../context/cloud';
import { PROBLEMS, TOPICS } from '../../data/problems';
import { VISUALIZERS } from '../../visualizer/catalog';
import { MAKER, CHANGELOG } from '../../data/about';
import { MASCOT_NAME } from '../../data/mascotLines';
import { computeStats, REVIEW_INTERVALS } from '../../lib/stats';
import { upNext } from '../../lib/nextStep';
import { problemHref } from '../../hooks/useHashRoute';
import { MascotFigure } from '../mascot/MascotFigure';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { STATE_COLORS } from '../visualizer/palette';
import { DifficultyBadge } from '../ui';
import { HeroDemo } from './HeroDemo';
import { useIris, useStill, useStory } from './motion';
import { useCountUp } from '../../hooks/useCountUp';
import { openSettings } from '../../lib/openSettings';

// One set of edges, one vertical rhythm and one look per control, shared by every section.
const WRAP = 'mx-auto w-full max-w-6xl px-5 sm:px-8';
const SECTION = 'py-20 sm:py-24';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink';
const PRESS = 'transition-[transform,filter,background-color,border-color] duration-150 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none';
const BTN_PRIMARY = `inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-5 font-medium text-accent-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] hover:brightness-105 ${PRESS} ${FOCUS}`;
const BTN_SECONDARY = `inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line bg-panel px-5 font-medium text-fg hover:border-faint/40 hover:bg-inset disabled:pointer-events-none disabled:opacity-60 ${PRESS} ${FOCUS}`;
const BTN_SMALL = `inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-panel px-4 text-sm font-medium text-fg hover:bg-inset ${PRESS} ${FOCUS}`;
const CARD = 'rounded-2xl border border-line bg-panel';
// Linked cards lift 2px; the arrow inside nudges right.
const LINK_CARD = `${CARD} group block transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-faint/40 hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.18)] motion-reduce:transform-none ${FOCUS}`;
const ARROW = 'transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transform-none';
// A card whose one link is stretched over it, for cards that also hold a control.
const STRETCHED_CARD = `${CARD} group relative transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-faint/40 hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.18)] motion-reduce:transform-none has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-accent-ink`;
// Text links draw their underline on hover.
const TEXT_LINK = `rounded-sm bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-px transition-[background-size,color] duration-300 ease-out hover:bg-[length:100%_1px] ${FOCUS}`;

const enter = (ms) => ({ '--enter-delay': `${ms}ms` });

function SectionTitle({ id, title, children }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="text-3xl font-medium leading-tight tracking-[-0.02em] text-balance sm:text-4xl">
        {title}
      </h2>
      {children && <p className="mt-4 text-lg leading-8 text-muted">{children}</p>}
    </div>
  );
}

export function Home() {
  const { state } = useProgress();
  const stats = computeStats(state);
  const returning = stats.submissions > 0;
  const next = returning ? upNext(state, stats) : null;
  const startHref = next ? problemHref(next.problem) : '#/problems/two-sum';

  return (
    <div className="min-h-full overflow-x-clip">
      {/* The welcome bar and the hero share the first screen. */}
      <div className="flex flex-col lg:min-h-[calc(100svh-3.5rem)]">
        {returning && <WelcomeBack stats={stats} next={next} />}
        <Hero startHref={startHref} />
      </div>
      <HowItWorks />
      <Features />
      <MeetMascot />
      <AboutMaker />
      <Faq />
      <Closing startHref={startHref} next={next} />
    </div>
  );
}

/* ---------- 1. Hero: the pitch on the left, the product working on the right ---------- */

function Hero({ startHref }) {
  const { user, authError } = useCloud();
  // Three facts, counted from the data. "No account" is said in the note under the buttons.
  const facts = [
    [PROBLEMS.length, 'JavaScript problems'],
    [TOPICS.length, 'interview patterns'],
    [VISUALIZERS.length, 'algorithm visualizers'],
  ];

  return (
    <section aria-labelledby="home-title" className="flex flex-1 flex-col">
      <div className={`${WRAP} grid flex-1 items-center gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:py-10`}>
        <div className="min-w-0">
          <h1
            id="home-title"
            className="cc-enter text-[2.75rem] font-medium leading-[1.02] tracking-[-0.035em] text-balance sm:text-6xl xl:text-[4rem]"
            style={enter(0)}
          >
            Practise coding interviews with real tests
          </h1>
          <p className="cc-enter mt-6 max-w-xl text-lg leading-8 text-muted" style={enter(80)}>
            Work through {PROBLEMS.length} JavaScript problems and check every answer against real test cases. Stuck? {MASCOT_NAME} gives you a hint, not
            the solution. It's free, and everything runs in your browser.
          </p>

          <div className="cc-enter mt-9 flex flex-col gap-3 sm:flex-row" style={enter(160)}>
            <a href={startHref} className={BTN_PRIMARY}>
              Start practising <ArrowRight strokeWidth={1.75} size={17} aria-hidden="true" className={ARROW} />
            </a>
            <a href="#/problems" className={BTN_SECONDARY}>
              Browse all {PROBLEMS.length} problems
            </a>
          </div>
          <p className="cc-enter mt-4 max-w-md text-sm leading-6 text-muted" style={enter(200)}>
            {user ? (
              'You are signed in, so your progress is backed up and follows you to your other devices.'
            ) : (
              <>
                No account needed. To back up your progress across devices, sign in with GitHub in{' '}
                <button
                  type="button"
                  onClick={openSettings}
                  className={`rounded-sm text-fg underline decoration-line underline-offset-4 transition-colors hover:decoration-current ${FOCUS}`}
                >
                  Settings
                </button>
                .
              </>
            )}
          </p>
          <p role="status" className="mt-2 text-sm text-rose-700 empty:hidden dark:text-rose-400">
            {authError}
          </p>
        </div>

        <div className="cc-enter min-w-0" style={enter(240)}>
          <HeroDemo />
        </div>
      </div>

      {/* Plain facts, counted from the data */}
      <div className="cc-enter" style={enter(320)}>
        <dl className={`${WRAP} grid grid-cols-3 gap-x-6 py-8`}>
          {facts.map(([n, label]) => (
            <Fact key={label} n={n} label={label} />
          ))}
        </dl>
      </div>
    </section>
  );
}

// Counts up once on load (1 s, the page's one count). Screen readers, phones and reduced
// motion get the final figure.
function Fact({ n, label }) {
  const still = useStill();
  const shown = useCountUp(still ? String(n) : n, 1000);
  return (
    <div className="flex flex-col-reverse">
      <dt className="mt-1 text-sm text-muted">{label}</dt>
      <dd className="font-mono text-2xl tabular-nums text-fg sm:text-3xl">
        <span aria-hidden="true">{shown}</span>
        <span className="sr-only">{n}</span>
      </dd>
    </div>
  );
}

/* ---------- 2. How it works: three steps, one problem followed all the way through ---------- */

const EXAMPLE = PROBLEMS.find((p) => p.slug === 'valid-parentheses') ?? PROBLEMS[1];
const PICKS = [PROBLEMS[0], EXAMPLE, PROBLEMS.find((p) => p.slug === 'contains-duplicate') ?? PROBLEMS[2]];

function HowItWorks() {
  const steps = [
    {
      title: 'Pick a problem',
      text: `Browse ${PROBLEMS.length} problems by topic or difficulty, or take the problem of the day.`,
      visual: <PickVisual />,
    },
    {
      title: 'Write your code',
      text: 'Write JavaScript in a real editor. Your code is saved as you type, so you can come back to it.',
      visual: <CodeVisual />,
    },
    {
      title: 'Run real tests, with hints',
      text: `Run the samples, then submit against hidden tests. If you're stuck, ${MASCOT_NAME} offers a hint, one step at a time.`,
      visual: <TestVisual />,
    },
  ];

  return (
    <section aria-labelledby="how-title" className="bg-band">
      <div className={`${WRAP} ${SECTION}`}>
        <SectionTitle id="how-title" title="Three steps from a blank editor to passing tests">
          Every problem works the same way, so you can spend your time on the thinking.
        </SectionTitle>
        <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col">
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-canvas font-mono text-sm text-fg">
                {i + 1}
              </span>
              <h3 className="mt-5 text-lg font-medium">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mt-2 leading-7 text-muted">{s.text}</p>
              <div className="mt-6 flex-1">{s.visual}</div>
              {i === 0 && (
                <a href="#/problems" className={`group mt-4 inline-flex min-h-11 w-fit items-center gap-1.5 font-medium text-accent-ink ${FOCUS}`}>
                  <span className={TEXT_LINK}>See all {PROBLEMS.length} problems</span>
                  <ArrowRight strokeWidth={1.75} size={15} aria-hidden="true" className={ARROW} />
                </a>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const VISUAL = 'h-full rounded-xl border border-line bg-canvas p-4 text-sm';

// Played while hovered: the selection steps from Two Sum to the example problem.
function PickVisual() {
  const { step, bind } = useStory([1100], 2800, { mode: 'hover' });
  const picked = step === 0 ? PICKS[0] : EXAMPLE;
  return (
    <ul className={`${VISUAL} space-y-1`} aria-hidden="true" {...bind}>
      {PICKS.map((p) => (
        <li
          key={p.id}
          className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 transition-[background-color,color,box-shadow] duration-200 ease-out ${
            p === picked ? 'bg-panel text-fg ring-1 ring-line' : 'text-muted'
          }`}
        >
          <span className="truncate">{p.title}</span>
          <DifficultyBadge difficulty={p.difficulty} plain className="shrink-0 text-xs" />
        </li>
      ))}
    </ul>
  );
}

// Played while hovered: the next lines are typed at about 18 characters a second.
const TYPED = "if ('([{'.includes(ch))\n      stack.push(ch);";
const TYPE_AT = Array.from({ length: TYPED.length }, (_, i) => 250 + i * 55);

function CodeVisual() {
  const { step, bind } = useStory(TYPE_AT, 3700, { mode: 'hover' });
  const typing = step < TYPED.length;
  return (
    <pre className={`${VISUAL} overflow-hidden font-mono leading-6 text-muted`} aria-hidden="true" {...bind}>
      <span className="text-fg">function</span> {EXAMPLE.functionName}(s) {'{\n'}
      {'  const stack = [];\n'}
      {'  for (const ch of s) {\n'}
      {'    '}
      <span className="text-fg">{TYPED.slice(0, step)}</span>
      <span className={`cc-caret cc-caret--still ${typing ? '' : 'opacity-60'}`} />
      {'\n  }\n}'}
    </pre>
  );
}

// Plays by itself (the group's one loop): the three cases tick in about once a second, then
// the hint arrives. Pausable; the pointer entering it starts it again from the top.
const TEST_AT = [500, 1300, 2100, 2900];

function TestVisual() {
  const { step, still, paused, togglePause, bind } = useStory(TEST_AT, 3800);
  const cases = EXAMPLE.tests.slice(0, 3);
  return (
    <div className="relative h-full" {...bind}>
      <div className={`${VISUAL} font-mono`} aria-hidden="true">
        <ul className="space-y-1.5">
          {cases.map((t, i) => {
            const shown = step > i;
            const ok = i < 2;
            return (
              <li key={i} className={`flex items-center gap-2 text-muted transition-opacity duration-200 ${shown ? '' : 'opacity-45'}`}>
                {!shown ? (
                  <Circle size={14} strokeWidth={1.75} className="shrink-0 text-faint" />
                ) : ok ? (
                  <CircleCheck size={14} strokeWidth={1.75} className="shrink-0 text-emerald-600 animate-pop dark:text-emerald-400" />
                ) : (
                  <CircleX size={14} strokeWidth={1.75} className="shrink-0 text-rose-600 animate-pop dark:text-rose-400" />
                )}
                <span className="truncate">
                  {EXAMPLE.functionName}({JSON.stringify(t.args[0])}) → {String(t.expected)}
                </span>
              </li>
            );
          })}
        </ul>
        <p
          className={`mt-3 flex gap-2 border-t border-line pt-3 pr-10 font-sans leading-6 text-fg transition-opacity duration-300 ${
            step > cases.length ? '' : 'opacity-0'
          }`}
        >
          <Lightbulb size={15} strokeWidth={1.75} className="mt-1 shrink-0 text-accent-ink" />
          <span>
            <span className="text-muted">Hint 1 of {EXAMPLE.hints.length}.</span> {EXAMPLE.hints[0]}
          </span>
        </p>
      </div>
      {!still && <PauseButton paused={paused} onToggle={togglePause} what="the test run" className="absolute bottom-3 right-3" />}
    </div>
  );
}

// A round 32 px pause control for anything that keeps moving (44 px to tap).
function PauseButton({ paused, onToggle, what, className = '' }) {
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${paused ? 'Play' : 'Pause'} ${what}`}
      className={`z-10 grid size-8 shrink-0 place-items-center rounded-full bg-fg text-canvas transition-[filter,transform] duration-150 ease-out before:absolute before:-inset-1.5 before:content-[''] hover:brightness-125 active:scale-95 motion-reduce:transform-none ${FOCUS} ${className}`}
    >
      <Icon size={13} strokeWidth={2} fill="currentColor" aria-hidden="true" />
    </button>
  );
}

/* ---------- 3. Features beyond the editor ---------- */

function Features() {
  const sort = useSortLoop();
  return (
    <section aria-labelledby="features-title">
      <div className={`${WRAP} ${SECTION}`}>
        <SectionTitle id="features-title" title="Visualizers, progress and spaced reviews">
          Tools for the rest of your preparation: see how an algorithm works, watch your practice add up and keep patterns fresh.
        </SectionTitle>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {/* The whole card is the link (stretched over it), so the pause button can sit inside it. */}
          <div className={`${STRETCHED_CARD} p-6 md:col-span-2`}>
            <div className="flex min-h-8 items-center justify-between gap-4">
              <Tag icon={ChartColumn}>Visualizers</Tag>
              {!sort.still && <PauseButton paused={sort.paused} onToggle={sort.togglePause} what="the sorting animation" className="relative" />}
            </div>
            <h3 className="mt-3 text-xl font-medium">Watch algorithms think</h3>
            <p className="mt-1.5 max-w-xl leading-7 text-muted">
              Step through every comparison and swap of 6 sorting algorithms, binary search, stacks, queues and binary search trees.
            </p>
            <SortFrame view={sort.view} />
            <a
              href="#/visualize/sorting"
              className="mt-6 inline-flex items-center gap-1.5 font-medium text-accent-ink outline-none after:absolute after:inset-0 after:rounded-2xl after:content-['']"
            >
              Open the visualizer <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" className={ARROW} />
            </a>
          </div>
          <a href="#/dashboard" className={`${LINK_CARD} flex flex-col p-6`}>
            <Tag icon={Flame}>Progress</Tag>
            <h3 className="mt-3 text-xl font-medium">See your effort add up</h3>
            <p className="mt-1.5 leading-7 text-muted">Streaks, weekly goals, badges and a heatmap of the days you practised.</p>
            <MiniHeatmap />
            <span className="mt-6 inline-flex items-center gap-1.5 font-medium text-accent-ink">
              Open the dashboard <ArrowRight strokeWidth={1.75} size={15} aria-hidden="true" className={ARROW} />
            </span>
          </a>
          <div className={`${CARD} p-6`}>
            <Tag icon={Repeat}>Spaced repetition</Tag>
            <h3 className="mt-3 text-xl font-medium">Review problems before you forget them</h3>
            <p className="mt-1.5 max-w-xl leading-7 text-muted">
              Solved problems come back for review after 1, 3, 7, 14, 30 and 60 days, the spacing memory research says helps things stick.
            </p>
            <ol className="mt-6 flex flex-wrap items-center gap-2 font-mono text-sm" aria-label="Review schedule">
              {REVIEW_STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-2">
                  <span className={`rounded-md px-2.5 py-1.5 ${i === 0 ? 'bg-fg text-canvas' : 'bg-inset text-muted'}`}>{s}</span>
                  {i < REVIEW_STEPS.length - 1 && <ArrowRight strokeWidth={1.75} size={12} aria-hidden="true" className="text-faint" />}
                </li>
              ))}
            </ol>
          </div>
          <div className={`${CARD} p-6 md:col-span-2`}>
            <Tag icon={ScanSearch}>Coach review</Tag>
            <h3 className="mt-3 text-xl font-medium">Feedback beyond pass or fail</h3>
            <p className="mt-1.5 leading-7 text-muted">After you submit, a review looks at complexity, data structures and style.</p>
            <ul className="mt-5 divide-y divide-line rounded-lg border border-line text-sm">
              {REVIEW_SAMPLE.map(({ icon: Icon, tone, title, text }) => (
                <li key={title} className="flex gap-3 p-3.5">
                  <Icon size={16} strokeWidth={1.75} aria-hidden="true" className={`mt-0.5 shrink-0 ${tone}`} />
                  <span>
                    <span className="font-medium text-fg">{title}</span>
                    <span className="text-muted"> · {text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const REVIEW_STEPS = ['solve', ...REVIEW_INTERVALS.map((d) => `+${d}d`)];

// Real findings the review can produce (src/lib/review.js), one of each tone.
const REVIEW_SAMPLE = [
  { icon: CircleCheck, tone: 'text-emerald-600 dark:text-emerald-400', title: 'Hash-based lookup', text: 'a Map or Set gives O(1) average membership checks.' },
  { icon: TriangleAlert, tone: 'text-yellow-700 dark:text-yellow-400', title: 'Linear operation inside a loop', text: 'includes() scans the whole array each time. Consider a Set.' },
  { icon: Info, tone: 'text-muted', title: 'Loose equality', text: 'use === instead of == to avoid type-coercion surprises.' },
];

function Tag({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <Icon size={15} strokeWidth={1.75} aria-hidden="true" /> {children}
    </span>
  );
}

// The real sorting visualizer's palette and steps, running bubble sort live: each cycle
// compares one pair, then swaps it or leaves it (one change every 1.3 s). It starts on the
// frame the page used to show still (pass 4, comparing 62 and 30) and, once sorted, dims and
// starts again. Pausable; phones and reduced motion keep the first frame.
const SORT_START = { bars: [38, 62, 30, 52, 45, 70, 24, 80, 88, 96].map((v, id) => ({ id, v })), j: 1, end: 7, pass: 4, phase: 'compare', pair: [62, 30] };
const SORT_WAIT = { compare: 1300, swap: 1300, keep: 1300, done: 2600, dim: 350 };

function sortStep(s) {
  if (s.phase === 'compare') {
    const [a, b] = [s.bars[s.j], s.bars[s.j + 1]];
    if (a.v <= b.v) return { ...s, phase: 'keep', pair: [a.v, b.v] };
    const bars = [...s.bars];
    [bars[s.j], bars[s.j + 1]] = [b, a];
    return { ...s, bars, phase: 'swap', pair: [a.v, b.v] };
  }
  if (s.phase === 'swap' || s.phase === 'keep') {
    const j = s.j + 1;
    if (j + 1 < s.end) return { ...s, j, phase: 'compare', pair: [s.bars[j].v, s.bars[j + 1].v] };
    const end = s.end - 1;
    if (end <= 1) return { ...s, end: 0, phase: 'done' };
    return { ...s, j: 0, end, pass: s.pass + 1, phase: 'compare', pair: [s.bars[0].v, s.bars[1].v] };
  }
  if (s.phase === 'done') return { ...s, phase: 'dim' };
  return SORT_START;
}

function useSortLoop() {
  const still = useStill();
  const [paused, setPaused] = useState(false);
  const [state, next] = useReducer(sortStep, SORT_START);
  const first = useRef(true);
  const playing = !still && !paused;
  useEffect(() => {
    if (!playing) return;
    const wait = SORT_WAIT[state.phase] + (first.current ? 600 : 0);
    first.current = false;
    const t = setTimeout(next, wait);
    return () => clearTimeout(t);
  }, [playing, state]);
  const togglePause = useCallback(() => setPaused((p) => !p), []);
  return { view: still ? SORT_START : state, still, paused, togglePause };
}

function SortFrame({ view }) {
  const { state } = useProgress();
  const dark = state.settings.theme === 'dark';
  const { bars, j, end, pass, phase, pair } = view;
  const slot = new Map(bars.map((b, i) => [b.id, i]));
  const tone = (i) => {
    if (phase === 'done' || phase === 'dim' || i >= end) return 'sorted';
    if (i === j || i === j + 1) return phase === 'swap' ? 'swap' : 'compare';
    return 'default';
  };
  const [a, b] = pair;
  const label = {
    compare: `comparing ${a} and ${b}`,
    keep: `${a} and ${b} are in order`,
    swap: `swapped ${a} and ${b}`,
    done: 'sorted',
    dim: 'sorted',
  }[phase];
  return (
    <div className="mt-6" aria-hidden="true">
      <div className={`relative h-28 border-b border-line transition-opacity duration-300 ${phase === 'dim' ? 'opacity-40' : ''}`}>
        {SORT_START.bars.map(({ id, v }) => {
          const i = slot.get(id);
          return (
            <div
              key={id}
              className="absolute bottom-0 left-0 flex h-full w-[10%] items-end px-[3px] transition-transform duration-300 ease-out"
              style={{ transform: `translateX(${i * 100}%)` }}
            >
              <div
                className="w-full rounded-t-[4px] transition-colors duration-200"
                style={{ height: `${v}%`, background: STATE_COLORS[tone(i)][dark ? 'dark' : 'light'] }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 font-mono text-xs text-muted">
        <span>{phase === 'done' || phase === 'dim' ? 'Bubble sort' : `Bubble sort · pass ${pass}`}</span>
        <span>{label}</span>
      </div>
    </div>
  );
}

function MiniHeatmap() {
  return (
    <div className="mt-6 grid grid-cols-[repeat(12,minmax(0,1fr))] gap-1" aria-hidden="true">
      {Array.from({ length: 48 }, (_, i) => {
        const v = [0, 1, 0, 2, 3, 0, 1, 4, 2, 0, 1, 3][(i * 5 + (i >> 2)) % 12];
        return <span key={i} className={`aspect-square rounded-[3px] ${['bg-inset', 'bg-accent/25', 'bg-accent/45', 'bg-accent/70', 'bg-accent'][v]}`} />;
      })}
    </div>
  );
}

/* ---------- 4. Meet Brackets ---------- */

function MeetMascot() {
  const { state, updateSettings } = useProgress();
  const mode = state.settings.mascotMode ?? 'chatty';
  // The page's dealt moment: the section opens through a circle as it scrolls in. Brackets
  // walks in only once it is open, so the greeting is never under the cover.
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  useIris(ref, useCallback(() => setOpen(true), []));
  return (
    <section ref={ref} aria-labelledby="mascot-title" className="bg-band">
      <div className={`${WRAP} ${SECTION}`}>
        <div className="relative">
          <Greeter ready={open} />
          <SectionTitle id="mascot-title" title={`Meet ${MASCOT_NAME}, your coach`}>
            Our logo, come to life. {MASCOT_NAME} keeps you company in every exercise like a pair-programmer at your side: it heads back to its spot
            while you code, and it's there when you're stuck.
          </SectionTitle>
        </div>

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <ul className="space-y-3 text-lg leading-8 text-muted">
              {[
                "Never interrupts while you're typing, or in your first two minutes.",
                'Offers hints in levels, and never the answer unless you ask.',
                'Explains errors in plain English, with a line to check.',
                'Wanders around while you think. Pick it up, toss it, or tell it to stay put.',
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <Check size={18} strokeWidth={1.75} aria-hidden="true" className="mt-[7px] shrink-0 text-accent-ink" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="text-sm text-muted" id="mascot-mode-label">
                {MASCOT_NAME} mode
              </span>
              <div className="flex rounded-lg bg-canvas p-1 ring-1 ring-inset ring-line" role="group" aria-labelledby="mascot-mode-label">
                {[
                  ['chatty', 'Chatty'],
                  ['quiet', 'Quiet'],
                  ['off', 'Off'],
                ].map(([v, l]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => updateSettings({ mascotMode: v })}
                    aria-pressed={mode === v}
                    className={`h-11 rounded-md px-4 text-sm font-medium transition-colors ${FOCUS} ${
                      mode === v ? 'bg-panel text-fg shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-line' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-3 rounded-2xl border border-line bg-canvas p-5">
            <ChatRow who="you" text="Run → Wrong Answer (2/3 passing)" />
            <ChatRow who="you" text="Run → Wrong Answer (2/3 passing)" />
            <ChatRow who="mascot" mood="wave" text="Two runs without a pass. Want a nudge? Hint 1 is a gentle one." actions={['Show hint', 'Not now']} />
            <ChatRow who="you" text="Run → Runtime Error" />
            <ChatRow who="mascot" mood="concerned" text="You read .next from null. Often that's the edge of a list. Check line 6." />
            <ChatRow who="you" text="Submit → Accepted" />
            <ChatRow who="mascot" mood="celebrate" text="Accepted with 1 hint. Using hints well is a skill too." />
          </div>
        </div>
      </div>
    </section>
  );
}

const GREET_LINES = [
  `Hi, I'm ${MASCOT_NAME}. I'll be around if you get stuck.`,
  'Psst: in the exercises you can pick me up and throw me.',
  "I don't bite. I only byte.",
  'Ready when you are. Pick a problem.',
];

// Entrance animations, shared by the CSS and the walk-phase timer.
const ENTRANCES = {
  side: { ms: 1100, animation: 'cc-enter-side 1100ms cubic-bezier(.25,.8,.35,1) both' },
  up: { ms: 450, animation: 'cc-enter-up 450ms cubic-bezier(.3,1.4,.5,1) both' },
  none: { ms: 0, animation: undefined },
};

// Brackets walks in from the side (pops up on small screens) the first time the
// "Meet Brackets" heading scrolls fully into view, waves, and says hello. Click for more.
function Greeter({ ready }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const timers = useRef([]);
  const wide = useMediaQuery('(min-width: 1024px)');
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const env = useRef({ wide, reduced });
  const [phase, setPhase] = useState('hidden'); // hidden | walk | wave | rest
  const [entrance, setEntrance] = useState('none'); // locked in when the greeting starts
  const [line, setLine] = useState(0);
  const [bubble, setBubble] = useState(false);
  const [bounce, setBounce] = useState(0);

  useEffect(() => {
    env.current = { wide, reduced };
  }, [wide, reduced]);

  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms));
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const greet = (walkMs) => {
    clearTimers();
    later(walkMs, () => {
      setPhase('wave');
      setBubble(true);
    });
    later(walkMs + 2400, () => setPhase('rest'));
    later(walkMs + 5200, () => setBubble(false));
  };

  // Seen: the heading has scrolled fully into view once.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        // isIntersecting flips true on the first pixel; wait until fully in view.
        if (!entry.isIntersecting || entry.intersectionRatio < 0.99) return;
        io.disconnect();
        setSeen(true);
      },
      { threshold: [0, 1], rootMargin: '0px 0px -25% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Greet once it has been seen and the section's iris has opened.
  const greeted = useRef(false);
  useEffect(() => {
    if (!seen || !ready || greeted.current) return;
    greeted.current = true;
    const { wide: w, reduced: r } = env.current;
    const kind = r ? 'none' : w ? 'side' : 'up';
    later(0, () => {
      setEntrance(kind);
      setPhase(ENTRANCES[kind].ms ? 'walk' : 'wave');
      greet(ENTRANCES[kind].ms);
    });
    // greet/later only use refs and state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, ready]);
  useEffect(() => clearTimers, []);

  const onClick = () => {
    if (phase === 'hidden' || phase === 'walk') return;
    setLine((l) => (l + 1) % GREET_LINES.length);
    setBounce((b) => b + 1);
    setPhase('wave');
    greet(0);
  };

  const shown = phase !== 'hidden';
  const mood = phase === 'wave' ? 'wave' : phase === 'rest' ? 'happy' : 'idle';

  return (
    <div
      ref={ref}
      style={shown ? { animation: ENTRANCES[entrance].animation } : undefined}
      className={`relative z-10 mx-auto mb-6 flex w-fit items-center gap-3 lg:absolute lg:top-0 lg:right-0 lg:mb-0 ${shown ? '' : 'invisible'}`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={`Say hi to ${MASCOT_NAME}`}
        className={`shrink-0 rounded-2xl transition-transform hover:scale-105 motion-reduce:transform-none ${phase === 'rest' ? 'cc-still' : ''} ${FOCUS}`}
      >
        <span key={bounce} className={`block ${bounce && !reduced ? 'animate-[cc-hop_0.5s_ease-out]' : ''}`}>
          <MascotFigure mood={mood} size={wide ? 84 : 64} walking={phase === 'walk' && entrance === 'side'} />
        </span>
      </button>
      {/* Text stays rendered so the bubble fades out with its message and keeps its size. */}
      <p
        aria-hidden="true"
        className={`w-52 rounded-2xl border border-line bg-panel px-3.5 py-2 text-sm shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-[opacity,transform] duration-200 ease-out lg:absolute lg:right-0 lg:bottom-full lg:mb-2 lg:w-56 ${
          bubble ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-1 opacity-0'
        }`}
      >
        {GREET_LINES[line]}
      </p>
      <span className="sr-only" aria-live="polite">
        {bubble ? `${MASCOT_NAME}: ${GREET_LINES[line]}` : ''}
      </span>
    </div>
  );
}

function ChatRow({ who, text, mood, actions }) {
  if (who === 'you') {
    return (
      <div className="flex justify-end">
        <span className="rounded-lg bg-inset px-3 py-1.5 font-mono text-[13px] text-muted">{text}</span>
      </div>
    );
  }
  return (
    <div className="flex items-end gap-2">
      <span className="cc-still shrink-0">
        <MascotFigure mood={mood} size={36} />
      </span>
      <div className="rounded-2xl rounded-bl-sm border border-line bg-panel px-3 py-2 text-sm">
        {text}
        {actions && (
          <div className="mt-2 flex gap-1.5" aria-hidden="true">
            <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-fg">{actions[0]}</span>
            <span className="rounded-md px-2 py-0.5 text-xs text-muted">{actions[1]}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 5. About the maker ---------- */

function AboutMaker() {
  return (
    <section aria-labelledby="maker-title">
      <div className={`${WRAP} ${SECTION} grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16`}>
        <div>
          <div className="flex items-center gap-4">
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-inset font-mono text-lg text-fg ring-1 ring-inset ring-line" aria-hidden="true">
              {MAKER.initials}
            </div>
            <div>
              <h2 id="maker-title" className="text-2xl font-medium tracking-[-0.01em]">
                {MAKER.name}
              </h2>
              <p className="text-sm text-muted">{MAKER.role}</p>
            </div>
          </div>
          <div className="mt-6 max-w-2xl space-y-4 text-lg leading-8 text-fg/90">
            {MAKER.bio.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="mt-5 max-w-2xl text-muted">
            Built with React, Tailwind CSS and CodeMirror. Everything runs in your browser, and your progress stays on your device unless you sign in to
            back it up.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={MAKER.repo} target="_blank" rel="noreferrer" className={BTN_SMALL}>
              <CodeXml size={15} strokeWidth={1.75} aria-hidden="true" /> See the source on GitHub
              <ExternalLink strokeWidth={1.75} size={12} aria-hidden="true" className="text-muted" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <a href={`${MAKER.repo}/issues`} target="_blank" rel="noreferrer" className={BTN_SMALL}>
              Report an issue or idea <ExternalLink strokeWidth={1.75} size={12} aria-hidden="true" className="text-muted" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-medium">What's new</h3>
          <ul className="mt-5 space-y-4">
            {CHANGELOG.slice(0, 5).map((c) => (
              <li key={c.text} className="flex gap-4">
                <span className="w-16 shrink-0 pt-0.5 font-mono text-sm leading-6 text-muted">{c.date}</span>
                <span className="leading-7 text-fg/90">{c.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- 6. Questions ---------- */

const FAQ = [
  { q: 'Is it free?', a: 'Yes, completely. There are no paywalls or ads.' },
  {
    q: 'Do I need an account?',
    a: "No. Your code, notes and progress are saved in your browser's local storage. Clearing site data (or Settings → Reset all progress) wipes it.",
  },
  {
    q: 'What does signing in with GitHub do?',
    a: 'It backs up your progress and keeps it in step on every device you sign in on. It is optional, and you can sign out at any time in Settings.',
  },
  {
    q: 'Which language can I use?',
    a: 'JavaScript. Your code runs in a sandboxed Web Worker with a time limit, so an infinite loop shows "Time Limit Exceeded" instead of freezing the page.',
  },
  {
    q: 'How do hints work?',
    a: `Each problem has three hints, from a gentle pointer to almost the full idea, then a worked solution. ${MASCOT_NAME} suggests one if you seem stuck, but you decide when to open them, and using hints never costs you points.`,
  },
  {
    q: `Is ${MASCOT_NAME} or the coach review AI?`,
    a: "No. The review is rule-based static analysis (loop nesting, data structures, style), and the error explanations are hand-written. Correctness is decided by the real test runner.",
  },
  {
    q: 'Can I turn the mascot off?',
    a: `Yes. Settings (the gear icon) has Chatty, Quiet and Off modes. Quiet shows a small badge instead of speech bubbles. You can also mute ${MASCOT_NAME} on a single problem, or untick "Let ${MASCOT_NAME} wander around" to keep it in one spot.`,
  },
];

function Faq() {
  return (
    <section aria-labelledby="faq-title" className="bg-band">
      <div className={`${WRAP} ${SECTION} grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16`}>
        <SectionTitle id="faq-title" title={`Questions about cost, accounts, hints and ${MASCOT_NAME}`} />
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group">
              <summary
                className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 font-medium transition-colors hover:text-accent-ink [&::-webkit-details-marker]:hidden ${FOCUS}`}
              >
                {f.q}
                <ChevronDown strokeWidth={1.75}
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-muted transition-transform duration-200 ease-out group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="max-w-2xl pb-5 leading-7 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 7. Closing call to action ---------- */

function Closing({ startHref, next }) {
  return (
    <section aria-labelledby="closing-title">
      <div className={`${WRAP} ${SECTION} flex flex-col items-start gap-8 sm:flex-row sm:items-center`}>
        <span className="cc-still shrink-0">
          <MascotFigure mood="celebrate" size={80} />
        </span>
        <div className="flex-1">
          <h2 id="closing-title" className="text-3xl font-medium tracking-[-0.02em] text-balance sm:text-4xl">
            {next ? 'Ready for your next passing test?' : 'Ready for your first passing test?'}
          </h2>
          <p className="mt-3 max-w-xl text-lg leading-8 text-muted">
            {next
              ? `${next.problem.title} is a good next step, and ${MASCOT_NAME} will be right there.`
              : `Two Sum is the classic place to start. It takes about 10 minutes, and ${MASCOT_NAME} will be right there.`}
          </p>
        </div>
        <a href={startHref} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
          Start practising <ArrowRight strokeWidth={1.75} size={17} aria-hidden="true" className={ARROW} />
        </a>
      </div>
      <div>
        <p className={`${WRAP} pb-10 text-sm text-muted`}>
          Free, open source, made by one person ·{' '}
          <a href={MAKER.repo} target="_blank" rel="noreferrer" className={`${TEXT_LINK} hover:text-fg`}>
            CodeCoach on GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </section>
  );
}

/* ---------- Returning visitors: a slim progress bar above the hero ---------- */

function WelcomeBack({ stats, next }) {
  const n = stats.dueReviews.length;
  return (
    <div className="bg-panel">
      <div className={`${WRAP} flex flex-wrap items-center gap-x-5 gap-y-3 py-3 text-sm`}>
        <span className="cc-still">
          <MascotFigure mood="wave" size={32} />
        </span>
        <span className="flex items-center gap-1.5 text-muted">
          <Flame size={14} strokeWidth={1.75} aria-hidden="true" className="text-accent-ink" />
          <span>
            <span className="font-mono tabular-nums text-fg">{stats.streaks.current}</span>-day streak
          </span>
        </span>
        <span className="text-muted">
          <span className="font-mono tabular-nums text-fg">
            {stats.solved}/{stats.total}
          </span>{' '}
          solved
        </span>
        {n > 0 && (
          <span className="text-muted">
            <span className="font-mono tabular-nums text-fg">{n}</span> review{n === 1 ? '' : 's'} due
          </span>
        )}
        <span className="flex flex-wrap gap-2 sm:ml-auto">
          <a
            href={problemHref(next.problem)}
            className={`group inline-flex h-11 items-center gap-1.5 rounded-lg border border-line px-3.5 text-sm font-medium hover:bg-inset ${PRESS} ${FOCUS}`}
          >
            {next.cta}: {next.problem.title} <ArrowRight strokeWidth={1.75} size={14} aria-hidden="true" className={ARROW} />
          </a>
          <a href="#/dashboard" className={`inline-flex h-11 items-center rounded-lg px-3.5 text-sm font-medium text-muted hover:bg-inset hover:text-fg ${PRESS} ${FOCUS}`}>
            Dashboard
          </a>
        </span>
      </div>
    </div>
  );
}
