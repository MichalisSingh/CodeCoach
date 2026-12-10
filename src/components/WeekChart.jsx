import { useState } from 'react';
import { addDays, dateKey, parseKey } from '../lib/dates';

const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Single-series bar chart of submissions over the last 7 days. Neutral bars with the accent
// on today only (no legend needed — the card title names it), 4px rounded tops on a shared
// baseline, a hover tooltip per bar, a direct label on today, and a text summary for screen readers.
export function WeekChart({ activity, goal }) {
  const today = dateKey();
  const days = Array.from({ length: 7 }, (_, i) => {
    const key = addDays(today, i - 6);
    return { key, count: activity[key] ?? 0, label: DAY[parseKey(key).getDay()], isToday: key === today };
  });
  const max = Math.max(goal ?? 0, ...days.map((d) => d.count), 1);
  const [hover, setHover] = useState(null);
  const total = days.reduce((n, d) => n + d.count, 0);

  return (
    <figure>
      <div className="relative flex h-28 items-end gap-2 border-b border-line" onMouseLeave={() => setHover(null)}>
        {goal > 0 && (
          <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-faint/60" style={{ bottom: `${(goal / max) * 100}%` }}>
            <span className="absolute -top-5 right-0 font-mono text-xs text-faint">daily goal</span>
          </div>
        )}
        {days.map((d, i) => (
          <div
            key={d.key}
            className="relative flex h-full flex-1 items-end justify-center"
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            tabIndex={0}
            aria-label={`${d.label}: ${d.count} submissions`}
          >
            {(d.isToday || hover === i) && d.count > 0 && (
              <span className="absolute font-mono text-xs tabular-nums text-fg" style={{ bottom: `calc(${(d.count / max) * 100}% + 4px)` }}>
                {d.count}
              </span>
            )}
            <div
              className={`w-full max-w-8 rounded-t-[4px] transition-colors duration-150 ${
                d.isToday ? 'bg-accent' : hover === i ? 'bg-faint/70' : 'bg-faint/40'
              }`}
              style={{ height: d.count ? `${(d.count / max) * 100}%` : '2px' }}
            />
            {hover === i && (
              <div className="pointer-events-none absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-lg border border-line bg-panel px-2 py-1 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.12)] animate-fade-in">
                {parseKey(d.key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                <span className="ml-1.5 font-mono">{d.count}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-2">
        {days.map((d) => (
          <span key={d.key} className={`flex-1 text-center font-mono text-xs ${d.isToday ? 'text-fg' : 'text-faint'}`}>
            {d.isToday ? 'Today' : d.label}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">
        {total} submissions in the last 7 days: {days.map((d) => `${d.label} ${d.count}`).join(', ')}.
      </figcaption>
    </figure>
  );
}
