import { useEffect, useRef, useState } from 'react';
import { CircleCheck, CircleX, LoaderCircle, Play } from 'lucide-react';
import { runTests } from '../../lib/runner';
import { MascotFigure } from '../mascot/MascotFigure';
import { MASCOT_NAME } from '../../data/mascotLines';

// A tiny, real CodeCoach: the code runs through the same sandboxed worker as the app.
const DEMO = {
  functionName: 'sumArray',
  params: [{ name: 'nums', type: 'number[]' }],
  returns: 'number',
  compare: 'exact',
};
const TESTS = [
  { args: [[1, 2, 3]], expected: 6 },
  { args: [[]], expected: 0 },
  { args: [[-4, 10, 5]], expected: 11 },
];
const SOLUTION = `function sumArray(nums) {
  let total = 0;
  for (const n of nums) total += n;
  return total;
}`;

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function HeroDemo() {
  const [code, setCode] = useState(() => (reduced() ? SOLUTION : ''));
  const [typing, setTyping] = useState(() => !reduced());
  // True once the typewriter finishes by itself (or immediately under reduced motion).
  const [finished, setFinished] = useState(() => reduced());
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const autoRan = useRef(false);

  const run = async (src = code) => {
    setRunning(true);
    const res = await runTests({ problem: DEMO, code: src, tests: TESTS, timeoutMs: 2000 });
    setResult(res);
    setRunning(false);
  };

  // Typewriter, then run the real tests once.
  useEffect(() => {
    if (!typing) return;
    let i = 0;
    const id = setInterval(() => {
      i += 2;
      setCode(SOLUTION.slice(0, i));
      if (i >= SOLUTION.length) {
        clearInterval(id);
        setTyping(false);
        setFinished(true);
      }
    }, 28);
    return () => clearInterval(id);
  }, [typing]);

  // Run the real tests once, but only if the visitor didn't interrupt the typewriter.
  useEffect(() => {
    if (!finished || autoRan.current) return;
    const t = setTimeout(() => {
      autoRan.current = true;
      run(SOLUTION);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const passed = result?.status === 'Accepted';
  const bubble = !result
    ? "Stuck? I'll nudge you, not spoil it."
    : passed
      ? 'All green. Now try breaking it: change += to -=.'
      : `${result.passed}/${result.total} passing. Check the red case and try again.`;

  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-violet-500/10">
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-rose-400/70" />
          <span className="size-2.5 rounded-full bg-amber-400/70" />
          <span className="size-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-2 text-xs font-medium text-muted">sumArray.js · try editing me</span>
          <button
            onClick={() => run()}
            disabled={running || typing}
            className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            {running ? <LoaderCircle size={12} className="animate-spin" /> : <Play size={12} />} Run
          </button>
        </div>
        <div className="relative">
          <textarea
            value={code}
            onChange={(e) => {
              setTyping(false);
              setCode(e.target.value);
            }}
            spellCheck={false}
            aria-label="Demo code editor"
            className="block h-40 w-full resize-none bg-transparent p-4 font-mono text-[13px] leading-relaxed text-fg outline-none"
          />
          {typing && <span className="cc-caret pointer-events-none absolute right-4 top-4" aria-hidden="true" />}
        </div>
        <div className="border-t border-line bg-inset/50 px-4 py-3" aria-live="polite">
          {!result ? (
            <p className="text-xs text-muted">{typing ? 'Writing a solution…' : running ? 'Running 3 tests…' : 'Press Run'}</p>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className={`text-sm font-bold ${passed ? 'text-emerald-500' : 'text-rose-500'}`}>{result.status}</span>
              {TESTS.map((t, i) => {
                const ok = result.cases?.[i]?.pass;
                return (
                  <span key={i} className="flex items-center gap-1 font-mono text-xs text-muted">
                    {ok ? <CircleCheck size={13} className="text-emerald-500" /> : <CircleX size={13} className="text-rose-500" />}
                    sumArray({JSON.stringify(t.args[0])}) → {t.expected}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* The mascot: beside the card on wide screens, below it otherwise — never over the results */}
      <div className="mt-4 flex items-center gap-3 xl:pointer-events-none xl:absolute xl:bottom-0 xl:left-full xl:mt-0 xl:ml-5 xl:w-60 xl:flex-col xl:items-start">
        <div key={bubble} className="order-2 rounded-2xl rounded-bl-sm border border-violet-500/25 bg-panel px-3 py-2 text-sm shadow-lg animate-pop xl:order-1">
          <strong className="text-violet-600 dark:text-violet-300">{MASCOT_NAME}:</strong> {bubble}
        </div>
        <span className="order-1 shrink-0 text-violet-500 xl:order-2">
          <MascotFigure mood={running ? 'thinking' : passed ? 'celebrate' : result ? 'concerned' : 'wave'} size={64} />
        </span>
      </div>
    </div>
  );
}
