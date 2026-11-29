const SEGMENTS = [
  { key: 'Easy', color: 'stroke-emerald-500', text: 'text-emerald-500' },
  { key: 'Medium', color: 'stroke-amber-500', text: 'text-amber-500' },
  { key: 'Hard', color: 'stroke-rose-500', text: 'text-rose-500' },
];

// Ring split into three arcs sized by how many problems of each difficulty exist;
// each arc fills in proportion to the problems solved at that difficulty.
export function DifficultyRing({ byDifficulty, solved, total }) {
  const r = 52;
  const C = 2 * Math.PI * r;
  const gap = 6;
  // Precompute each arc's length and start offset.
  const arcs = SEGMENTS.reduce((acc, seg) => {
    const { total: t, solved: s } = byDifficulty[seg.key];
    const len = (t / total) * C - gap;
    const offset = acc.length ? acc.at(-1).offset + acc.at(-1).len + gap : 0;
    return [...acc, { ...seg, len, offset, filled: t ? (s / t) * len : 0 }];
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative size-36 shrink-0">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90">
          {arcs.map(({ key, color, len, offset, filled }) => (
              <g key={key}>
                <circle cx="60" cy="60" r={r} fill="none" strokeWidth="9" strokeLinecap="round"
                  className="stroke-inset" strokeDasharray={`${Math.max(0, len)} ${C}`} strokeDashoffset={-offset} />
                {filled > 0 && (
                  <circle cx="60" cy="60" r={r} fill="none" strokeWidth="9" strokeLinecap="round"
                    className={`${color} transition-[stroke-dasharray] duration-700`} strokeDasharray={`${filled} ${C}`} strokeDashoffset={-offset} />
                )}
              </g>
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tabular-nums">{solved}</span>
          <span className="text-xs text-muted">of {total} solved</span>
        </div>
      </div>
      <div className="min-w-32 flex-1 space-y-3">
        {SEGMENTS.map(({ key, text }) => {
          const { solved: s, total: t } = byDifficulty[key];
          return (
            <div key={key} className="flex items-center justify-between rounded-lg bg-inset px-3 py-2">
              <span className={`text-sm font-medium ${text}`}>{key}</span>
              <span className="text-sm tabular-nums">
                <strong>{s}</strong>
                <span className="text-faint">/{t}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
