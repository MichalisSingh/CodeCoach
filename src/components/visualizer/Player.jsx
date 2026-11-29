import { Pause, Play, RotateCcw, SkipBack, SkipForward, StepBack, StepForward } from 'lucide-react';
import { SPEEDS } from '../../visualizer/usePlayer';

const iconBtn =
  'grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-inset hover:text-fg disabled:pointer-events-none disabled:opacity-40';

export function PlayerControls({ player, speed, onSpeed, onShuffle }) {
  const { index, total, isPlaying, atEnd } = player;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="flex items-center gap-0.5">
        <button className={iconBtn} onClick={() => player.seek(0)} disabled={index === 0} aria-label="Go to start" title="Start">
          <SkipBack size={16} />
        </button>
        <button className={iconBtn} onClick={() => player.step(-1)} disabled={index === 0} aria-label="Step back" title="Step back (←)">
          <StepBack size={16} />
        </button>
        <button
          onClick={player.toggle}
          className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110"
          aria-label={isPlaying ? 'Pause' : atEnd ? 'Replay' : 'Play'}
          title={isPlaying ? 'Pause (space)' : 'Play (space)'}
        >
          {isPlaying ? <Pause size={18} /> : atEnd ? <RotateCcw size={18} /> : <Play size={18} className="translate-x-px" />}
        </button>
        <button className={iconBtn} onClick={() => player.step(1)} disabled={atEnd} aria-label="Step forward" title="Step forward (→)">
          <StepForward size={16} />
        </button>
        <button className={iconBtn} onClick={() => player.seek(total - 1)} disabled={atEnd} aria-label="Go to end" title="End">
          <SkipForward size={16} />
        </button>
      </div>

      <input
        type="range"
        min={0}
        max={total - 1}
        value={index}
        onChange={(e) => player.seek(Number(e.target.value))}
        className="min-w-32 flex-1 accent-violet-500"
        aria-label="Scrub through steps"
      />
      <span className="w-24 text-right font-mono text-xs tabular-nums text-muted">
        {index + 1} / {total}
      </span>

      <div className="flex items-center gap-1 rounded-lg bg-inset p-0.5" role="group" aria-label="Speed">
        {SPEEDS.map((s, i) => (
          <button
            key={s.label}
            onClick={() => onSpeed(i)}
            className={`rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
              speed === i ? 'bg-panel text-fg shadow-sm' : 'text-muted hover:text-fg'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      {onShuffle && (
        <button className={iconBtn} onClick={onShuffle} title="New random input" aria-label="New random input">
          <RotateCcw size={16} />
        </button>
      )}
    </div>
  );
}

export function Pseudocode({ lines, active }) {
  return (
    <ol className="space-y-0.5 font-mono text-[12.5px]">
      {lines.map((line, i) => (
        <li
          key={i}
          className={`flex gap-3 rounded-md px-2 py-1 transition-colors duration-150 ${
            i === active ? 'bg-violet-500/15 text-fg' : 'text-muted'
          }`}
        >
          <span className="w-4 shrink-0 select-none text-right text-faint">{i + 1}</span>
          <span className="min-w-0 whitespace-pre-wrap break-words [text-indent:0]">{line}</span>
        </li>
      ))}
    </ol>
  );
}

export function Narration({ children }) {
  return (
    <div className="flex min-h-12 items-center rounded-xl border border-violet-500/20 bg-violet-500/5 px-4 py-2.5 text-sm" aria-live="polite">
      {children}
    </div>
  );
}
