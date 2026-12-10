import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChartColumn,
  Check,
  ChevronDown,
  CircleCheck,
  CodeXml,
  ExternalLink,
  Flame,
  FlaskConical,
  Lightbulb,
  ListChecks,
  Repeat,
  ScanSearch,
  TriangleAlert,
} from 'lucide-react';
import { useProgress } from '../../context/progress';
import { PROBLEMS, TOPICS } from '../../data/problems';
import { VISUALIZERS } from '../../visualizer/catalog';
import { MAKER, CHANGELOG } from '../../data/about';
import { MASCOT_NAME } from '../../data/mascotLines';
import { computeStats } from '../../lib/stats';
import { upNext } from '../../lib/nextStep';
import { problemHref } from '../../hooks/useHashRoute';
import { MascotFigure } from '../mascot/MascotFigure';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { STATE_COLORS } from '../visualizer/palette';
import { HeroDemo } from './HeroDemo';

// Fades sections in as they scroll into view (no-op under reduced motion via CSS).
function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${shown ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const SectionTitle = ({ eyebrow, title, children }) => (
  <div className="max-w-4xl">
    <p className="text-sm text-muted">{eyebrow}</p>
    <h2 className="mt-2 text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl">{title}</h2>
    {children && <p className="mt-3 text-lg text-muted">{children}</p>}
  </div>
);

const CARD = 'rounded-2xl border border-line bg-panel';

export function Home() {
  const { state } = useProgress();
  const stats = computeStats(state);
  const returning = stats.submissions > 0;
  const totalHints = PROBLEMS.reduce((n, p) => n + p.hints.length, 0);
  const totalTests = PROBLEMS.reduce((n, p) => n + p.tests.length, 0);

  return (
    <div className="min-h-full">
      {returning && <WelcomeBack state={state} stats={stats} />}

      {/* 1. Hero: the pitch on the left, the product working on the right */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:min-h-[calc(100svh-3.5rem)] lg:grid-cols-2 lg:gap-16 lg:py-16">
        <div className="animate-slide-up">
          <h1 className="text-4xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-5xl xl:text-[56px]">
            Practise coding interviews with real tests and a coach that nudges, not spoils
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
            {PROBLEMS.length} JavaScript problems, step-by-step algorithm visualizers and spaced-repetition reviews. Free, no sign-up,
            and everything runs in your browser.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#/problems/two-sum"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-accent px-5 font-medium text-accent-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-[filter,transform] hover:brightness-105 active:scale-[0.98]"
            >
              Solve your first problem <ArrowRight size={17} />
            </a>
            <a
              href="#/problems"
              className="inline-flex h-12 items-center rounded-lg border border-line bg-panel px-5 font-medium transition-colors hover:bg-inset"
            >
              Browse problems
            </a>
          </div>
        </div>
        <HeroDemo />
      </section>

      {/* 2. Honest stat strip, computed from the data */}
      <Reveal>
        <section className="border-y border-line bg-panel">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:grid-cols-6">
            {[
              [PROBLEMS.length, 'problems'],
              [TOPICS.length, 'interview patterns'],
              [totalTests, 'test cases'],
              [totalHints, 'progressive hints'],
              [VISUALIZERS.length, 'visualizers'],
              [0, 'accounts needed'],
            ].map(([n, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block font-mono text-3xl tabular-nums text-fg">{n}</span>
                  <span className="mt-1 block text-sm text-muted">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </Reveal>

      {/* 3. How it works */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <Reveal>
          <SectionTitle eyebrow="How it works" title="From blank editor to green tests">
            The same loop real interview prep needs, without the busywork.
          </SectionTitle>
        </Reveal>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ListChecks, title: 'Pick a problem', text: `Browse ${PROBLEMS.length} problems by topic or difficulty, or take the problem of the day.` },
            { icon: FlaskConical, title: 'Code and test', text: 'Write JavaScript in a real editor. Run samples instantly; submit against hidden tests.' },
            { icon: Lightbulb, title: `Stuck? Ask ${MASCOT_NAME}`, text: 'Hints go from a gentle nudge to the full idea, then a worked solution. You choose how much.' },
            { icon: Repeat, title: 'Review and remember', text: 'Get a coach review of your code, and solved problems return after 1, 3, 7, 14 days.' },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 50}>
              <li className={`${CARD} h-full p-5`}>
                <div className="flex items-center justify-between">
                  <s.icon size={18} strokeWidth={1.5} className="text-muted" />
                  <span className="font-mono text-xs tabular-nums text-faint">{i + 1}/4</span>
                </div>
                <h3 className="mt-6 font-medium">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">{s.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* 4. Features */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <Reveal>
          <SectionTitle eyebrow="Features" title="See the algorithm, track the effort, keep the pattern" />
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Reveal className="md:col-span-2">
            <a href="#/visualize/sorting" className={`${CARD} group block h-full p-6 transition-colors hover:border-faint/50`}>
              <Tag icon={ChartColumn}>Visualizers</Tag>
              <h3 className="mt-3 text-xl font-medium">Watch algorithms think</h3>
              <p className="mt-1 text-sm leading-6 text-muted">
                Step through every comparison and swap of 6 sorting algorithms, binary search, stacks, queues and binary search trees.
              </p>
              <SortFrame />
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-accent-ink">
                Open the visualizer <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          </Reveal>
          <Reveal delay={50}>
            <a href="#/dashboard" className={`${CARD} block h-full p-6 transition-colors hover:border-faint/50`}>
              <Tag icon={Flame}>Progress</Tag>
              <h3 className="mt-3 text-xl font-medium">See your effort add up</h3>
              <p className="mt-1 text-sm leading-6 text-muted">Streaks, weekly goals, badges and a heatmap. Your progress stays on your device.</p>
              <MiniHeatmap />
            </a>
          </Reveal>
          <Reveal delay={50}>
            <div className={`${CARD} h-full p-6`}>
              <Tag icon={ScanSearch}>Coach review</Tag>
              <h3 className="mt-3 text-xl font-medium">Feedback beyond pass or fail</h3>
              <ul className="mt-5 divide-y divide-line rounded-lg border border-line font-mono text-xs">
                <li className="flex gap-2.5 p-3">
                  <CircleCheck size={15} strokeWidth={1.75} className="shrink-0 text-emerald-500" /> Estimated O(n), in line with optimal
                </li>
                <li className="flex gap-2.5 p-3">
                  <TriangleAlert size={15} strokeWidth={1.75} className="shrink-0 text-yellow-500" /> includes() inside a loop hides an O(n)
                </li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={100} className="md:col-span-2">
            <div className={`${CARD} h-full p-6`}>
              <Tag icon={Repeat}>Spaced repetition</Tag>
              <h3 className="mt-3 text-xl font-medium">Remember patterns, not just answers</h3>
              <p className="mt-1 text-sm leading-6 text-muted">Solved problems come back for review at growing intervals, the way memory research says sticks.</p>
              <ol className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs">
                {['solve', '+1d', '+3d', '+7d', '+14d', '+30d'].map((s, i) => (
                  <li key={s} className="flex items-center gap-2">
                    <span className={`rounded-md px-2.5 py-1.5 ${i === 0 ? 'bg-fg text-canvas' : 'bg-inset text-muted'}`}>{s}</span>
                    {i < 5 && <ArrowRight size={12} className="text-faint" />}
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Meet the mascot */}
      <MeetMascot />

      {/* 6. About the maker */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <Reveal>
          <div className={`${CARD} grid gap-8 p-6 sm:p-10 md:grid-cols-[auto_1fr]`}>
            <div className="grid size-20 place-items-center rounded-2xl bg-inset font-mono text-2xl text-fg ring-1 ring-inset ring-line">{MAKER.initials}</div>
            <div>
              <p className="text-sm text-muted">About the maker</p>
              <h2 className="mt-1 text-2xl font-medium">{MAKER.name}</h2>
              <p className="text-sm text-muted">{MAKER.role}</p>
              <div className="mt-4 max-w-2xl space-y-3 leading-7 text-fg/90">
                {MAKER.bio.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <p className="mt-4 max-w-2xl text-sm text-muted">
                Built with React, Tailwind CSS and CodeMirror. Everything runs in your browser; your progress never leaves your device.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-sm">
                <a href={MAKER.repo} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 font-medium transition-colors hover:bg-inset">
                  <CodeXml size={15} strokeWidth={1.75} /> Source on GitHub <ExternalLink size={12} className="text-faint" />
                </a>
                <a href={`${MAKER.repo}/issues`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 font-medium transition-colors hover:bg-inset">
                  Report an issue or idea <ExternalLink size={12} className="text-faint" />
                </a>
              </div>
              <div className="mt-8 border-t border-line pt-6">
                <p className="text-sm text-muted">What's new</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {CHANGELOG.slice(0, 4).map((c) => (
                    <li key={c.text} className="flex gap-4">
                      <span className="w-16 shrink-0 font-mono text-xs leading-5 text-faint">{c.date}</span>
                      <span className="text-muted">{c.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 7. FAQ */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Reveal>
            <SectionTitle eyebrow="FAQ" title="Common questions" />
          </Reveal>
          <div className="space-y-2">
            {FAQ.map((f) => (
              <Reveal key={f.q}>
                <details className={`${CARD} group px-5 py-4 open:border-faint/40`}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown size={18} className="shrink-0 text-faint transition-transform duration-200 ease-out group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm leading-6 text-muted">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="px-4 pb-16 sm:px-6">
        <Reveal>
          <div className={`${CARD} mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-12 text-center sm:flex-row sm:px-12 sm:text-left`}>
            <MascotFigure mood="celebrate" size={80} />
            <div className="flex-1">
              <h2 className="text-3xl font-medium tracking-[-0.02em]">Ready for your first green test?</h2>
              <p className="mt-2 text-muted">Two Sum is the classic place to start. It takes about 10 minutes, and {MASCOT_NAME} will be right there.</p>
            </div>
            <a
              href="#/problems/two-sum"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-accent px-5 font-medium text-accent-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-[filter,transform] hover:brightness-105 active:scale-[0.98]"
            >
              Start with Two Sum <ArrowRight size={17} />
            </a>
          </div>
        </Reveal>
        <p className="mt-10 text-center text-sm text-faint">
          Free, open source, made by one person ·{' '}
          <a href={MAKER.repo} target="_blank" rel="noreferrer" className="transition-colors hover:text-fg">
            GitHub
          </a>
        </p>
      </section>
    </div>
  );
}

const FAQ = [
  { q: 'Is it free?', a: 'Yes, completely. There are no accounts, paywalls or ads.' },
  { q: 'Do I need an account?', a: "No. Your code, notes and progress are saved in your browser's local storage. Clearing site data (or Settings → Reset all progress) wipes it." },
  { q: 'Which language can I use?', a: 'JavaScript. Your code runs in a sandboxed Web Worker with a time limit, so an infinite loop shows "Time Limit Exceeded" instead of freezing the page.' },
  {
    q: 'How do hints work?',
    a: `Each problem has three hints, from a gentle pointer to almost the full idea, then a worked solution. ${MASCOT_NAME} suggests one if you seem stuck, but you decide when to open them, and using hints never costs you points.`,
  },
  {
    q: `Is ${MASCOT_NAME} or the coach review AI?`,
    a: "No, and we'd rather be honest about it. The review is rule-based static analysis (loop nesting, data structures, style), and the error explanations are hand-written. Correctness is decided by the real test runner.",
  },
  { q: 'Can I turn the mascot off?', a: `Yes. Settings (the gear icon) has Chatty, Quiet and Off modes. Quiet shows a small badge instead of speech bubbles. You can also mute ${MASCOT_NAME} on a single problem, or untick "Let ${MASCOT_NAME} wander around" to keep it in one spot.` },
];

function Tag({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <Icon size={15} strokeWidth={1.75} /> {children}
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
    <figure className="mt-6" aria-hidden="true">
      <div className="flex h-28 items-end gap-1.5 border-b border-line">
        {FRAME.map(([h, s], i) => (
          <div key={i} className="flex-1 rounded-t-[4px]" style={{ height: `${h}%`, background: STATE_COLORS[s][dark ? 'dark' : 'light'] }} />
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 font-mono text-xs text-faint">
        <span>Bubble sort · pass 4</span>
        <span>comparing 62 and 30</span>
      </figcaption>
    </figure>
  );
}

function MiniHeatmap() {
  return (
    <div className="mt-6 grid grid-cols-[repeat(12,minmax(0,1fr))] gap-1" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => {
        const v = [0, 1, 0, 2, 3, 0, 1, 4, 2, 0, 1, 3][(i * 5 + (i >> 2)) % 12];
        return <span key={i} className={`aspect-square rounded-[3px] ${['bg-inset', 'bg-accent/25', 'bg-accent/45', 'bg-accent/70', 'bg-accent'][v]}`} />;
      })}
    </div>
  );
}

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
    <section className="overflow-x-clip border-y border-line bg-panel py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative">
          <Greeter />
          <Reveal>
            <SectionTitle eyebrow="Your coach" title={`Meet ${MASCOT_NAME}`}>
              Our logo, come to life. {MASCOT_NAME} keeps you company in every exercise like a calm pair-programmer: it
              heads back to its spot while you code, and it's there when you're stuck.
            </SectionTitle>
          </Reveal>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2">
              {moods.map(([m, label]) => (
                <div key={m} className="flex flex-col items-center rounded-2xl border border-line bg-canvas p-5 text-center">
                  <MascotFigure mood={m} size={72} />
                  <span className="mt-3 text-sm text-muted">{label}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={50}>
            <div className="space-y-3 rounded-2xl border border-line bg-canvas p-5">
              <ChatRow who="you" text="Run → Wrong Answer (2/3 passing)" />
              <ChatRow who="you" text="Run → Wrong Answer (2/3 passing)" />
              <ChatRow who="mascot" mood="wave" text="Two runs without a pass. Want a nudge? Hint 1 is a gentle one." actions={['Show hint', 'Not now']} />
              <ChatRow who="you" text="Run → Runtime Error" />
              <ChatRow who="mascot" mood="concerned" text="You read .next from null. Often that's the edge of a list. Check line 6." />
              <ChatRow who="you" text="Submit → Accepted" />
              <ChatRow who="mascot" mood="celebrate" text="Accepted with 1 hint. Using hints well is a skill too." />
            </div>
            <ul className="mt-6 space-y-2.5 text-sm text-muted">
              {[
                "Never interrupts while you're typing, or in your first two minutes.",
                'Offers hints in levels, and never the answer unless you ask.',
                'Explains errors in plain English, with a line to check.',
                'Wanders around while you think. Pick it up, toss it, or tell it to stay put.',
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <Check size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-faint" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="text-sm text-muted">{MASCOT_NAME} mode</span>
              <div className="flex rounded-lg bg-inset p-0.5" role="group" aria-label={`${MASCOT_NAME} mode`}>
                {[
                  ['chatty', 'Chatty'],
                  ['quiet', 'Quiet'],
                  ['off', 'Off'],
                ].map(([v, l]) => (
                  <button
                    key={v}
                    onClick={() => updateSettings({ mascotMode: v })}
                    aria-pressed={mode === v}
                    className={`h-8 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                      mode === v ? 'bg-panel text-fg shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-line' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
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
      className={`relative z-10 mx-auto mb-6 flex w-fit items-center gap-3 lg:absolute lg:top-0 lg:right-8 lg:mb-0 ${shown ? '' : 'invisible'}`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={`Say hi to ${MASCOT_NAME}`}
        className="shrink-0 rounded-2xl outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-accent"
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
        <span className="rounded-lg bg-inset px-3 py-1.5 font-mono text-xs text-muted">{text}</span>
      </div>
    );
  }
  return (
    <div className="flex items-end gap-2">
      <MascotFigure mood={mood} size={36} className="shrink-0" />
      <div className="rounded-2xl rounded-bl-sm border border-line bg-panel px-3 py-2 text-sm">
        {text}
        {actions && (
          <div className="mt-2 flex gap-1.5">
            <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-fg">{actions[0]}</span>
            <span className="rounded-md px-2 py-0.5 text-xs text-muted">{actions[1]}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function WelcomeBack({ state, stats }) {
  const next = upNext(state, stats);
  const n = stats.dueReviews.length;
  return (
    <div className="border-b border-line bg-panel">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-sm sm:px-6">
        <MascotFigure mood="wave" size={32} />
        <span className="flex items-center gap-1.5 text-muted">
          <Flame size={14} strokeWidth={1.75} className="text-accent-ink" />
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
        <span className="ml-auto flex flex-wrap gap-2">
          <a
            href={problemHref(next.problem)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-sm font-medium text-accent-fg transition-[filter] hover:brightness-105"
          >
            {next.cta}: {next.problem.title} <ArrowRight size={14} />
          </a>
          <a href="#/dashboard" className="inline-flex h-8 items-center rounded-lg border border-line px-3 text-sm font-medium transition-colors hover:bg-inset">
            Dashboard
          </a>
        </span>
      </div>
    </div>
  );
}
