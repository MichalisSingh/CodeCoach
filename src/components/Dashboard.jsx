import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CircleCheck,
  CircleX,
  Flame,
  Gauge,
  History,
  Layers,
  Lightbulb,
  Repeat,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { useProgress } from '../context/progress';
import { PROBLEMS } from '../data/problems';
import { computeStats, getStatus } from '../lib/stats';
import { computeBadges } from '../lib/badges';
import { practiceCount, sortTopicsForProgress, upNext, weekStart } from '../lib/nextStep';
import { addDays, dateKey, daysBetween, timeAgo } from '../lib/dates';
import { MASCOT_NAME, pickLine } from '../data/mascotLines';
import { VISUALIZERS } from '../visualizer/catalog';
import { problemHref } from '../hooks/useHashRoute';
import { useCountUp } from '../hooks/useCountUp';
import { Card, CardHeader, EmptyState, ProgressBar } from './ui';
import { Heatmap } from './Heatmap';
import { WeekChart } from './WeekChart';
import { DifficultyRing } from './DifficultyRing';
import { MascotFigure } from './mascot/MascotFigure';

const GOALS = [
  { value: 3, label: 'Casual', note: '3 a week' },
  { value: 5, label: 'Regular', note: '5 a week' },
  { value: 7, label: 'Intense', note: '1 a day' },
];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function activeDaysThisMonth(activity) {
  const prefix = dateKey().slice(0, 7);
  return Object.keys(activity).filter((k) => k.startsWith(prefix) && activity[k] > 0).length;
}

function noHintRate(state, stats) {
  if (!stats.solved) return '—';
  const clean = PROBLEMS.filter((p) => state.problems[p.id]?.status === 'solved' && (state.problems[p.id].solvedWithHints ?? 0) === 0).length;
  return Math.round((clean / stats.solved) * 100);
}

export function Dashboard() {
  const { state, setLastSeenStats, markBadgesSeen, updateSettings } = useProgress();
  const stats = computeStats(state);
  const events = state.events ?? [];
  const isNew = stats.submissions === 0 && stats.solved === 0;

  // Snapshot of the previous visit, captured once, so tiles can show "+N since last visit".
  const [prevSeen] = useState(() => state.lastSeenStats);
  const badges = computeBadges(state, stats);
  const [newBadges] = useState(() => badges.filter((b) => b.earned && !(state.badgesSeen ?? []).includes(b.id)));
  const [badgeToast, setBadgeToast] = useState(() => newBadges[0] ?? null);

  const snapshotKey = JSON.stringify({ solved: stats.solved, streak: stats.streaks.current, submissions: stats.submissions });
  useEffect(() => {
    setLastSeenStats(JSON.parse(snapshotKey));
  }, [snapshotKey, setLastSeenStats]);
  useEffect(() => {
    if (newBadges.length) markBadgesSeen(newBadges.map((b) => b.id));
  }, [newBadges, markBadgesSeen]);
  useEffect(() => {
    if (!badgeToast) return;
    const t = setTimeout(() => setBadgeToast(null), 7000);
    return () => clearTimeout(t);
  }, [badgeToast]);

  const today = dateKey();
  const thisWeek = practiceCount(events, weekStart(), addDays(today, 1));
  const lastWeekSoFar = practiceCount(events, addDays(weekStart(), -7), addDays(today, -6));
  const goal = state.settings.weeklyGoal ?? 3;
  const lastActive = Object.keys(state.activity).filter((k) => state.activity[k] > 0).sort().at(-1);
  const gapDays = lastActive ? daysBetween(lastActive, today) : 0;
  const hintRate = noHintRate(state, stats);

  // The mascot reacts to how things are going: warm after a gap, never sad.
  let mood = 'idle';
  let line = pickLine('dashDefault');
  if (isNew) [mood, line] = ['wave', pickLine('dashNew')];
  else if (thisWeek >= goal) [mood, line] = ['celebrate', pickLine('dashGoalMet')];
  else if (state.activity[today]) [mood, line] = ['happy', pickLine('dashSolvedToday', {}, stats.solved)];
  else if (stats.dueReviews.length) [mood, line] = ['wave', pickLine('dashReviewsDue', { n: stats.dueReviews.length, s: stats.dueReviews.length === 1 ? '' : 's' })];
  else if (gapDays >= 3) [mood, line] = ['wave', pickLine('dashGap')];

  let headline = 'Welcome to your dashboard';
  if (!isNew) {
    const done = `${thisWeek} problem${thisWeek === 1 ? '' : 's'} solved or reviewed this week`;
    if (thisWeek > lastWeekSoFar) headline = `${done}, ${thisWeek - lastWeekSoFar} more than this time last week.`;
    else if (thisWeek > 0) headline = `${done}. ${goal > thisWeek ? `${goal - thisWeek} more to hit your goal.` : 'Goal reached!'}`;
    else headline = 'A fresh week. One problem gets you started.';
  }

  return (
    <div className="cc-glow min-h-full">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Greeting with the mascot */}
        <section className="flex flex-col gap-4 animate-slide-up sm:flex-row sm:items-center sm:gap-5">
          <div className="shrink-0 text-violet-500">
            <MascotFigure mood={mood} size={84} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-violet-500">{greeting()} 👋</p>
            <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight sm:text-3xl">{headline}</h1>
            <div className="mt-2 inline-block rounded-2xl rounded-tl-sm border border-violet-500/25 bg-violet-500/[0.07] px-3.5 py-2 text-sm">
              <strong className="text-violet-600 dark:text-violet-300">{MASCOT_NAME}:</strong> {line}
            </div>
          </div>
        </section>

        {isNew ? (
          <NewUserView state={state} stats={stats} updateSettings={updateSettings} />
        ) : (
          <>
            <section className="mt-8 grid gap-4 lg:grid-cols-3">
              <UpNextCard next={upNext(state, stats)} />
              <GoalCard thisWeek={thisWeek} goal={goal} onGoal={(g) => updateSettings({ weeklyGoal: g, goalChosen: true })} />
            </section>

            <section className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <StatTile href="#/problems" icon={Target} tone="violet" label="Solved" value={stats.solved} prev={prevSeen?.solved} suffix={`/ ${stats.total}`}>
                <ProgressBar value={stats.solved} max={stats.total} className="mt-3" />
              </StatTile>
              <StatTile icon={Flame} tone="orange" label="Streak" value={stats.streaks.current} prev={prevSeen?.streak} suffix={stats.streaks.current === 1 ? 'day' : 'days'}>
                <p className="mt-2 text-xs text-muted">
                  Best {stats.streaks.longest} · {activeDaysThisMonth(state.activity)} active day{activeDaysThisMonth(state.activity) === 1 ? '' : 's'} this month
                </p>
              </StatTile>
              <StatTile icon={Repeat} tone="sky" label="Reviews due" value={stats.dueReviews.length}>
                <p className="mt-2 text-xs text-muted">{stats.dueReviews.length ? 'See Up next' : 'All caught up'}</p>
              </StatTile>
              <StatTile icon={Gauge} tone="emerald" label="Solved without hints" value={hintRate} suffix={hintRate === '—' ? '' : '%'}>
                <p className="mt-2 text-xs text-muted">
                  {stats.accepted} accepted of {stats.submissions} submits
                </p>
              </StatTile>
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Card className="animate-slide-up">
                  <CardHeader icon={BarChart3} title="Submissions, last 7 days" subtitle="Hover a bar for the exact count. Today is highlighted." />
                  <div className="px-5 pb-5 pt-8">
                    <WeekChart activity={state.activity} />
                  </div>
                </Card>
                <Card className="animate-slide-up">
                  <CardHeader icon={CalendarCheck} title="Activity" subtitle="Your year of practice" />
                  <div className="px-5 pb-5 pt-4">
                    <Heatmap activity={state.activity} />
                  </div>
                </Card>
                <TopicCard stats={stats} />
              </div>

              <div className="space-y-6">
                <BadgeShelf badges={badges} />
                <Card className="animate-slide-up">
                  <CardHeader icon={Trophy} title="Difficulty breakdown" />
                  <div className="p-5">
                    <DifficultyRing byDifficulty={stats.byDifficulty} solved={stats.solved} total={stats.total} />
                  </div>
                </Card>
                <RecentActivity state={state} />
              </div>
            </div>
          </>
        )}
      </div>

      {badgeToast && (
        <div className="fixed bottom-5 left-1/2 z-50 w-[min(92vw,24rem)] -translate-x-1/2 animate-slide-up" role="status">
          <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-panel p-3 shadow-2xl">
            <span className="text-violet-500">
              <MascotFigure mood="celebrate" size={44} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-500">Badge unlocked</p>
              <p className="font-semibold">
                {badgeToast.icon} {badgeToast.name}
              </p>
              <p className="text-xs text-muted">{badgeToast.desc}</p>
            </div>
            <button onClick={() => setBadgeToast(null)} className="text-faint hover:text-fg" aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------- New user ----------------
function NewUserView({ state, stats, updateSettings }) {
  const steps = [
    { done: true, label: `Meet ${MASCOT_NAME}, your coach`, hint: "That's me! I sit next to every problem." },
    { done: PROBLEMS.some((p) => getStatus(state, p.id) === 'solved'), label: 'Solve your first Easy problem', href: '#/problems/two-sum', cta: 'Start Two Sum' },
    { done: (state.events ?? []).some((e) => e.type === 'hint'), label: `Ask ${MASCOT_NAME} for a hint`, hint: 'Open any problem and click me when you want a nudge.' },
    { done: (state.visualizersOpened ?? []).length > 0, label: 'Watch an algorithm visualizer', href: '#/visualize/sorting', cta: 'Open visualizer' },
    { done: Boolean(state.settings.goalChosen), label: 'Choose a weekly goal', goal: true },
  ];
  const done = steps.filter((s) => s.done).length;

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-3">
      <Card className="p-5 animate-slide-up sm:p-6 lg:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Getting started</h2>
          <span className="text-sm text-muted">
            {done} of {steps.length} done
          </span>
        </div>
        <ProgressBar value={done} max={steps.length} className="mt-3" />
        <ol className="mt-5 space-y-2">
          {steps.map((s, i) => (
            <li
              key={i}
              className={`flex flex-wrap items-center gap-3 rounded-xl border p-3.5 transition-colors ${s.done ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-line'}`}
            >
              {s.done ? (
                <CircleCheck size={20} className="shrink-0 text-emerald-500" />
              ) : (
                <span className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-faint/60 text-[10px] font-bold text-faint">{i + 1}</span>
              )}
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${s.done ? 'text-muted line-through decoration-emerald-500/50' : ''}`}>{s.label}</p>
                {s.hint && !s.done && <p className="text-xs text-muted">{s.hint}</p>}
              </div>
              {!s.done && s.href && (
                <a href={s.href} className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500">
                  {s.cta} <ArrowRight size={13} />
                </a>
              )}
              {s.goal && (
                <div className="flex gap-1" role="group" aria-label="Weekly goal">
                  {GOALS.map((g) => (
                    <button
                      key={g.value}
                      onClick={() => updateSettings({ weeklyGoal: g.value, goalChosen: true })}
                      title={g.note}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        state.settings.goalChosen && state.settings.weeklyGoal === g.value ? 'bg-violet-600 text-white' : 'bg-inset text-muted hover:text-fg'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </Card>

      <div className="space-y-6">
        <Card className="p-5 animate-slide-up">
          <p className="text-sm font-semibold">Your practice will light up here</p>
          <p className="mt-1 text-xs text-muted">Every submission adds a square. It's a record of effort, not a scoreboard.</p>
          <div className="mt-4 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1 opacity-60" aria-hidden="true">
            {Array.from({ length: 98 }, (_, i) => {
              const v = [0, 0, 1, 0, 2, 0, 0, 3, 1, 0, 0, 2, 4, 1][(i * 7 + (i >> 3)) % 14];
              return <span key={i} className={`aspect-square rounded-[3px] ${['bg-inset', 'bg-violet-500/25', 'bg-violet-500/45', 'bg-violet-500/65', 'bg-violet-500/90'][v]}`} />;
            })}
          </div>
        </Card>
        <Card className="p-5 animate-slide-up">
          <p className="text-sm font-semibold">How it works</p>
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            <li className="flex gap-2">
              <Target size={16} className="mt-0.5 shrink-0 text-violet-500" /> Write JavaScript and run it against real test cases.
            </li>
            <li className="flex gap-2">
              <Lightbulb size={16} className="mt-0.5 shrink-0 text-amber-500" /> Stuck? Hints go from a gentle nudge to the full idea.
            </li>
            <li className="flex gap-2">
              <Repeat size={16} className="mt-0.5 shrink-0 text-sky-500" /> Solved problems come back for review so they stick.
            </li>
          </ul>
          <a href="#/" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-violet-500 hover:underline">
            Take the tour <ArrowRight size={14} />
          </a>
        </Card>
      </div>
      <div className="lg:col-span-3">
        <TopicCard stats={stats} />
      </div>
    </div>
  );
}

// ---------------- Returning user widgets ----------------
function UpNextCard({ next }) {
  const viz = next.viz && VISUALIZERS.find((v) => v.id === next.viz);
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-violet-600 to-fuchsia-600 p-5 text-white shadow-xl shadow-violet-600/20 animate-slide-up sm:p-6 lg:col-span-2">
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10 blur-2xl" />
      <div className="relative">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/80">
          <Sparkles size={14} /> Up next
        </p>
        <h2 className="mt-2 text-2xl font-bold">{next.title}</h2>
        <p className="mt-1 max-w-xl text-white/85">{next.body}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
          <a
            href={problemHref(next.problem)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-violet-700 shadow transition hover:bg-violet-50"
          >
            {next.cta}: {next.problem.title} <ArrowRight size={15} />
          </a>
          {viz && (
            <a href={`#/visualize/${viz.id}`} className="text-sm font-medium text-white/90 underline-offset-2 hover:underline">
              or warm up with the {viz.name} visualizer
            </a>
          )}
          <a href="#/problems" className="text-sm text-white/75 hover:text-white sm:ml-auto">
            Pick something else
          </a>
        </div>
      </div>
    </div>
  );
}

function GoalCard({ thisWeek, goal, onGoal }) {
  const shown = useCountUp(Math.min(thisWeek, goal));
  const r = 34;
  const C = 2 * Math.PI * r;
  const pct = goal ? Math.min(1, shown / goal) : 0;
  const met = thisWeek >= goal;
  return (
    <Card className="flex items-center gap-5 p-5 animate-slide-up">
      <div className="relative size-24 shrink-0">
        <svg viewBox="0 0 80 80" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="40" cy="40" r={r} fill="none" strokeWidth="8" className="stroke-inset" />
          <circle cx="40" cy="40" r={r} fill="none" strokeWidth="8" strokeLinecap="round" className={met ? 'stroke-emerald-500' : 'stroke-violet-500'} strokeDasharray={`${pct * C} ${C}`} />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="text-xl font-bold tabular-nums" aria-label={`${thisWeek} of ${goal} this week`}>
            {thisWeek}
            <span className="text-sm font-medium text-faint">/{goal}</span>
          </span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold">Weekly goal</p>
        <p className="mt-0.5 text-xs text-muted">{met ? 'Reached! Anything more is a bonus.' : 'Problems solved or reviewed this week. Resets Monday.'}</p>
        <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Weekly goal">
          {GOALS.map((g) => (
            <button
              key={g.value}
              onClick={() => onGoal(g.value)}
              title={g.note}
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${goal === g.value ? 'bg-violet-600 text-white' : 'bg-inset text-muted hover:text-fg'}`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}

const TONES = {
  violet: 'bg-violet-500/10 text-violet-500',
  orange: 'bg-orange-500/10 text-orange-500',
  emerald: 'bg-emerald-500/10 text-emerald-500',
  sky: 'bg-sky-500/10 text-sky-500',
};

function StatTile({ icon: Icon, tone, label, value, prev, suffix, href, children }) {
  const shown = useCountUp(value);
  const diff = typeof value === 'number' && typeof prev === 'number' ? value - prev : 0;
  const Wrapper = href ? 'a' : 'div';
  return (
    <Wrapper
      href={href}
      className={`block rounded-2xl border border-line bg-panel p-4 animate-slide-up sm:p-5 ${href ? 'transition hover:-translate-y-0.5 hover:border-violet-500/40' : ''}`}
    >
      <div className="flex items-center gap-2.5">
        <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${TONES[tone]}`}>
          <Icon size={16} />
        </span>
        <span className="text-xs font-medium text-muted sm:text-sm">{label}</span>
        {diff > 0 && (
          <span className="ml-auto rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400" title="Since your last visit">
            +{diff}
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums sm:text-3xl" aria-label={`${label}: ${value}`}>
        {shown}
        {suffix && <span className="ml-1 text-sm font-medium text-faint">{suffix}</span>}
      </p>
      {children}
    </Wrapper>
  );
}

function TopicCard({ stats }) {
  const topics = sortTopicsForProgress(stats.byTopic);
  return (
    <Card className="animate-slide-up">
      <CardHeader icon={Layers} title="Topics" subtitle="Closest to complete first. Click one to practise it." />
      <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
        {topics.map(({ t, solved, total, left }) => {
          const done = left === 0;
          return (
            <a
              key={t}
              href={`#/problems?topic=${encodeURIComponent(t)}`}
              className={`group rounded-xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-500/5 ${
                done ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-line bg-inset/40 hover:border-violet-500/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{t}</p>
                {done ? <CircleCheck size={16} className="text-emerald-500" /> : <ArrowRight size={14} className="text-faint opacity-0 transition-opacity group-hover:opacity-100" />}
              </div>
              <p className="mt-0.5 text-xs text-muted">{done ? 'Complete' : solved > 0 ? `${left} more to finish` : `${total} problem${total === 1 ? '' : 's'}`}</p>
              <div className="mt-3 flex items-center gap-3">
                <ProgressBar value={solved} max={total} className="flex-1" barClassName={done ? 'bg-emerald-500' : undefined} />
                <span className="text-xs tabular-nums text-muted">
                  {solved}/{total}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </Card>
  );
}

function BadgeShelf({ badges }) {
  const earned = badges.filter((b) => b.earned);
  const nearest = badges.filter((b) => !b.earned).sort((a, b) => b.have / b.need - a.have / a.need)[0];
  return (
    <Card className="animate-slide-up">
      <CardHeader icon={Trophy} title="Badges" subtitle={`${earned.length} of ${badges.length} earned`} />
      <div className="p-5 pt-4">
        {nearest && (
          <div className="mb-4 rounded-xl border border-violet-500/25 bg-violet-500/5 p-3">
            <p className="text-xs font-medium text-violet-600 dark:text-violet-300">Next badge</p>
            <div className="mt-1 flex items-center gap-3">
              <span className="text-2xl" aria-hidden="true">
                {nearest.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{nearest.name}</p>
                <p className="text-xs text-muted">{nearest.desc}</p>
                <ProgressBar value={nearest.have} max={nearest.need} className="mt-1.5" />
              </div>
              <span className="text-xs tabular-nums text-muted">
                {nearest.have}/{nearest.need}
              </span>
            </div>
          </div>
        )}
        <ul className="grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-5">
          {badges.map((b) => (
            <li
              key={b.id}
              title={`${b.name}: ${b.desc}${b.earned ? ' ✓' : ` (${b.have}/${b.need})`}`}
              aria-label={`${b.name}${b.earned ? ', earned' : `, locked, ${b.have} of ${b.need}`}`}
              className={`grid aspect-square place-items-center rounded-xl text-xl transition-transform hover:scale-110 ${
                b.earned ? 'bg-amber-500/10 ring-1 ring-amber-500/30' : 'bg-inset opacity-40 grayscale'
              }`}
            >
              {b.icon}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function RecentActivity({ state }) {
  const rows = [];
  for (const p of PROBLEMS) for (const s of state.problems[p.id]?.submissions ?? []) rows.push({ ...s, problem: p });
  rows.sort((a, b) => b.ts - a.ts);
  const recent = rows.slice(0, 6);
  return (
    <Card className="animate-slide-up">
      <CardHeader icon={History} title="Recent activity" />
      <div className="p-3">
        {recent.length === 0 ? (
          <EmptyState icon={Sparkles} title="No submissions yet">
            Your latest results will show up here.
          </EmptyState>
        ) : (
          <ul className="space-y-1">
            {recent.map((s) => {
              const hints = state.problems[s.problem.id]?.solvedWithHints ?? 0;
              const ok = s.status === 'Accepted';
              return (
                <li key={`${s.problem.id}-${s.ts}`}>
                  <a href={problemHref(s.problem)} className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-inset">
                    {ok ? <CircleCheck size={15} className="shrink-0 text-emerald-500" /> : <CircleX size={15} className="shrink-0 text-rose-500" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm">
                        {ok ? 'Solved' : s.status} · {s.problem.title}
                      </span>
                      <span className="text-xs text-faint">
                        {s.problem.difficulty}
                        {ok && hints > 0 ? ` · ${hints} hint${hints === 1 ? '' : 's'}` : ''}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-faint">{timeAgo(s.ts)}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}
