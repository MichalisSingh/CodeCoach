import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ChevronLeft, ChevronRight, CloudUpload, ListChecks, LoaderCircle, Play, RotateCcw, Shuffle, X } from 'lucide-react';
import { useProgress } from '../../context/progress';
import { PROBLEMS, SAMPLE_COUNT } from '../../data/problems';
import { runTests } from '../../lib/runner';
import { analyzeCode } from '../../lib/review';
import { REVIEW_INTERVALS, randomProblem } from '../../lib/stats';
import { navigate, problemHref } from '../../hooks/useHashRoute';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Button, DifficultyBadge } from '../ui';
import { SplitPane } from './SplitPane';
import { ProblemPanel } from './ProblemPanel';
import { CodeEditor } from './CodeEditor';
import { ConsolePanel } from './ConsolePanel';
import { Stopwatch } from './Stopwatch';
import { Companion } from '../mascot/Companion';
import { MASCOT_NAME } from '../../data/mascotLines';
import { useCoach } from '../mascot/useCoach';

export function Workspace({ problem }) {
  const { state, setCode: saveCode, resetProblemCode, recordSubmission, openProblem } = useProgress();
  const ps = state.problems[problem.id] ?? {};
  const [code, setCode] = useState(() => ps.code ?? problem.starterCode);
  const [running, setRunning] = useState(null); // 'run' | 'submit' | null
  const [result, setResult] = useState(null);
  const [review, setReview] = useState(null);
  const [consoleTab, setConsoleTab] = useState('testcases');
  const [toast, setToast] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [problemTab, setProblemTab] = useState('description');
  const [highlight, setHighlight] = useState(null); // { index, n } pulse a failing case
  const wide = useMediaQuery('(min-width: 1024px)');
  const resetTimer = useRef(null);

  // Lets the coach drive the workspace (open tabs, point at a failing test, navigate).
  const ui = useMemo(
    () => ({
      openTab: setProblemTab,
      openConsole: setConsoleTab,
      highlightCase: (index) => {
        setConsoleTab('result');
        setHighlight({ index, n: Date.now() });
      },
      navigate,
    }),
    [],
  );
  const coach = useCoach({ problem, codeIsStarter: code === problem.starterCode, ui });

  const index = PROBLEMS.findIndex((p) => p.id === problem.id);
  const prev = PROBLEMS[(index - 1 + PROBLEMS.length) % PROBLEMS.length];
  const next = PROBLEMS[(index + 1) % PROBLEMS.length];

  useEffect(() => openProblem(problem.id), [problem.id, openProblem]);

  // Persist code shortly after typing stops.
  useEffect(() => {
    const t = setTimeout(() => saveCode(problem.id, code === problem.starterCode ? undefined : code), 400);
    return () => clearTimeout(t);
  }, [code, problem.id, problem.starterCode, saveCode]);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const execute = async (mode) => {
    if (running) return;
    setRunning(mode);
    setConsoleTab('result');
    setHighlight(null);
    coach.onRunStart();
    const tests = mode === 'run' ? problem.tests.slice(0, SAMPLE_COUNT) : problem.tests;
    const res = { ...(await runTests({ problem, code, tests })), mode, id: Date.now() };
    setResult(res);
    setReview(analyzeCode(code, problem));
    setRunning(null);
    const firstSolve = ps.status !== 'solved';
    coach.onRunResult(res, {
      firstSolve,
      hintsUsed: Math.min(ps.hintsRevealed ?? 0, problem.hints.length),
      firstTry: !(ps.submissions ?? []).length,
    });

    if (mode === 'submit') {
      recordSubmission(problem.id, res, code);
      if (res.status === 'Accepted') {
        confetti({ particleCount: 140, spread: 75, origin: { y: 0.7 }, disableForReducedMotion: true });
        const step = firstSolve ? 0 : Math.min((ps.review?.step ?? 0) + 1, REVIEW_INTERVALS.length - 1);
        setToast({
          title: firstSolve ? 'Accepted — problem solved! 🎉' : 'Accepted again — nice recall!',
          body: `Next review scheduled in ${REVIEW_INTERVALS[step]} day${REVIEW_INTERVALS[step] === 1 ? '' : 's'}.`,
        });
      }
    }
  };

  const onShortcut = useEffectEvent((e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      execute('submit');
    } else if (e.key === "'") {
      e.preventDefault();
      e.stopPropagation();
      execute('run');
    }
  });

  useEffect(() => {
    const handler = (e) => onShortcut(e);
    window.addEventListener('keydown', handler, true);
    return () => window.removeEventListener('keydown', handler, true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const onReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      resetTimer.current = setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    clearTimeout(resetTimer.current);
    setConfirmReset(false);
    setCode(problem.starterCode);
    resetProblemCode(problem.id);
  };

  const editor = (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
        <span className="flex items-center gap-2 text-xs font-medium text-muted">
          <span className="rounded bg-yellow-400/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-yellow-600 dark:text-yellow-400">JS</span>
          JavaScript
        </span>
        <button
          onClick={onReset}
          className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors ${
            confirmReset ? 'bg-rose-500/10 text-rose-500' : 'text-muted hover:bg-inset hover:text-fg'
          }`}
          title="Reset to starter code"
        >
          <RotateCcw size={12} /> {confirmReset ? 'Click again to reset' : 'Reset'}
        </button>
      </div>
      <div className="min-h-0 flex-1">
        <CodeEditor
          value={code}
          onChange={(v) => {
            setCode(v);
            coach.onKeystroke();
          }}
          theme={state.settings.theme}
          fontSize={state.settings.fontSize}
        />
      </div>
    </div>
  );

  const consolePanel = (
    <div data-perch data-perch-id="console" className="h-full">
    <ConsolePanel
      problem={problem}
      tab={consoleTab}
      onTabChange={setConsoleTab}
      running={running}
      result={result}
      review={review}
      highlight={highlight}
    />
    </div>
  );

  const problemPanel = (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <ProblemPanel problem={problem} onLoadCode={setCode} tab={problemTab} onTabChange={setProblemTab} onRequestHint={coach.requestHint} />
      </div>
      {/* Brackets' bench: the companion's home spot. It wanders off, and comes back here while you type. */}
      {coach.mode !== 'off' && (
        <div
          data-perch="bottom"
          data-perch-id="bench"
          data-companion-home
          className="mt-2 flex h-[76px] shrink-0 items-center rounded-xl border border-dashed border-line bg-panel/40 pl-24 pr-3 text-xs text-faint"
        >
          {MASCOT_NAME}' spot · click for help · drag anywhere
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line bg-panel/60 px-2 sm:px-3">
        <a href="#/problems" className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-muted hover:bg-inset hover:text-fg">
          <ListChecks size={16} /> <span className="hidden md:inline">Problem list</span>
        </a>
        <div className="hidden items-center sm:flex">
          <a href={problemHref(prev)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-inset hover:text-fg" title={`Previous: ${prev.title}`}>
            <ChevronLeft size={16} />
          </a>
          <a href={problemHref(next)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-inset hover:text-fg" title={`Next: ${next.title}`}>
            <ChevronRight size={16} />
          </a>
          <button
            onClick={() => navigate(problemHref(randomProblem(state, problem.id)))}
            className="grid size-8 place-items-center rounded-lg text-muted hover:bg-inset hover:text-fg"
            title="Random unsolved problem"
          >
            <Shuffle size={15} />
          </button>
        </div>
        <div className="hidden min-w-0 items-center gap-2 xl:flex">
          <span className="truncate text-sm font-semibold">{problem.title}</span>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Stays mounted on small screens so time is still tracked */}
          <div className="hidden sm:block">
            <Stopwatch problemId={problem.id} />
          </div>
          <Button size="sm" onClick={() => execute('run')} disabled={!!running} title="Run sample tests (Ctrl + ')">
            {running === 'run' ? <LoaderCircle size={14} className="animate-spin" /> : <Play size={14} />}
            Run
          </Button>
          <Button size="sm" variant="success" onClick={() => execute('submit')} disabled={!!running} title="Submit (Ctrl + Enter)">
            {running === 'submit' ? <LoaderCircle size={14} className="animate-spin" /> : <CloudUpload size={14} />}
            Submit
          </Button>
        </div>
      </div>

      {/* Panels */}
      {wide ? (
        <SplitPane direction="horizontal" initial={0.42} min={0.25} max={0.7} className="min-h-0 flex-1 p-2">
          {problemPanel}
          <SplitPane direction="vertical" initial={0.62} min={0.2} max={0.85} className="h-full">
            {editor}
            {consolePanel}
          </SplitPane>
        </SplitPane>
      ) : (
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
          <div className="h-[60vh]">{problemPanel}</div>
          <div className="h-[55vh]">{editor}</div>
          <div className="h-[50vh]">{consolePanel}</div>
        </div>
      )}

      <Companion coach={coach} />

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 w-[min(92vw,26rem)] -translate-x-1/2 animate-slide-up">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-panel p-4 shadow-2xl shadow-emerald-500/10">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-emerald-500">{toast.title}</p>
              <p className="mt-0.5 text-sm text-muted">{toast.body}</p>
              <a href={problemHref(next)} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-accent-ink hover:underline">
                Next problem: {next.title} <ChevronRight size={14} />
              </a>
            </div>
            <button onClick={() => setToast(null)} className="text-faint hover:text-fg" aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
