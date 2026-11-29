import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Timer } from 'lucide-react';
import { useProgress } from '../../context/progress';
import { formatDuration } from '../../lib/dates';

// Session timer that pauses while the tab is hidden. Elapsed time is added to the
// problem's total time spent every 15s and when leaving the problem.
export function Stopwatch({ problemId }) {
  const { addTime } = useProgress();
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const unsaved = useRef(0);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setSeconds((s) => s + 1);
      unsaved.current += 1;
      if (unsaved.current >= 15) {
        addTime(problemId, unsaved.current);
        unsaved.current = 0;
      }
    }, 1000);
    return () => clearInterval(id);
  }, [paused, problemId, addTime]);

  useEffect(
    () => () => {
      if (unsaved.current) addTime(problemId, unsaved.current);
      unsaved.current = 0;
    },
    [problemId, addTime],
  );

  const overTarget = seconds > 30 * 60;
  return (
    <button
      onClick={() => setPaused((p) => !p)}
      title={paused ? 'Resume timer' : 'Pause timer (interviews usually allow ~30 min per problem)'}
      className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 font-mono text-sm tabular-nums transition-colors hover:bg-inset ${
        overTarget ? 'text-amber-500' : 'text-muted'
      }`}
    >
      {paused ? <Play size={14} /> : <Timer size={14} />}
      <span className={paused ? 'opacity-60' : ''}>{formatDuration(seconds)}</span>
      {paused && <Pause size={12} className="opacity-60" />}
    </button>
  );
}
