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

  const mood = running ? 'thinking' : passed ? 'celebrate' : result ? 'concerned' : 'wave';

  // Brackets reacts for a few seconds, then settles: a celebration ends in a smile and
  // nothing keeps looping.
  const [settledOn, setSettledOn] = useState(null);
  useEffect(() => {
    const t = setTimeout(() => setSettledOn(mood), 3000);
    return () => clearTimeout(t);
  }, [mood]);
  const settled = settledOn === mood;

  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_24px_48px_-24px_rgba(0,0,0,0.18)] transition-shadow has-[textarea:focus-visible]:ring-2 has-[textarea:focus-visible]:ring-accent-ink dark:shadow-none">
        <div className="flex h-14 items-center gap-2 border-b border-line pl-4 pr-2">
          {/* Window dots are decoration; phones need the room for the file name and the note. */}
          <span className="hidden size-2.5 rounded-full bg-line sm:block" />
          <span className="hidden size-2.5 rounded-full bg-line sm:block" />
          <span className="hidden size-2.5 rounded-full bg-line sm:block" />
          <span className="font-mono text-xs text-muted sm:ml-2">sumArray.js</span>
          <span className="whitespace-nowrap text-xs text-muted">
            · <span className="sm:hidden">editable</span>
            <span className="hidden sm:inline">try editing me</span>
          </span>
          <button
            onClick={() => run()}
            disabled={running || typing}
            className="ml-auto inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-line bg-inset px-3 text-sm font-medium text-fg transition-[background-color,transform] duration-150 hover:bg-line active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink disabled:opacity-50 motion-reduce:transform-none"
          >
            {running ? <LoaderCircle strokeWidth={1.75} size={14} className="animate-spin" aria-hidden="true" /> : <Play strokeWidth={1.75} size={14} aria-hidden="true" />} Run tests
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
            className="block h-44 w-full resize-none bg-transparent p-4 font-mono text-sm leading-relaxed text-fg outline-none"
          />
          {typing && <span className="cc-caret pointer-events-none absolute right-4 top-4" aria-hidden="true" />}
        </div>
        {/* The moment: the test runner's verdict, one line per case. */}
        <div className="min-h-40 border-t border-line bg-inset/50 px-4 py-4 font-mono text-sm" aria-live="polite">
          {!result ? (
            <p className="text-muted">{typing ? 'Writing a solution…' : running ? 'Running 3 tests…' : 'Press Run tests'}</p>
          ) : (
            <>
              <p className="flex items-baseline gap-3">
                <span className={`font-medium ${passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{result.status}</span>
                <span className="text-xs text-muted">
                  {result.passed}/{result.total} passed
                </span>
              </p>
              <ul className="mt-3 space-y-1.5">
                {TESTS.map((t, i) => {
                  const ok = result.cases?.[i]?.pass;
                  return (
                    <li key={i} className="flex items-center gap-2 text-muted">
                      {ok ? <CircleCheck strokeWidth={1.75} size={14} aria-label="passed" className="shrink-0 text-emerald-600 dark:text-emerald-400" /> : <CircleX strokeWidth={1.75} size={14} aria-label="failed" className="shrink-0 text-rose-600 dark:text-rose-400" />}
                      sumArray({JSON.stringify(t.args[0])}) <span className="text-muted" aria-hidden="true">→</span> <span className="text-fg">{t.expected}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>

      {/* Brackets under the card, never over the results */}
      <div className="mt-4 flex items-end justify-end gap-3">
        <p key={bubble} className="max-w-xs rounded-2xl rounded-br-sm border border-line bg-panel px-3.5 py-2 text-sm text-muted animate-fade-in">
          <span className="font-medium text-fg">{MASCOT_NAME}</span> {bubble}
        </p>
        <span className={`shrink-0 ${settled ? 'cc-still' : ''}`}>
          <MascotFigure mood={settled && mood === 'celebrate' ? 'happy' : mood} size={56} />
        </span>
      </div>
    </div>
  );
}
