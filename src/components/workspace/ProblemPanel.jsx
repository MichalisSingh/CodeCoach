import { useState } from 'react';
import {
  BookOpen,
  Check,
  CircleCheck,
  CircleX,
  Copy,
  Eye,
  FileText,
  History,
  Lightbulb,
  Lock,
  NotebookPen,
  RotateCcw,
  ChartColumn,
} from 'lucide-react';
import { useProgress } from '../../context/progress';
import { TOPIC_VISUALIZER, VISUALIZERS } from '../../visualizer/catalog';
import { timeAgo } from '../../lib/dates';
import { REVIEW_INTERVALS } from '../../lib/stats';
import { Button, DifficultyBadge, EmptyState, RichText, Tabs } from '../ui';
import { CodeEditor } from './CodeEditor';

export function ProblemPanel({ problem, onLoadCode, tab, onTabChange: setTab, onRequestHint }) {
  const { state } = useProgress();
  const ps = state.problems[problem.id] ?? {};

  const tabs = [
    { id: 'description', label: 'Description', icon: FileText },
    { id: 'hints', label: 'Hints', icon: Lightbulb, iconClass: 'text-amber-500', badge: `${Math.min(ps.hintsRevealed ?? 0, problem.hints.length)}/${problem.hints.length}` },
    { id: 'solution', label: 'Solution', icon: BookOpen, iconClass: 'text-emerald-500' },
    { id: 'submissions', label: 'Submissions', icon: History, badge: ps.submissions?.length || null },
    { id: 'notes', label: 'Notes', icon: NotebookPen },
  ];

  return (
    <div className="flex h-full flex-col rounded-xl border border-line bg-panel">
      <Tabs tabs={tabs} active={tab} onChange={setTab} className="border-b border-line px-2 py-1.5" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div key={tab} className="animate-fade-in">
          {tab === 'description' && <Description problem={problem} ps={ps} />}
          {tab === 'hints' && <Hints problem={problem} ps={ps} onRequestHint={onRequestHint} />}
          {tab === 'solution' && <Solution problem={problem} ps={ps} />}
          {tab === 'submissions' && <Submissions ps={ps} onLoadCode={onLoadCode} />}
          {tab === 'notes' && <Notes problem={problem} ps={ps} />}
        </div>
      </div>
    </div>
  );
}

function Description({ problem, ps }) {
  const solved = ps.status === 'solved';
  return (
    <div className="space-y-6 p-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">
          {problem.id}. {problem.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={problem.difficulty} />
          <a
            href={`#/problems?topic=${encodeURIComponent(problem.topic)}`}
            className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-500 hover:bg-violet-500/20"
          >
            {problem.topic}
          </a>
          {solved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
              <CircleCheck size={14} /> Solved
            </span>
          )}
          {ps.review && (
            <span className="text-xs text-muted" title="Spaced repetition schedule">
              · Review due {ps.review.due}
            </span>
          )}
        </div>
      </div>

      <RichText text={problem.description} className="text-[15px] text-fg/90" />

      <div className="space-y-3">
        {problem.examples.map((ex, i) => (
          <div key={i}>
            <p className="mb-1.5 text-sm font-semibold">Example {i + 1}</p>
            <div className="space-y-1 rounded-lg border-l-2 border-violet-500/60 bg-inset px-4 py-3 font-mono text-[13px]">
              <p className="break-words">
                <span className="font-semibold text-muted">Input: </span>
                {ex.input}
              </p>
              <p className="break-words">
                <span className="font-semibold text-muted">Output: </span>
                {ex.output}
              </p>
              {ex.explanation && (
                <p className="break-words font-sans text-sm text-muted">
                  <span className="font-semibold">Explanation: </span>
                  {ex.explanation}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold">Constraints</p>
        <ul className="space-y-1.5">
          {problem.constraints.map((c, i) => (
            <li key={i} className="flex gap-2 text-sm">
              <span className="mt-2 size-1 shrink-0 rounded-full bg-faint" />
              <code className="rounded bg-inset px-1.5 py-0.5 font-mono text-[12.5px]">{c}</code>
            </li>
          ))}
        </ul>
      </div>

      {TOPIC_VISUALIZER[problem.topic] && (
        <a
          href={`#/visualize/${TOPIC_VISUALIZER[problem.topic]}`}
          className="flex items-center gap-3 rounded-xl border border-violet-500/25 bg-violet-500/5 p-3 transition-colors hover:bg-violet-500/10"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-violet-500/15 text-violet-500">
            <ChartColumn size={17} />
          </span>
          <span className="text-sm">
            <span className="block font-semibold">See it visualized</span>
            <span className="text-muted">
              Step through the {VISUALIZERS.find((v) => v.id === TOPIC_VISUALIZER[problem.topic]).name} visualizer
            </span>
          </span>
        </a>
      )}

      <div>
        <p className="mb-2 text-sm font-semibold">Related topics</p>
        <div className="flex flex-wrap gap-1.5">
          {problem.tags.map((t) => (
            <span key={t} className="rounded-md bg-inset px-2 py-1 text-xs text-muted">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Hints({ problem, ps, onRequestHint }) {
  const revealed = Math.min(ps.hintsRevealed ?? 0, problem.hints.length);

  return (
    <div className="space-y-3 p-5">
      <p className="text-sm text-muted">
        Hints go from a gentle nudge to almost the full idea. Try to get unstuck with as few as possible.
      </p>
      {problem.hints.map((hint, i) => {
        const open = i < revealed;
        const next = i === revealed;
        return (
          <div
            key={i}
            className={`rounded-xl border p-4 transition-all ${
              open ? 'border-amber-500/30 bg-amber-500/5 animate-pop' : 'border-dashed border-line'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className={`flex items-center gap-2 text-sm font-semibold ${open ? 'text-amber-600 dark:text-amber-400' : 'text-faint'}`}>
                {open ? <Lightbulb size={16} /> : <Lock size={14} />}
                Hint {i + 1}
              </p>
              {next && (
                <Button size="sm" onClick={() => onRequestHint()}>
                  <Eye size={14} /> Reveal
                </Button>
              )}
            </div>
            {open && <RichText text={hint} className="mt-2 text-sm" />}
          </div>
        );
      })}
      {revealed === problem.hints.length && (
        <p className="pt-2 text-center text-sm text-muted">
          That's every hint. Still stuck? The Solution tab walks through the full approach.
        </p>
      )}
    </div>
  );
}

function Solution({ problem, ps }) {
  const { viewSolution, state } = useProgress();
  const [copied, setCopied] = useState(false);
  const unlocked = ps.status === 'solved' || ps.solutionViewed;

  if (!unlocked) {
    return (
      <div className="flex flex-col items-center p-8 text-center">
        <div className="grid size-14 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-500">
          <Lock size={24} />
        </div>
        <p className="mt-4 font-semibold">The solution unlocks once you solve it</p>
        <p className="mt-1 max-w-sm text-sm text-muted">
          Struggling productively is where the learning happens. Try the hints first — but if you've given it a real
          shot, it's fine to peek.
        </p>
        <Button className="mt-5" onClick={() => viewSolution(problem.id)}>
          <Eye size={15} /> Show solution anyway
        </Button>
      </div>
    );
  }

  const { solution } = problem;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(solution.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="space-y-5 p-5">
      <div>
        <h2 className="font-semibold">Approach</h2>
        <RichText text={solution.approach} className="mt-2 text-[15px] text-fg/90" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-inset p-3">
          <p className="text-xs text-muted">Time</p>
          <p className="mt-0.5 font-mono text-sm font-semibold">{solution.time}</p>
        </div>
        <div className="rounded-xl bg-inset p-3">
          <p className="text-xs text-muted">Space</p>
          <p className="mt-0.5 font-mono text-sm font-semibold">{solution.space}</p>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-line">
        <div className="flex items-center justify-between border-b border-line bg-inset px-3 py-1.5">
          <span className="text-xs font-medium text-muted">JavaScript</span>
          <button onClick={copy} className="flex items-center gap-1 text-xs text-muted hover:text-fg">
            {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <CodeEditor value={solution.code} readOnly minimal theme={state.settings.theme} fontSize={13} />
      </div>
      <p className="text-xs text-muted">
        Tip: close this tab and re-implement the idea from memory. Solved problems come back for review after{' '}
        {REVIEW_INTERVALS.slice(0, 4).join(', ')}… days.
      </p>
    </div>
  );
}

const STATUS_COLOR = {
  Accepted: 'text-emerald-500',
  'Wrong Answer': 'text-rose-500',
  'Runtime Error': 'text-rose-500',
  'Compile Error': 'text-rose-500',
  'Time Limit Exceeded': 'text-amber-500',
};

function Submissions({ ps, onLoadCode }) {
  const subs = ps.submissions ?? [];
  if (!subs.length) {
    return (
      <EmptyState icon={History} title="No submissions yet">
        Press Submit to run your code against every test case. Your history appears here.
      </EmptyState>
    );
  }
  return (
    <ul className="divide-y divide-line">
      {subs.map((s) => (
        <li key={s.ts} className="flex items-center gap-3 px-5 py-3">
          {s.status === 'Accepted' ? (
            <CircleCheck size={18} className="shrink-0 text-emerald-500" />
          ) : (
            <CircleX size={18} className="shrink-0 text-rose-500" />
          )}
          <div className="min-w-0 flex-1">
            <p className={`text-sm font-semibold ${STATUS_COLOR[s.status] ?? ''}`}>{s.status}</p>
            <p className="text-xs text-muted">
              {s.passed}/{s.total} tests · {s.runtimeMs} ms · {timeAgo(s.ts)}
            </p>
          </div>
          {s.code && (
            <Button size="sm" variant="ghost" onClick={() => onLoadCode(s.code)} title="Load this code into the editor">
              <RotateCcw size={13} /> Restore
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

function Notes({ problem, ps }) {
  const { setNotes } = useProgress();
  return (
    <div className="flex h-full flex-col gap-3 p-5">
      <p className="text-sm text-muted">
        Write the key insight in your own words. Future you, reviewing this in a week, will thank you.
      </p>
      <textarea
        value={ps.notes ?? ''}
        onChange={(e) => setNotes(problem.id, e.target.value)}
        placeholder={'e.g. "Store complement → index in a map; one pass."'}
        className="min-h-64 w-full flex-1 resize-none rounded-xl border border-line bg-inset p-4 text-sm leading-relaxed outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
      />
      <p className="text-xs text-faint">Saved automatically.</p>
    </div>
  );
}
