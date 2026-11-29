import { useMemo, useState } from 'react';
import { Search, SearchX, Shuffle, X } from 'lucide-react';
import { useProgress } from '../context/progress';
import { DIFFICULTIES, PROBLEMS, TOPICS } from '../data/problems';
import { computeStats, getStatus, randomProblem } from '../lib/stats';
import { navigate, problemHref } from '../hooks/useHashRoute';
import { Button, Card, DifficultyBadge, EmptyState, ProgressBar, StatusIcon } from './ui';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'todo', label: 'To do' },
  { id: 'attempted', label: 'Attempted' },
  { id: 'solved', label: 'Solved' },
];

const DIFF_ORDER = { Easy: 0, Medium: 1, Hard: 2 };

export function ProblemList({ initialTopic }) {
  const { state } = useProgress();
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [topic, setTopic] = useState(TOPICS.includes(initialTopic) ? initialTopic : 'All');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('default');

  const stats = computeStats(state);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PROBLEMS.filter((p) => {
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (topic !== 'All' && p.topic !== topic) return false;
      if (status !== 'all' && getStatus(state, p.id) !== status) return false;
      if (q && !`${p.id} ${p.title} ${p.topic} ${p.tags.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === 'difficulty') list.sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty] || a.id - b.id);
    if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'topic') list.sort((a, b) => TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic) || a.id - b.id);
    return list;
  }, [query, difficulty, topic, status, sort, state]);

  const hasFilters = query || difficulty !== 'All' || topic !== 'All' || status !== 'all';
  const clearFilters = () => {
    setQuery('');
    setDifficulty('All');
    setTopic('All');
    setStatus('all');
  };

  return (
    <div className="cc-glow min-h-full">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="flex flex-col gap-4 animate-slide-up sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Problems</h1>
            <p className="mt-1 text-muted">
              {stats.solved} of {stats.total} solved · grouped into {TOPICS.length} core interview patterns
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate(problemHref(randomProblem(state)))}>
            <Shuffle size={16} /> Pick a random problem
          </Button>
        </div>

        {/* Topic chips */}
        <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 animate-slide-up sm:mx-0 sm:flex-wrap sm:px-0">
          <TopicChip active={topic === 'All'} onClick={() => setTopic('All')} label="All topics" count={PROBLEMS.length} />
          {TOPICS.map((t) => (
            <TopicChip
              key={t}
              active={topic === t}
              onClick={() => setTopic(topic === t ? 'All' : t)}
              label={t}
              count={`${stats.byTopic[t].solved}/${stats.byTopic[t].total}`}
            />
          ))}
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-col gap-3 animate-slide-up lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, number or tag…"
              className="h-10 w-full rounded-xl border border-line bg-panel pl-9 pr-9 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-faint hover:bg-inset hover:text-fg"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <Segmented options={['All', ...DIFFICULTIES]} value={difficulty} onChange={setDifficulty} />
            <Segmented
              options={STATUS_FILTERS.map((s) => s.id)}
              labels={Object.fromEntries(STATUS_FILTERS.map((s) => [s.id, s.label]))}
              value={status}
              onChange={setStatus}
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-9 rounded-lg border border-line bg-panel px-2 text-sm outline-none focus:border-violet-500"
              aria-label="Sort problems"
            >
              <option value="default">Sort: Number</option>
              <option value="difficulty">Sort: Difficulty</option>
              <option value="topic">Sort: Topic</option>
              <option value="title">Sort: Title</option>
            </select>
          </div>
        </div>

        <Card className="mt-4 overflow-hidden animate-slide-up">
          <div className="hidden grid-cols-[2.5rem_1fr_11rem_6rem_6rem] gap-4 border-b border-line bg-inset/50 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-faint md:grid">
            <span>Status</span>
            <span>Title</span>
            <span>Topic</span>
            <span>Difficulty</span>
            <span className="text-right">Attempts</span>
          </div>
          {filtered.length === 0 ? (
            <EmptyState icon={SearchX} title="No problems match these filters">
              {hasFilters && (
                <button className="font-medium text-violet-500 hover:underline" onClick={clearFilters}>
                  Clear all filters
                </button>
              )}
            </EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {filtered.map((p, i) => {
                const ps = state.problems[p.id];
                const st = getStatus(state, p.id);
                return (
                  <li key={p.id} style={{ animationDelay: `${Math.min(i, 15) * 20}ms` }} className="animate-fade-in">
                    <a
                      href={problemHref(p)}
                      className="group grid grid-cols-[2rem_1fr_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-inset/60 md:grid-cols-[2.5rem_1fr_11rem_6rem_6rem] md:gap-4 md:px-5"
                    >
                      <StatusIcon status={st} />
                      <div className="min-w-0">
                        <p className="truncate font-medium transition-colors group-hover:text-violet-500">
                          <span className="mr-1.5 tabular-nums text-faint">{p.id}.</span>
                          {p.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-faint md:hidden">{p.topic}</p>
                      </div>
                      <span className="hidden truncate text-sm text-muted md:block">{p.topic}</span>
                      <DifficultyBadge difficulty={p.difficulty} plain />
                      <span className="hidden text-right text-sm tabular-nums text-muted md:block">{ps?.submissions?.length || '—'}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="mt-4 flex items-center gap-3 text-xs text-muted">
          <span>
            Showing {filtered.length} of {PROBLEMS.length}
          </span>
          <ProgressBar value={stats.solved} max={stats.total} className="w-32" />
        </div>
      </div>
    </div>
  );
}

function TopicChip({ active, onClick, label, count }) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-all ${
        active
          ? 'border-violet-500 bg-violet-500 text-white shadow-md shadow-violet-500/25'
          : 'border-line bg-panel text-muted hover:border-violet-500/50 hover:text-fg'
      }`}
    >
      {label}
      <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${active ? 'bg-white/20' : 'bg-inset'}`}>{count}</span>
    </button>
  );
}

function Segmented({ options, labels = {}, value, onChange }) {
  return (
    <div className="flex h-9 items-center rounded-lg border border-line bg-panel p-0.5">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`h-full rounded-md px-3 text-sm font-medium transition-colors ${
            value === o ? 'bg-inset text-fg shadow-sm' : 'text-muted hover:text-fg'
          }`}
        >
          {labels[o] ?? o}
        </button>
      ))}
    </div>
  );
}
