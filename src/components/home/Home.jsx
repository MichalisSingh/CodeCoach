import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChartColumn,
  ChevronDown,
  CircleCheck,
  CodeXml,
  ExternalLink,
  FlaskConical,
  Flame,
  Lightbulb,
  ListChecks,
  Repeat,
  Sparkles,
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
      className={`transition-all duration-700 ease-out motion-reduce:transition-none ${shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const SectionTitle = ({ eyebrow, title, children }) => (
  <div className="mx-auto max-w-2xl text-center">
    <p className="text-sm font-semibold uppercase tracking-wider text-violet-500">{eyebrow}</p>
    <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
    {children && <p className="mt-3 text-muted">{children}</p>}
  </div>
);

export function Home() {
  const { state } = useProgress();
  const stats = computeStats(state);
  const returning = stats.submissions > 0;
  const totalHints = PROBLEMS.reduce((n, p) => n + p.hints.length, 0);
  const totalTests = PROBLEMS.reduce((n, p) => n + p.tests.length, 0);

  return (
    <div className="cc-glow min-h-full">
      {returning && <WelcomeBack state={state} stats={stats} />}

      {/* 1. Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pt-16">
        <p className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 animate-fade-in dark:text-violet-300">
          <Sparkles size={13} /> Free · No sign-up · Runs in your browser
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight animate-slide-up sm:text-6xl">
          Practise coding interviews with a coach that{' '}
          <span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">has your back</span>.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted animate-slide-up">
          {PROBLEMS.length} JavaScript problems with instant tests, hints that nudge instead of spoil, step-by-step
          algorithm visualizers and spaced-repetition reviews.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 animate-slide-up">
          <a
            href="#/problems/two-sum"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110"
          >
            Solve your first problem <ArrowRight size={17} />
          </a>
          <a href="#/problems" className="inline-flex h-12 items-center gap-2 rounded-xl border border-line bg-panel px-6 font-semibold transition hover:bg-inset">
            Browse problems
          </a>
        </div>
        <div className="mt-14 text-left">
          <HeroDemo />
        </div>
      </section>

      {/* 2. Honest stat strip, computed from the data */}
      <Reveal>
        <section className="border-y border-line bg-panel/60">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 text-center sm:grid-cols-3 sm:px-6 lg:grid-cols-6">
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
                  <span className="block text-3xl font-extrabold tabular-nums text-fg">{n}</span>
                  <span className="text-sm text-muted">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </Reveal>

      {/* 3. How it works */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <SectionTitle eyebrow="How it works" title="From blank editor to green tests">
            The same loop real interview prep needs, without the busywork.
          </SectionTitle>
        </Reveal>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ListChecks, title: 'Pick a problem', text: `Browse ${PROBLEMS.length} problems by topic or difficulty, or take the problem of the day.` },
            { icon: FlaskConical, title: 'Code & test', text: 'Write JavaScript in a real editor. Run samples instantly; submit against hidden tests.' },
            { icon: Lightbulb, title: `Stuck? Ask ${MASCOT_NAME}`, text: 'Hints go from a gentle nudge to the full idea, then a worked solution. You choose how much.' },
            { icon: Repeat, title: 'Review & remember', text: 'Get a coach review of your code, and solved problems return after 1, 3, 7, 14 days.' },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 90}>
              <li className="h-full rounded-2xl border border-line bg-panel p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-violet-500/10 text-violet-500">
                    <s.icon size={18} />
                  </span>
                  <span className="text-xs font-bold tabular-nums text-faint">0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{s.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* 4. Bento features */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Reveal>
          <SectionTitle eyebrow="Features" title="Everything you need, nothing you don't" />
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Reveal className="md:col-span-2">
            <a href="#/visualize/sorting" className="group block h-full rounded-2xl border border-line bg-panel p-6 transition hover:border-violet-500/50">
              <Tag icon={ChartColumn}>Visualizers</Tag>
              <h3 className="mt-3 text-xl font-bold">Watch algorithms think</h3>
              <p className="mt-1 text-sm text-muted">Step through every comparison and swap of 6 sorting algorithms, binary search, stacks, queues and binary search trees.</p>
              <MiniBars />
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-violet-500">
                Open the visualizer <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </span>
            </a>
          </Reveal>
          <Reveal delay={80}>
            <a href="#/dashboard" className="group block h-full rounded-2xl border border-line bg-panel p-6 transition hover:border-violet-500/50">
              <Tag icon={Flame}>Progress</Tag>
              <h3 className="mt-3 text-xl font-bold">See your effort add up</h3>
              <p className="mt-1 text-sm text-muted">Streaks, weekly goals, badges and a heatmap. Your progress stays on your device.</p>
              <MiniHeatmap />
            </a>
          </Reveal>
          <Reveal delay={40}>
            <div className="h-full rounded-2xl border border-line bg-panel p-6">
              <Tag icon={Sparkles}>Coach review</Tag>
              <h3 className="mt-3 text-xl font-bold">Feedback beyond pass/fail</h3>
              <ul className="mt-4 space-y-2 text-sm">
                <li className="flex gap-2 rounded-lg bg-emerald-500/10 p-2.5">
                  <CircleCheck size={16} className="mt-0.5 shrink-0 text-emerald-500" /> Estimated O(n), in line with optimal
                </li>
                <li className="flex gap-2 rounded-lg bg-amber-500/10 p-2.5">
                  <TriangleAlert size={16} className="mt-0.5 shrink-0 text-amber-500" /> includes() inside a loop hides an O(n)
                </li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={120} className="md:col-span-2">
            <div className="h-full rounded-2xl border border-line bg-panel p-6">
              <Tag icon={Repeat}>Spaced repetition</Tag>
              <h3 className="mt-3 text-xl font-bold">Remember patterns, not just answers</h3>
              <p className="mt-1 text-sm text-muted">Solved problems come back for review at growing intervals, the way memory research says sticks.</p>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
                {['Solve', '+1 day', '+3 days', '+7 days', '+14 days', '+30 days'].map((s, i) => (
                  <span key={s} className="flex items-center gap-2">
                    <span className={`rounded-lg px-2.5 py-1 font-medium ${i === 0 ? 'bg-violet-600 text-white' : 'bg-inset text-muted'}`}>{s}</span>
                    {i < 5 && <ArrowRight size={13} className="text-faint" />}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Meet the mascot */}
      <MeetMascot />

      {/* 6. About the maker */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <div className="grid gap-8 rounded-3xl border border-line bg-panel p-6 sm:p-10 md:grid-cols-[auto_1fr]">
            <div className="grid size-24 place-items-center rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-3xl font-extrabold text-white shadow-lg shadow-violet-500/30">
              {MAKER.initials}
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-violet-500">About the maker</p>
              <h2 className="mt-1 text-2xl font-extrabold">{MAKER.name}</h2>
              <p className="text-sm text-muted">{MAKER.role}</p>
              <div className="mt-4 space-y-3 text-fg/90">
                {MAKER.bio.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <p className="mt-4 text-sm text-muted">
                Built with React, Tailwind CSS and CodeMirror. Everything runs in your browser; your progress never leaves your device.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                <a href={MAKER.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-medium hover:bg-inset">
                  <CodeXml size={15} /> Source on GitHub <ExternalLink size={12} className="text-faint" />
                </a>
                <a href={`${MAKER.repo}/issues`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-medium hover:bg-inset">
                  Report an issue or idea <ExternalLink size={12} className="text-faint" />
                </a>
              </div>
              <div className="mt-6 border-t border-line pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-faint">What's new</p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {CHANGELOG.slice(0, 4).map((c) => (
                    <li key={c.text} className="flex gap-3">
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
      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <Reveal>
          <SectionTitle eyebrow="FAQ" title="Questions, answered" />
        </Reveal>
        <div className="mt-10 space-y-2">
          {FAQ.map((f) => (
            <Reveal key={f.q}>
              <details className="group rounded-xl border border-line bg-panel px-5 py-4 open:border-violet-500/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown size={18} className="shrink-0 text-faint transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-600 px-6 py-12 text-center text-white shadow-2xl shadow-violet-600/25 sm:flex-row sm:px-12 sm:text-left">
            <div className="absolute -left-16 -top-16 size-56 rounded-full bg-white/10 blur-3xl" />
            <span className="relative rounded-3xl bg-white/15 p-3">
              <MascotFigure mood="celebrate" size={88} />
            </span>
            <div className="relative flex-1">
              <h2 className="text-3xl font-extrabold">Ready for your first green test?</h2>
              <p className="mt-2 text-white/85">Two Sum is the classic place to start. It takes about 10 minutes, and {MASCOT_NAME} will be right there.</p>
            </div>
            <a href="#/problems/two-sum" className="relative inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-violet-700 shadow-lg transition hover:bg-violet-50">
              Start with Two Sum <ArrowRight size={17} />
            </a>
          </div>
        </Reveal>
        <p className="mt-10 text-center text-sm text-faint">
          Free, open source, made by one person · <a href={MAKER.repo} target="_blank" rel="noreferrer" className="hover:text-fg">GitHub</a>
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
    <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-2.5 py-1 text-xs font-semibold text-violet-600 dark:text-violet-300">
      <Icon size={13} /> {children}
    </span>
  );
}

// Decorative looping bar shuffle.
function MiniBars() {
  const bars = [40, 75, 25, 90, 55, 65, 30, 85, 50, 70];
  return (
    <div className="mt-5 flex h-28 items-end gap-1.5" aria-hidden="true">
      {bars.map((h, i) => (
        <div
          key={i}
          className="flex-1 origin-bottom rounded-t-[4px] bg-violet-500/60 motion-safe:animate-[cc-bar_3.2s_ease-in-out_infinite]"
          style={{ height: `${h}%`, animationDelay: `${i * 0.16}s`, background: i === 3 ? '#d97706' : i === 4 ? '#0284c7' : undefined }}
        />
      ))}
    </div>
  );
}

function MiniHeatmap() {
  return (
    <div className="mt-5 grid grid-cols-[repeat(12,minmax(0,1fr))] gap-1" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => {
        const v = [0, 1, 0, 2, 3, 0, 1, 4, 2, 0, 1, 3][(i * 5 + (i >> 2)) % 12];
        return <span key={i} className={`aspect-square rounded-[3px] ${['bg-inset', 'bg-violet-500/30', 'bg-violet-500/50', 'bg-violet-500/70', 'bg-violet-500'][v]}`} />;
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
    ['celebrate', 'All tests pass!'],
  ];
  return (
    <section className="overflow-x-clip border-y border-line bg-panel/60 py-20">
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
                <div key={m} className="flex flex-col items-center rounded-2xl border border-line bg-panel p-4 text-center">
                  <span className="text-violet-500">
                    <MascotFigure mood={m} size={72} />
                  </span>
                  <span className="mt-2 text-xs font-medium text-muted">{label}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="space-y-3 rounded-2xl border border-line bg-canvas/60 p-5">
              <ChatRow who="you" text="Run → Wrong Answer (2/3 passing)" />
              <ChatRow who="you" text="Run → Wrong Answer (2/3 passing)" />
              <ChatRow who="mascot" mood="wave" text="Two runs without a pass. Want a nudge? Hint 1 is a gentle one." actions={['Show hint', 'Not now']} />
              <ChatRow who="you" text="Run → Runtime Error" />
              <ChatRow who="mascot" mood="concerned" text="You read .next from null. Often that's the edge of a list. Check line 6." />
              <ChatRow who="you" text="Submit → Accepted ✓" />
              <ChatRow who="mascot" mood="celebrate" text="Accepted with 1 hint. Using hints well is a skill too." />
            </div>
            <ul className="mt-5 space-y-2 text-sm text-muted">
              <li className="flex gap-2"><CircleCheck size={16} className="mt-0.5 shrink-0 text-emerald-500" /> Never interrupts while you're typing, or in your first two minutes.</li>
              <li className="flex gap-2"><CircleCheck size={16} className="mt-0.5 shrink-0 text-emerald-500" /> Offers hints in levels, and never the answer unless you ask.</li>
              <li className="flex gap-2"><CircleCheck size={16} className="mt-0.5 shrink-0 text-emerald-500" /> Explains errors in plain English, with a line to check.</li>
              <li className="flex gap-2"><CircleCheck size={16} className="mt-0.5 shrink-0 text-emerald-500" /> Wanders around while you think. Pick it up, toss it, or tell it to stay put.</li>
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium">{MASCOT_NAME} mode:</span>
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
                    className={`rounded-md px-3 py-1 text-sm font-medium transition-colors ${mode === v ? 'bg-panel text-fg shadow-sm' : 'text-muted hover:text-fg'}`}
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
  `Hi, I'm ${MASCOT_NAME}! I'll be around if you get stuck.`,
  'Psst: in the exercises you can pick me up and throw me.',
  "I don't bite. I only byte.",
  'Ready when you are. Pick a problem!',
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
      className={`relative z-10 mx-auto mb-6 flex w-fit items-center gap-3 lg:absolute lg:top-2 lg:left-[calc(50%+22rem)] lg:mb-0 ${shown ? '' : 'invisible'}`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={`Say hi to ${MASCOT_NAME}`}
        className="shrink-0 rounded-2xl text-violet-500 outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        <span key={bounce} className={`block ${bounce && !reduced ? 'animate-[cc-hop_0.5s_ease-out]' : ''}`}>
          <MascotFigure mood={mood} size={wide ? 84 : 64} walking={phase === 'walk' && entrance === 'side'} />
        </span>
      </button>
      {/* Text stays rendered so the bubble fades out with its message and keeps its size. */}
      <p
        aria-hidden="true"
        className={`w-52 rounded-2xl border border-violet-500/30 bg-panel px-3.5 py-2 text-sm shadow-lg shadow-violet-500/10 transition-all duration-300 lg:absolute lg:right-0 lg:bottom-full lg:mb-2 lg:w-56 ${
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
        <span className="rounded-xl bg-inset px-3 py-1.5 font-mono text-xs text-muted">{text}</span>
      </div>
    );
  }
  return (
    <div className="flex items-end gap-2">
      <span className="shrink-0 text-violet-500">
        <MascotFigure mood={mood} size={36} />
      </span>
      <div className="rounded-2xl rounded-bl-sm border border-violet-500/25 bg-violet-500/[0.07] px-3 py-2 text-sm">
        {text}
        {actions && (
          <div className="mt-1.5 flex gap-1.5">
            <span className="rounded-md bg-violet-600 px-2 py-0.5 text-xs font-semibold text-white">{actions[0]}</span>
            <span className="rounded-md px-2 py-0.5 text-xs text-muted">{actions[1]}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function WelcomeBack({ state, stats }) {
  const next = upNext(state, stats);
  return (
    <div className="border-b border-line bg-panel/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-sm sm:px-6">
        <span className="text-violet-500">
          <MascotFigure mood="wave" size={32} />
        </span>
        <span className="font-semibold">Welcome back!</span>
        <span className="flex items-center gap-1 text-muted">
          <Flame size={14} className="text-orange-500" /> {stats.streaks.current}-day streak
        </span>
        <span className="text-muted">
          {stats.solved}/{stats.total} solved
        </span>
        {stats.dueReviews.length > 0 && <span className="text-muted">{stats.dueReviews.length} review(s) due</span>}
        <span className="ml-auto flex flex-wrap gap-2">
          <a href={problemHref(next.problem)} className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500">
            {next.cta}: {next.problem.title} <ArrowRight size={13} />
          </a>
          <a href="#/dashboard" className="inline-flex items-center rounded-lg border border-line px-3 py-1.5 text-xs font-semibold hover:bg-inset">
            Dashboard
          </a>
        </span>
      </div>
    </div>
  );
}
