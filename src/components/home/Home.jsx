import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChartColumn,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  CodeXml,
  ExternalLink,
  Flame,
  Github,
  Info,
  Lightbulb,
  LoaderCircle,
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
// Text links draw their underline on hover.
const TEXT_LINK = `rounded-sm bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-px transition-[background-size,color] duration-300 ease-out hover:bg-[length:100%_1px] ${FOCUS}`;

const enter = (ms) => ({ '--enter-delay': `${ms}ms` });

function SectionTitle({ id, eyebrow, title, children }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-medium text-accent-ink">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-3xl font-medium leading-tight tracking-[-0.02em] text-balance sm:text-4xl">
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
  const { user, authError, signIn } = useCloud();
  const [busy, setBusy] = useState(false);
  const totalHints = PROBLEMS.reduce((n, p) => n + p.hints.length, 0);
  const totalTests = PROBLEMS.reduce((n, p) => n + p.tests.length, 0);
  const facts = [
    [PROBLEMS.length, 'problems'],
    [TOPICS.length, 'interview patterns'],
    [totalTests, 'test cases'],
    [totalHints, 'step-by-step hints'],
    [VISUALIZERS.length, 'visualizers'],
    [0, 'accounts needed'],
  ];

  return (
    <section aria-labelledby="home-title" className="flex flex-1 flex-col">
      <div className={`${WRAP} grid flex-1 items-center gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:py-10`}>
        <div className="min-w-0">
          <h1
            id="home-title"
            className="cc-enter text-4xl font-medium leading-[1.06] tracking-[-0.03em] text-balance sm:text-5xl xl:text-[3.5rem]"
            style={enter(0)}
          >
            Practise coding interviews with real tests and a coach that nudges, not spoils
          </h1>
          <p className="cc-enter mt-6 max-w-xl text-lg leading-8 text-muted" style={enter(80)}>
            Work through {PROBLEMS.length} JavaScript problems, check your code against real test cases and open hints one step at a time.
            It's free, and everything runs in your browser.
          </p>

          <div className="cc-enter mt-9 flex flex-col gap-3 sm:flex-row" style={enter(160)}>
            <a href={startHref} className={BTN_PRIMARY}>
              Start practising <ArrowRight size={17} aria-hidden="true" className={ARROW} />
            </a>
            {user ? (
              <a href="#/dashboard" className={BTN_SECONDARY}>
                Open your dashboard
              </a>
            ) : (
              <button
                type="button"
                className={BTN_SECONDARY}
                disabled={busy}
                onClick={() => {
                  setBusy(true);
                  signIn().finally(() => setBusy(false));
                }}
              >
                {busy ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Github size={16} aria-hidden="true" />}
                Sign in with GitHub
              </button>
            )}
          </div>
          <p className="cc-enter mt-4 max-w-md text-sm leading-6 text-muted" style={enter(200)}>
            {user
              ? 'You are signed in, so your progress is backed up and follows you to your other devices.'
              : 'No account needed. Sign in only if you want your progress backed up and on your other devices.'}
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
      <div className="cc-enter border-t border-line" style={enter(320)}>
        <dl className={`${WRAP} grid grid-cols-2 gap-x-6 gap-y-6 py-8 sm:grid-cols-3 lg:grid-cols-6`}>
          {facts.map(([n, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="mt-1 text-sm text-muted">{label}</dt>
              <dd className="font-mono text-2xl tabular-nums text-fg sm:text-3xl">{n}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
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
    <section aria-labelledby="how-title" className="border-t border-line bg-panel">
      <div className={`${WRAP} ${SECTION}`}>
        <SectionTitle id="how-title" eyebrow="How it works" title="Three steps from a blank editor to passing tests">
          Every problem works the same way, so you can spend your time on the thinking.
        </SectionTitle>
        <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col">
              <div className="flex items-center gap-4" aria-hidden="true">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-canvas font-mono text-sm text-fg">{i + 1}</span>
                <span className="hidden h-px flex-1 bg-line md:block" />
              </div>
              <h3 className="mt-5 text-lg font-medium">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mt-2 leading-7 text-muted">{s.text}</p>
              <div className="mt-6 flex-1">{s.visual}</div>
              {i === 0 && (
                <a href="#/problems" className={`group mt-4 inline-flex min-h-11 w-fit items-center gap-1.5 font-medium text-accent-ink ${FOCUS}`}>
                  <span className={TEXT_LINK}>See all {PROBLEMS.length} problems</span>
                  <ArrowRight size={15} aria-hidden="true" className={ARROW} />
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

function PickVisual() {
  return (
    <ul className={`${VISUAL} space-y-1`} aria-hidden="true">
      {PICKS.map((p) => (
        <li
          key={p.id}
          className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 ${p === EXAMPLE ? 'bg-panel ring-1 ring-line' : 'text-muted'}`}
        >
          <span className="truncate">{p.title}</span>
          <DifficultyBadge difficulty={p.difficulty} plain className="shrink-0 text-xs" />
        </li>
      ))}
    </ul>
  );
}

function CodeVisual() {
  return (
    <pre className={`${VISUAL} overflow-hidden font-mono leading-6 text-muted`} aria-hidden="true">
      <span className="text-fg">function</span> {EXAMPLE.functionName}(s) {'{\n'}
      {'  const stack = [];\n'}
      {'  for (const ch of s) {\n'}
      {'    '}
      <span className="cc-caret" />
      {'\n  }\n}'}
    </pre>
  );
}

function TestVisual() {
  const cases = EXAMPLE.tests.slice(0, 3);
  return (
    <div className={`${VISUAL} font-mono`} aria-hidden="true">
      <ul className="space-y-1.5">
        {cases.map((t, i) => {
          const ok = i < 2;
          return (
            <li key={i} className="flex items-center gap-2 text-muted">
              {ok ? (
                <CircleCheck size={14} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <CircleX size={14} className="shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <span className="truncate">
                {EXAMPLE.functionName}({JSON.stringify(t.args[0])}) → {String(t.expected)}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 flex gap-2 border-t border-line pt-3 font-sans leading-6 text-fg">
        <Lightbulb size={15} className="mt-1 shrink-0 text-accent-ink" />
        <span>
          <span className="text-muted">Hint 1 of {EXAMPLE.hints.length}.</span> {EXAMPLE.hints[0]}
        </span>
      </p>
    </div>
  );
}

/* ---------- 3. Features beyond the editor ---------- */

function Features() {
  return (
    <section aria-labelledby="features-title" className="border-t border-line">
      <div className={`${WRAP} ${SECTION}`}>
        <SectionTitle id="features-title" eyebrow="Features" title="Visualizers, progress and spaced reviews">
          Tools for the rest of your preparation: see how an algorithm works, watch your practice add up and keep patterns fresh.
        </SectionTitle>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          <a href="#/visualize/sorting" className={`${LINK_CARD} p-6 md:col-span-2`}>
            <Tag icon={ChartColumn}>Visualizers</Tag>
            <h3 className="mt-3 text-xl font-medium">Watch algorithms think</h3>
            <p className="mt-1.5 max-w-xl leading-7 text-muted">
              Step through every comparison and swap of 6 sorting algorithms, binary search, stacks, queues and binary search trees.
            </p>
            <SortFrame />
            <span className="mt-6 inline-flex items-center gap-1.5 font-medium text-accent-ink">
              Open the visualizer <ArrowRight size={15} aria-hidden="true" className={ARROW} />
            </span>
          </a>
          <a href="#/dashboard" className={`${LINK_CARD} flex flex-col p-6`}>
            <Tag icon={Flame}>Progress</Tag>
            <h3 className="mt-3 text-xl font-medium">See your effort add up</h3>
            <p className="mt-1.5 leading-7 text-muted">Streaks, weekly goals, badges and a heatmap of the days you practised.</p>
            <MiniHeatmap />
            <span className="mt-6 inline-flex items-center gap-1.5 font-medium text-accent-ink">
              Open the dashboard <ArrowRight size={15} aria-hidden="true" className={ARROW} />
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
                  {i < REVIEW_STEPS.length - 1 && <ArrowRight size={12} aria-hidden="true" className="text-faint" />}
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
  { icon: TriangleAlert, tone: 'text-yellow-600 dark:text-yellow-400', title: 'Linear operation inside a loop', text: 'includes() scans the whole array each time. Consider a Set.' },
  { icon: Info, tone: 'text-muted', title: 'Loose equality', text: 'use === instead of == to avoid type-coercion surprises.' },
];

function Tag({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <Icon size={15} strokeWidth={1.75} aria-hidden="true" /> {children}
    </span>
  );
}

// A still frame from the real sorting visualizer, in its own palette: the last three bars
// are in place, two are being compared. It shows what the page actually looks like.
const FRAME = [
  [38, 'default'],
  [62, 'compare'],
  [30, 'compare'],
  [52, 'default'],
  [45, 'default'],
  [70, 'default'],
  [24, 'default'],
  [80, 'sorted'],
  [88, 'sorted'],
  [96, 'sorted'],
];

function SortFrame() {
  const { state } = useProgress();
  const dark = state.settings.theme === 'dark';
  return (
    <div className="mt-6" aria-hidden="true">
      <div className="flex h-28 items-end gap-1.5 border-b border-line">
        {FRAME.map(([h, s], i) => (
          <div key={i} className="flex-1 rounded-t-[4px]" style={{ height: `${h}%`, background: STATE_COLORS[s][dark ? 'dark' : 'light'] }} />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 font-mono text-xs text-muted">
        <span>Bubble sort · pass 4</span>
        <span>comparing 62 and 30</span>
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
  const moods = [
    ['idle', 'Watching quietly'],
    ['thinking', 'Running your tests'],
    ['concerned', 'Spotted an error'],
    ['celebrate', 'All tests pass'],
  ];
  return (
    <section aria-labelledby="mascot-title" className="border-t border-line bg-panel">
      <div className={`${WRAP} ${SECTION}`}>
        <div className="relative">
          <Greeter />
          <SectionTitle id="mascot-title" eyebrow="Your coach" title={`Meet ${MASCOT_NAME}`}>
            Our logo, come to life. {MASCOT_NAME} keeps you company in every exercise like a pair-programmer at your side: it heads back to its spot
            while you code, and it's there when you're stuck.
          </SectionTitle>
        </div>

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2">
              {moods.map(([m, label]) => (
                <div key={m} className="flex flex-col items-center rounded-2xl border border-line bg-canvas p-5 text-center">
                  <MascotFigure mood={m} size={72} />
                  <span className="mt-3 text-sm text-muted">{label}</span>
                </div>
              ))}
            </div>
            <ul className="mt-8 space-y-2.5 text-muted">
              {[
                "Never interrupts while you're typing, or in your first two minutes.",
                'Offers hints in levels, and never the answer unless you ask.',
                'Explains errors in plain English, with a line to check.',
                'Wanders around while you think. Pick it up, toss it, or tell it to stay put.',
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <Check size={16} strokeWidth={1.75} aria-hidden="true" className="mt-1 shrink-0 text-accent-ink" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="text-sm text-muted" id="mascot-mode-label">
                {MASCOT_NAME} mode
              </span>
              <div className="flex rounded-lg bg-inset p-1" role="group" aria-labelledby="mascot-mode-label">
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
                    className={`h-10 rounded-md px-4 text-sm font-medium transition-colors ${FOCUS} ${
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
function Greeter() {
  const ref = useRef(null);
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

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = () => {
      const { wide: w, reduced: r } = env.current;
      const kind = r ? 'none' : w ? 'side' : 'up';
      setEntrance(kind);
      setPhase(ENTRANCES[kind].ms ? 'walk' : 'wave');
      greet(ENTRANCES[kind].ms);
    };
    if (typeof IntersectionObserver === 'undefined') {
      start();
      return clearTimers;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        // isIntersecting flips true on the first pixel; wait until fully in view.
        if (!entry.isIntersecting || entry.intersectionRatio < 0.99) return;
        io.disconnect();
        start();
      },
      { threshold: [0, 1], rootMargin: '0px 0px -25% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimers();
    };
    // start/greet only use refs and state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        className={`shrink-0 rounded-2xl transition-transform hover:scale-105 motion-reduce:transform-none ${FOCUS}`}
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
      <MascotFigure mood={mood} size={36} className="shrink-0" />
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
    <section aria-labelledby="maker-title" className="border-t border-line">
      <div className={`${WRAP} ${SECTION} grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16`}>
        <div>
          <p className="text-sm font-medium text-accent-ink">About the maker</p>
          <div className="mt-5 flex items-center gap-4">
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
              <ExternalLink size={12} aria-hidden="true" className="text-muted" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <a href={`${MAKER.repo}/issues`} target="_blank" rel="noreferrer" className={BTN_SMALL}>
              Report an issue or idea <ExternalLink size={12} aria-hidden="true" className="text-muted" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="lg:border-l lg:border-line lg:pl-12">
          <h3 className="text-sm font-medium text-accent-ink">What's new</h3>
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
    <section aria-labelledby="faq-title" className="border-t border-line">
      <div className={`${WRAP} ${SECTION} grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16`}>
        <SectionTitle id="faq-title" eyebrow="FAQ" title="Common questions">
          Short answers about cost, accounts, hints and {MASCOT_NAME}.
        </SectionTitle>
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group">
              <summary
                className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 font-medium transition-colors hover:text-accent-ink [&::-webkit-details-marker]:hidden ${FOCUS}`}
              >
                {f.q}
                <ChevronDown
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
    <section aria-labelledby="closing-title" className="border-t border-line bg-panel">
      <div className={`${WRAP} ${SECTION} flex flex-col items-start gap-8 sm:flex-row sm:items-center`}>
        <MascotFigure mood="celebrate" size={80} className="shrink-0" />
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
          Start practising <ArrowRight size={17} aria-hidden="true" className={ARROW} />
        </a>
      </div>
      <div className="border-t border-line">
        <p className={`${WRAP} py-8 text-sm text-muted`}>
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
    <div className="border-b border-line bg-panel">
      <div className={`${WRAP} flex flex-wrap items-center gap-x-5 gap-y-3 py-3 text-sm`}>
        <MascotFigure mood="wave" size={32} />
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
            className={`group inline-flex h-10 items-center gap-1.5 rounded-lg border border-line px-3.5 text-sm font-medium hover:bg-inset ${PRESS} ${FOCUS}`}
          >
            {next.cta}: {next.problem.title} <ArrowRight size={14} aria-hidden="true" className={ARROW} />
          </a>
          <a href="#/dashboard" className={`inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-medium text-muted hover:bg-inset hover:text-fg ${PRESS} ${FOCUS}`}>
            Dashboard
          </a>
        </span>
      </div>
    </div>
  );
}
