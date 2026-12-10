import { useEffect, useRef } from 'react';
import { addDays, dateKey, parseKey } from '../lib/dates';

const WEEKS = 52;
// One hue, rising intensity: the accent is the only color in the chart.
const LEVELS = ['bg-inset', 'bg-accent/25', 'bg-accent/45', 'bg-accent/70', 'bg-accent'];
const level = (n) => (n <= 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function Heatmap({ activity }) {
  // On narrow cards the year scrolls sideways; start at the newest weeks.
  const scroller = useRef(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);
  const today = dateKey();
  const todayDow = parseKey(today).getDay();
  // Start on the Sunday WEEKS-1 weeks ago so the last column is the current week.
  const start = addDays(today, -todayDow - (WEEKS - 1) * 7);

  const weeks = [];
  for (let w = 0; w < WEEKS; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const key = addDays(start, w * 7 + d);
      days.push({ key, count: activity[key] ?? 0, future: key > today });
    }
    weeks.push(days);
  }

  const total = weeks.flat().reduce((n, d) => n + d.count, 0);
  const activeDays = weeks.flat().filter((d) => d.count > 0).length;

  return (
    <div>
      <div ref={scroller} className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full flex-col gap-1 pr-6">
          <div className="flex gap-1 pl-9 font-mono text-xs text-faint">
            {weeks.map((days, i) => {
              const first = parseKey(days[0].key);
              const showMonth = i === 0 || first.getDate() <= 7;
              return (
                <span key={i} className="w-3 shrink-0 overflow-visible whitespace-nowrap">
                  {showMonth ? MONTHS[first.getMonth()] : ''}
                </span>
              );
            })}
          </div>
          <div className="flex gap-1">
            <div className="sticky left-0 z-10 flex w-8 shrink-0 flex-col gap-1 bg-panel font-mono text-xs leading-3 text-faint">
              {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((l, i) => (
                <span key={i} className="h-3">
                  {l}
                </span>
              ))}
            </div>
            {weeks.map((days, i) => (
              <div key={i} className="flex flex-col gap-1">
                {days.map((d) => (
                  <div
                    key={d.key}
                    title={d.future ? '' : `${d.count} submission${d.count === 1 ? '' : 's'} on ${parseKey(d.key).toDateString()}`}
                    className={`size-3 rounded-[3px] ${
                      d.future ? 'opacity-0' : LEVELS[level(d.count)]
                    } ${d.key === today ? 'ring-1 ring-fg/50 ring-offset-1 ring-offset-panel' : ''}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          <span className="font-mono tabular-nums text-fg">{total}</span> submissions · <span className="font-mono tabular-nums text-fg">{activeDays}</span> active days in the past year
        </span>
        <span className="flex items-center gap-1">
          Less
          {LEVELS.map((c, i) => (
            <span key={i} className={`size-3 rounded-[3px] ${c}`} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
