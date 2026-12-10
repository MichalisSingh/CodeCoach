import { useEffect, useState } from 'react';
import { ArrowRight, Check, CircleCheck, CircleX, Lightbulb, Play, Repeat, X } from 'lucide-react';
import { useProgress } from '../context/progress';
import { PROBLEMS } from '../data/problems';
import { computeStats, getStatus } from '../lib/stats';
import { computeBadges } from '../lib/badges';
import { practiceCount, sortTopicsForProgress, upNext, weekStart } from '../lib/nextStep';
import { addDays, dateKey, daysBetween, parseKey, timeAgo } from '../lib/dates';
import { MASCOT_NAME, pickLine } from '../data/mascotLines';
import { VISUALIZERS } from '../visualizer/catalog';
import { problemHref } from '../hooks/useHashRoute';
import { useCountUp } from '../hooks/useCountUp';
import { Card, CardHeader, EmptyState, ProgressBar } from './ui';
import { Heatmap } from './Heatmap';
import { WeekChart } from './WeekChart';
import { MascotFigure } from './mascot/MascotFigure';

const GOALS = [
  { value: 3, label: 'Casual', note: '3 a week' },
  { value: 5, label: 'Regular', note: '5 a week' },
  { value: 7, label: 'Intense', note: '1 a day' },
];

const DIFFICULTY_DOT = { Easy: 'bg-emerald-500', Medium: 'bg-yellow-500', Hard: 'bg-rose-500' };

function activeDaysThisMonth(activity) {
  const prefix = dateKey().slice(0, 7);
  return Object.keys(activity).filter((k) => k.startsWith(prefix) && activity[k] > 0).length;
}

function noHintRate(state, stats) {
  if (!stats.solved) return '—';
  const clean = PROBLEMS.filter((p) => state.problems[p.id]?.status === 'solved' && (state.problems[p.id].solvedWithHints ?? 0) === 0).length;
  return Math.round((clean / stats.solved) * 100);
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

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
  const activeDays = activeDaysThisMonth(state.activity);

  // The mascot reacts to how things are going: warm after a gap, never sad.
  let mood = 'idle';
  let line = pickLine('dashDefault');
  if (isNew) [mood, line] = ['wave', pickLine('dashNew')];
  else if (thisWeek >= goal) [mood, line] = ['celebrate', pickLine('dashGoalMet')];
  else if (state.activity[today]) [mood, line] = ['happy', pickLine('dashSolvedToday', {}, stats.solved)];
  else if (stats.dueReviews.length) [mood, line] = ['wave', pickLine('dashReviewsDue', { n: stats.dueReviews.length, s: stats.dueReviews.length === 1 ? '' : 's' })];
  else if (gapDays >= 3) [mood, line] = ['wave', pickLine('dashGap')];

  // The title names the period; the line under it says how the week is going.
  const title = isNew
    ? 'Your dashboard'
    : `Week of ${parseKey(weekStart()).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}`;
  let summary = 'Solve a problem and your week starts filling in here';
  if (!isNew) {
    const done = `${plural(thisWeek, 'problem')} solved or reviewed`;
    if (thisWeek >= goal) summary = `${done}. Weekly goal reached`;
    else if (thisWeek > lastWeekSoFar) summary = `${done}, ${thisWeek - lastWeekSoFar} more than this time last week`;
    else if (thisWeek > 0) summary = `${done}, ${goal - thisWeek} more to reach your goal`;
    else summary = 'A fresh week. One problem gets you started';
  }

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <header className="flex flex-col gap-6 animate-slide-up md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1 className="text-[28px] font-medium leading-tight sm:text-[32px]">{title}</h1>
            <p className="mt-2 text-base text-muted">{summary}</p>
          </div>
          <div className="flex items-end gap-3 md:max-w-sm">
            <div className="order-2 shrink-0">
              <MascotFigure mood={mood} size={56} />
            </div>
            <p className="order-1 rounded-2xl rounded-br-sm border border-line bg-panel px-4 py-2.5 text-sm text-muted">
              <span className="font-medium text-fg">{MASCOT_NAME}</span> {line}
            </p>
          </div>
        </header>

        {isNew ? (
          <NewUserView state={state} stats={stats} updateSettings={updateSettings} />
        ) : (
          <>
            <section className="mt-8 grid gap-4 lg:grid-cols-3">
              <UpNextCard next={upNext(state, stats)} />
              <GoalCard thisWeek={thisWeek} goal={goal} onGoal={(g) => updateSettings({ weeklyGoal: g, goalChosen: true })} />
            </section>

            <section className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatTile href="#/problems" label="Solved" value={stats.solved} suffix={`/ ${stats.total}`} gain={gain(stats.solved, prevSeen?.solved)}>
                {Math.round((stats.solved / stats.total) * 100)}% of the problem set
              </StatTile>
              <StatTile label="Streak" value={stats.streaks.current} suffix={stats.streaks.current === 1 ? 'day' : 'days'} gain={gain(stats.streaks.current, prevSeen?.streak)}>
                Best {stats.streaks.longest} · {plural(activeDays, 'active day')} this month
              </StatTile>
              <StatTile label="Reviews due" value={stats.dueReviews.length}>
                {stats.dueReviews.length ? 'Oldest first, in Up next' : 'All caught up'}
              </StatTile>
              <StatTile label="Solved without hints" value={hintRate} suffix={hintRate === '—' ? '' : '%'}>
                {stats.accepted} accepted of {stats.submissions} submits
              </StatTile>
            </section>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Card className="animate-slide-up">
                  <CardHeader title="Activity" subtitle="Every square is a day. The brighter it is, the more you submitted" />
                  <div className="px-5 pb-5 pt-5">
                    <Heatmap activity={state.activity} />
                  </div>
                </Card>
                <TopicCard stats={stats} />
                <RecentActivity state={state} />
              </div>

              <div className="space-y-6">
                <Card className="animate-slide-up">
                  <CardHeader title="Last 7 days" subtitle="Submissions per day" />
                  <div className="px-5 pb-5 pt-8">
                    <WeekChart activity={state.activity} />
                  </div>
                </Card>
                <DifficultyCard byDifficulty={stats.byDifficulty} />
                <BadgeShelf badges={badges} />
              </div>
            </div>
          </>
        )}
      </div>

      {badgeToast && (
        <div className="fixed bottom-5 left-1/2 z-50 w-[min(92vw,24rem)] -translate-x-1/2 animate-slide-up" role="status">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-panel p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
            <MascotFigure mood="celebrate" size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted">Badge unlocked</p>
              <p className="flex items-center gap-1.5 font-medium">
                <badgeToast.icon size={16} strokeWidth={1.75} className="text-accent-ink" /> {badgeToast.name}
              </p>
              <p className="text-xs text-muted">{badgeToast.desc}</p>
            </div>
            <button onClick={() => setBadgeToast(null)} className="grid size-8 place-items-center rounded-lg text-faint transition-colors hover:bg-inset hover:text-fg" aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const gain = (value, prev) => (typeof value === 'number' && typeof prev === 'number' ? value - prev : 0);

// ---------------- New user ----------------
function NewUserView({ state, stats, updateSettings }) {
  const steps = [
    { done: true, label: `Meet ${MASCOT_NAME}, your coach`, hint: "That's me. I sit next to every problem." },
    { done: PROBLEMS.some((p) => getStatus(state, p.id) === 'solved'), label: 'Solve your first Easy problem', href: '#/problems/two-sum', cta: 'Start Two Sum' },
    { done: (state.events ?? []).some((e) => e.type === 'hint'), label: `Ask ${MASCOT_NAME} for a hint`, hint: 'Open any problem and click me when you want a nudge.' },
    { done: (state.visualizersOpened ?? []).length > 0, label: 'Watch an algorithm visualizer', href: '#/visualize/sorting', cta: 'Open visualizer' },
    { done: Boolean(state.settings.goalChosen), label: 'Choose a weekly goal', goal: true },
  ];
  const done = steps.filter((s) => s.done).length;

  return (
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
      <Card className="p-5 animate-slide-up sm:p-6 lg:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-medium">Getting started</h2>
          <span className="font-mono text-sm tabular-nums text-muted">
            {done}/{steps.length} done
          </span>
        </div>
        <ProgressBar value={done} max={steps.length} className="mt-3" />
        <ol className="mt-5 divide-y divide-line">
          {steps.map((s, i) => (
            <li key={i} className="flex min-h-14 flex-wrap items-center gap-3 py-3">
              {s.done ? (
                <CircleCheck size={20} strokeWidth={1.75} className="shrink-0 text-emerald-500" />
              ) : (
                <span className="grid size-5 shrink-0 place-items-center rounded-full border border-faint/60 font-mono text-xs text-faint">{i + 1}</span>
              )}
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-medium ${s.done ? 'text-muted line-through decoration-faint/60' : ''}`}>{s.label}</p>
                {s.hint && !s.done && <p className="text-sm text-muted">{s.hint}</p>}
              </div>
              {!s.done && s.href && (
                <a
                  href={s.href}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-[filter,background-color] ${
                    s === steps.find((x) => !x.done && x.href) ? 'bg-accent text-accent-fg hover:brightness-105' : 'border border-line text-fg hover:bg-inset'
                  }`}
                >
                  {s.cta} <ArrowRight size={14} />
                </a>
              )}
              {s.goal && <GoalPicker goal={state.settings.goalChosen ? state.settings.weeklyGoal : null} onGoal={(g) => updateSettings({ weeklyGoal: g, goalChosen: true })} />}
            </li>
          ))}
        </ol>
      </Card>

      <div className="space-y-6">
        <Card className="p-5 animate-slide-up">
          <p className="text-sm font-medium">Your practice will light up here</p>
          <p className="mt-1 text-sm text-muted">Every submission adds a square. It's a record of effort, not a scoreboard.</p>
          <div className="mt-4 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1" aria-hidden="true">
            {Array.from({ length: 98 }, (_, i) => {
              const v = [0, 0, 1, 0, 2, 0, 0, 3, 1, 0, 0, 2, 4, 1][(i * 7 + (i >> 3)) % 14];
              return <span key={i} className={`aspect-square rounded-[3px] ${['bg-inset', 'bg-accent/25', 'bg-accent/45', 'bg-accent/70', 'bg-accent'][v]}`} />;
            })}
          </div>
        </Card>
        <Card className="p-5 animate-slide-up">
          <p className="text-sm font-medium">How it works</p>
          <ul className="mt-3 space-y-3 text-sm text-muted">
            <li className="flex gap-2.5">
              <Play size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-faint" /> Write JavaScript and run it against real test cases.
            </li>
            <li className="flex gap-2.5">
              <Lightbulb size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-faint" /> Stuck? Hints go from a gentle nudge to the full idea.
            </li>
            <li className="flex gap-2.5">
              <Repeat size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-faint" /> Solved problems come back for review so they stick.
            </li>
          </ul>
          <a href="#/" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent-ink hover:underline">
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
function GoalPicker({ goal, onGoal }) {
  return (
    <div className="inline-flex rounded-lg bg-inset p-0.5" role="group" aria-label="Weekly goal">
      {GOALS.map((g) => (
        <button
          key={g.value}
          onClick={() => onGoal(g.value)}
          title={g.note}
          aria-pressed={goal === g.value}
          className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
            goal === g.value ? 'bg-panel text-fg shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-line' : 'text-muted hover:text-fg'
          }`}
        >
          {g.label}
        </button>
      ))}
    </div>
  );
}

function UpNextCard({ next }) {
  const viz = next.viz && VISUALIZERS.find((v) => v.id === next.viz);
  const p = next.problem;
  return (
    <Card className="flex flex-col p-6 animate-slide-up lg:col-span-2">
      <p className="text-sm text-muted">Up next</p>
      <h2 className="mt-1 text-2xl font-medium">{next.title}</h2>
      <p className="mt-2 max-w-2xl text-muted">{next.body}</p>
      {/* The signature: the problem as the test runner sees it. */}
      <p className="mt-4 font-mono text-sm text-faint">
        <span className="text-muted">{p.title}</span>
        <span className="mx-2">·</span>
        <span className="inline-flex items-center gap-1.5">
          <span className={`size-1.5 rounded-full ${DIFFICULTY_DOT[p.difficulty]}`} aria-hidden="true" />
          {p.difficulty}
        </span>
        <span className="mx-2">·</span>
        {p.tests.length} tests
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 lg:mt-auto lg:pt-6">
        <a
          href={problemHref(p)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-[filter,transform] hover:brightness-105 active:scale-[0.98]"
        >
          {next.cta}: {p.title} <ArrowRight size={15} />
        </a>
        {viz && (
          <a href={`#/visualize/${viz.id}`} className="text-sm text-muted underline-offset-4 transition-colors hover:text-fg hover:underline">
            Warm up with the {viz.name} visualizer
          </a>
        )}
        <a href="#/problems" className="text-sm text-muted transition-colors hover:text-fg sm:ml-auto">
          Pick something else
        </a>
      </div>
    </Card>
  );
}

function GoalCard({ thisWeek, goal, onGoal }) {
  const shown = useCountUp(Math.min(thisWeek, goal));
  const r = 34;
  const C = 2 * Math.PI * r;
  const pct = goal ? Math.min(1, shown / goal) : 0;
  const met = thisWeek >= goal;
  return (
    <Card className="flex flex-col p-6 animate-slide-up">
      <p className="text-sm text-muted">Weekly goal</p>
      <div className="mt-4 flex items-center gap-5">
        <div className="relative size-24 shrink-0">
          <svg viewBox="0 0 80 80" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="40" cy="40" r={r} fill="none" strokeWidth="6" className="stroke-inset" />
            <circle cx="40" cy="40" r={r} fill="none" strokeWidth="6" strokeLinecap="round" className={met ? 'stroke-emerald-500' : 'stroke-accent'} strokeDasharray={`${pct * C} ${C}`} />
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <span className="font-mono text-xl tabular-nums" aria-label={`${thisWeek} of ${goal} this week`}>
              {thisWeek}
              <span className="text-sm text-faint">/{goal}</span>
            </span>
          </div>
        </div>
        <p className="text-sm text-muted">{met ? 'Reached. Anything more this week is a bonus' : 'Problems solved or reviewed this week. Resets Monday'}</p>
      </div>
      <div className="mt-6 lg:mt-auto lg:pt-6">
        <GoalPicker goal={goal} onGoal={onGoal} />
      </div>
    </Card>
  );
}

function StatTile({ label, value, suffix, gain: diff = 0, href, children }) {
  const shown = useCountUp(value);
  const Wrapper = href ? 'a' : 'div';
  return (
    <Wrapper
      href={href}
      className={`block rounded-2xl border border-line bg-panel p-5 animate-slide-up ${href ? 'transition-colors hover:border-faint/40' : ''}`}
    >
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-3 text-[32px] font-medium leading-none tabular-nums" aria-label={`${label}: ${value}`}>
        {shown}
        {suffix && <span className="ml-1.5 text-base text-faint">{suffix}</span>}
      </p>
      <p className="mt-3 text-sm text-muted">
        {diff > 0 && <span className="text-emerald-600 dark:text-emerald-400">+{diff} since last visit · </span>}
        {children}
      </p>
    </Wrapper>
  );
}

// A ranked list with thin bars: different in kind from the activity chart.
function TopicCard({ stats }) {
  const topics = sortTopicsForProgress(stats.byTopic);
  return (
    <Card className="animate-slide-up">
      <CardHeader title="Topics" subtitle="Closest to complete first. Pick one to practise it" />
      <ul className="grid gap-x-8 px-3 pb-3 pt-3 sm:grid-cols-2">
        {topics.map(({ t, solved, total, left }) => {
          const done = left === 0;
          return (
            <li key={t}>
              <a
                href={`#/problems?topic=${encodeURIComponent(t)}`}
                className="group flex h-11 items-center gap-3 rounded-lg px-2 transition-colors hover:bg-inset"
              >
                <span className="w-36 shrink-0 truncate text-sm">{t}</span>
                <ProgressBar value={solved} max={total} className="flex-1" barClassName={done ? 'bg-emerald-500' : 'bg-fg/70'} />
                <span className="w-10 text-right font-mono text-xs tabular-nums text-muted">
                  {solved}/{total}
                </span>
                {done ? (
                  <Check size={14} className="shrink-0 text-emerald-500" aria-label="Complete" />
                ) : (
                  <ArrowRight size={14} className="shrink-0 text-faint opacity-0 transition-opacity group-hover:opacity-100" />
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function DifficultyCard({ byDifficulty }) {
  return (
    <Card className="animate-slide-up">
      <CardHeader title="By difficulty" />
      <ul className="space-y-4 p-5">
        {['Easy', 'Medium', 'Hard'].map((d) => {
          const { solved: s, total: t } = byDifficulty[d];
          return (
            <li key={d}>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className={`size-1.5 rounded-full ${DIFFICULTY_DOT[d]}`} aria-hidden="true" />
                  {d}
                </span>
                <span className="font-mono text-xs tabular-nums text-muted">
                  {s}/{t}
                </span>
              </div>
              <ProgressBar value={s} max={t} className="mt-2" barClassName="bg-fg/70" />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function BadgeShelf({ badges }) {
  const earned = badges.filter((b) => b.earned);
  const nearest = badges.filter((b) => !b.earned).sort((a, b) => b.have / b.need - a.have / a.need)[0];
  return (
    <Card className="animate-slide-up">
      <CardHeader title="Badges" subtitle={`${earned.length} of ${badges.length} earned`} />
      <div className="p-5 pt-4">
        {nearest && (
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-inset p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-panel text-muted ring-1 ring-line" aria-hidden="true">
              <nearest.icon size={18} strokeWidth={1.5} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted">Next badge</p>
              <p className="text-sm font-medium">{nearest.name}</p>
              <p className="text-xs text-muted">{nearest.desc}</p>
              <ProgressBar value={nearest.have} max={nearest.need} className="mt-2" />
            </div>
            <span className="self-start font-mono text-xs tabular-nums text-muted">
              {nearest.have}/{nearest.need}
            </span>
          </div>
        )}
        <ul className="grid grid-cols-7 gap-2 lg:grid-cols-7">
          {badges.map((b) => (
            <li
              key={b.id}
              title={`${b.name}: ${b.desc}${b.earned ? ', earned' : ` (${b.have}/${b.need})`}`}
              aria-label={`${b.name}${b.earned ? ', earned' : `, locked, ${b.have} of ${b.need}`}`}
              className={`grid aspect-square place-items-center rounded-lg ${
                b.earned ? 'bg-inset text-fg ring-1 ring-inset ring-line' : 'border border-dashed border-line text-faint/50'
              }`}
            >
              <b.icon size={18} strokeWidth={1.5} />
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
      <CardHeader title="Recent activity" />
      <div className="p-3">
        {recent.length === 0 ? (
          <EmptyState title="No submissions yet">Your latest results will show up here.</EmptyState>
        ) : (
          <ul className="space-y-0.5">
            {recent.map((s) => {
              const hints = state.problems[s.problem.id]?.solvedWithHints ?? 0;
              const ok = s.status === 'Accepted';
              return (
                <li key={`${s.problem.id}-${s.ts}`}>
                  <a href={problemHref(s.problem)} className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-inset">
                    {ok ? (
                      <CircleCheck size={16} strokeWidth={1.75} className="shrink-0 text-emerald-500" />
                    ) : (
                      <CircleX size={16} strokeWidth={1.75} className="shrink-0 text-rose-500" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm">
                        {s.problem.title}
                        <span className="text-muted"> · {ok ? 'Solved' : s.status}</span>
                      </span>
                      <span className="text-xs text-faint">
                        {s.problem.difficulty}
                        {ok && hints > 0 ? ` · ${plural(hints, 'hint')}` : ''}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-faint">{timeAgo(s.ts)}</span>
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
