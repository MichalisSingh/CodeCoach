import { useState } from 'react';
import { CircleAlert, CircleCheck, FlaskConical, Info, LoaderCircle, Sparkles, Terminal, TriangleAlert } from 'lucide-react';
import { formatValue } from '../../lib/judge';
import { SAMPLE_COUNT } from '../../data/problems';
import { EmptyState, Tabs } from '../ui';

const STATUS_STYLE = {
  Accepted: 'text-emerald-500',
  'Wrong Answer': 'text-rose-500',
  'Runtime Error': 'text-rose-500',
  'Compile Error': 'text-rose-500',
  'Time Limit Exceeded': 'text-amber-500',
};

export function ConsolePanel({ problem, tab, onTabChange, running, result, review, highlight }) {
  const tabs = [
    { id: 'testcases', label: 'Testcases', icon: FlaskConical },
    { id: 'result', label: 'Result', icon: Terminal, iconClass: result ? STATUS_STYLE[result.status] : undefined },
    { id: 'review', label: 'Coach review', icon: Sparkles, iconClass: 'text-fuchsia-500' },
  ];

  return (
    <div className="flex h-full flex-col rounded-xl border border-line bg-panel">
      <Tabs tabs={tabs} active={tab} onChange={onTabChange} className="border-b border-line px-2 py-1.5" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {tab === 'testcases' && <Testcases problem={problem} />}
        {tab === 'result' && <Result key={`${result?.id}-${highlight?.n ?? 0}`} problem={problem} running={running} result={result} highlight={highlight} />}
        {tab === 'review' && <Review review={review} />}
      </div>
    </div>
  );
}

function Field({ label, value, tone }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-muted">{label}</p>
      <pre
        className={`overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-inset px-3 py-2 font-mono text-[13px] ${
          tone === 'bad' ? 'text-rose-500' : tone === 'good' ? 'text-emerald-500' : ''
        }`}
      >
        {value}
      </pre>
    </div>
  );
}

function CasePills({ cases, active, onSelect, labelOffset = 0 }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {cases.map((c, i) => (
        <button
          key={i}
          onClick={() => onSelect(i)}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
            active === i ? 'bg-inset text-fg ring-1 ring-line' : 'text-muted hover:bg-inset/60'
          }`}
        >
          {c.pass != null && <span className={`size-1.5 rounded-full ${c.pass ? 'bg-emerald-500' : 'bg-rose-500'}`} />}
          Case {i + 1 + labelOffset}
        </button>
      ))}
    </div>
  );
}

// A ListNodeCycle input is { values, pos }; show it the way the problem describes it.
const formatArg = (value, type) =>
  type === 'ListNodeCycle'
    ? `${formatValue(value.values)} ${value.pos < 0 ? '(no cycle)' : `(tail → index ${value.pos})`}`
    : formatValue(value);

function ArgFields({ problem, test }) {
  return problem.params.map((p, i) => <Field key={p.name} label={`${p.name} =`} value={formatArg(test.args[i], p.type)} />);
}

function Testcases({ problem }) {
  const [active, setActive] = useState(0);
  const samples = problem.tests.slice(0, SAMPLE_COUNT);
  const test = samples[active];
  return (
    <div className="space-y-4 p-4">
      <CasePills cases={samples} active={active} onSelect={setActive} />
      <div className="space-y-3">
        <ArgFields problem={problem} test={test} />
        <Field label="Expected" value={formatValue(test.expected)} />
      </div>
      <p className="text-xs text-faint">
        <strong>Run</strong> checks these {samples.length} samples. <strong>Submit</strong> also runs{' '}
        {problem.tests.length - samples.length} hidden test cases.
      </p>
    </div>
  );
}

function Result({ problem, running, result, highlight }) {
  const firstFail = result?.cases?.findIndex((c) => !c.pass) ?? -1;
  const [picked, setPicked] = useState(highlight?.index ?? null);

  if (running) {
    return (
      <div className="flex h-full min-h-32 items-center justify-center gap-2 text-sm text-muted">
        <LoaderCircle size={18} className="animate-spin text-violet-500" /> Running your code…
      </div>
    );
  }
  if (!result) {
    return (
      <EmptyState icon={Terminal} title="No results yet">
        Press <kbd>Run</kbd> to try the samples or <kbd>Submit</kbd> to run every test.
      </EmptyState>
    );
  }

  const tests = result.mode === 'run' ? problem.tests.slice(0, SAMPLE_COUNT) : problem.tests;
  // Default to the first failing case so the user sees what went wrong.
  const active = picked ?? Math.max(0, firstFail);
  const c = result.cases?.[active];
  const accepted = result.status === 'Accepted';

  return (
    <div className="space-y-4 p-4 animate-fade-in">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className={`text-xl font-bold ${STATUS_STYLE[result.status]}`}>{result.status}</h3>
        {result.total > 0 && result.cases?.length > 0 && (
          <span className="text-sm text-muted">
            {result.passed} / {result.total} testcases passed
          </span>
        )}
        {result.runtimeMs > 0 && <span className="text-sm text-faint">· {result.runtimeMs} ms</span>}
        {accepted && result.mode === 'run' && (
          <span className="text-xs text-muted">Samples pass — now try Submit to run the hidden tests.</span>
        )}
      </div>

      {result.error && (!c || !c.error) && (
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-rose-500/30 bg-rose-500/5 px-3 py-2 font-mono text-[13px] text-rose-500">
          {result.error}
        </pre>
      )}

      {result.logs?.length > 0 && <Field label="Stdout (top-level)" value={result.logs.join('\n')} />}

      {result.cases?.length > 0 && (
        <>
          <CasePills cases={result.cases} active={active} onSelect={setPicked} />
          {c && (
            <div
              className={`space-y-3 rounded-xl transition-shadow ${
                highlight && highlight.index === active ? 'p-2 ring-2 ring-violet-500/60 animate-pop' : ''
              }`}
            >
              {active >= SAMPLE_COUNT && <p className="text-xs font-medium text-amber-500">Hidden test case</p>}
              <ArgFields problem={problem} test={tests[active]} />
              {c.error ? (
                <Field label="Error" value={c.error} tone="bad" />
              ) : (
                <Field label="Output" value={c.output} tone={c.pass ? 'good' : 'bad'} />
              )}
              <Field label="Expected" value={c.expected} />
              {c.logs?.length > 0 && <Field label="Stdout" value={c.logs.join('\n')} />}
              {problem.compare !== 'exact' && (
                <p className="text-xs text-faint">The order of elements in your answer doesn't matter for this problem.</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

const REVIEW_ICON = {
  good: { icon: CircleCheck, cls: 'text-emerald-500 bg-emerald-500/10' },
  warn: { icon: TriangleAlert, cls: 'text-amber-500 bg-amber-500/10' },
  info: { icon: Info, cls: 'text-sky-500 bg-sky-500/10' },
};

function Review({ review }) {
  if (!review) {
    return (
      <EmptyState icon={Sparkles} title="Run your code to get a review">
        The coach inspects your solution's structure — loop nesting, data structures, recursion and style — and
        estimates its time complexity.
      </EmptyState>
    );
  }
  return (
    <div className="space-y-2 p-4 animate-fade-in">
      {review.items.map((item, i) => {
        const { icon: Icon, cls } = REVIEW_ICON[item.kind];
        return (
          <div key={i} className="flex gap-3 rounded-xl border border-line p-3 animate-slide-up" style={{ animationDelay: `${i * 40}ms` }}>
            <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${cls}`}>
              <Icon size={15} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="mt-0.5 text-sm text-muted">{item.detail}</p>
            </div>
          </div>
        );
      })}
      <p className="flex items-center gap-1.5 pt-1 text-xs text-faint">
        <CircleAlert size={12} /> Heuristic analysis of code structure — the test results decide correctness.
      </p>
    </div>
  );
}
