import { useMemo, useState } from 'react';
import { Activity, ArrowLeftRight, Shuffle } from 'lucide-react';
import { useProgress } from '../../context/progress';
import { PRESETS, SORTING_ALGORITHMS, parseCustomInput } from '../../visualizer/sorting';
import { Button, Card } from '../ui';
import { Narration, PlayerControls, Pseudocode } from './Player';
import { SPEEDS, usePlayer } from '../../visualizer/usePlayer';
import { STATE_COLORS, STATE_LABELS } from './palette';

export function SortingVisualizer() {
  const [algoId, setAlgoId] = useState('bubble');
  const [size, setSize] = useState(14);
  const [preset, setPreset] = useState('random');
  const [values, setValues] = useState(() => PRESETS[0].make(14));
  const [custom, setCustom] = useState('');
  const [customError, setCustomError] = useState('');
  const [speed, setSpeed] = useState(2);
  const [nonce, setNonce] = useState(0);

  const algo = SORTING_ALGORITHMS.find((a) => a.id === algoId);
  const frames = useMemo(() => algo.run(values), [algo, values]);
  const player = usePlayer(frames.length, speed, `${algoId}-${nonce}`);
  const frame = frames[Math.min(player.index, frames.length - 1)];

  const regenerate = (presetId = preset, n = size) => {
    setPreset(presetId);
    setValues(PRESETS.find((p) => p.id === presetId).make(n));
    setNonce((x) => x + 1);
  };

  const applyCustom = () => {
    const { values: parsed, error } = parseCustomInput(custom);
    if (error) return setCustomError(error);
    setCustomError('');
    setPreset('custom');
    setSize(parsed.length);
    setValues(parsed);
    setNonce((x) => x + 1);
  };

  return (
    <div className="space-y-5">
      {/* Algorithm picker */}
      <div className="flex flex-wrap gap-2">
        {SORTING_ALGORITHMS.map((a) => (
          <button
            key={a.id}
            onClick={() => setAlgoId(a.id)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all ${
              a.id === algoId
                ? 'border-violet-500 bg-violet-500 text-white shadow-md shadow-violet-500/25'
                : 'border-line bg-panel text-muted hover:border-violet-500/50 hover:text-fg'
            }`}
          >
            {a.name}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_22rem] [&>*]:min-w-0">
        <SortingStage algo={algo} frame={frame} player={player} speed={speed} onSpeed={setSpeed} onShuffle={() => regenerate()} />

        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="text-sm font-semibold">{algo.name}</h3>
            <p className="mt-1.5 text-sm text-muted">{algo.summary}</p>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {[
                ['Best', algo.complexity.best],
                ['Average', algo.complexity.average],
                ['Worst', algo.complexity.worst],
                ['Space', algo.complexity.space],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-inset px-3 py-2">
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd className="font-mono font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted">
              {algo.stable ? '✓ Stable' : '✗ Not stable'} — {algo.stable ? 'equal values keep their original order.' : 'equal values may be reordered.'}
            </p>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-semibold">Input</h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => regenerate(p.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    preset === p.id ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300' : 'bg-inset text-muted hover:text-fg'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <label className="mt-4 block text-xs text-muted">
              Size: <span className="font-mono text-fg">{size}</span>
              <input
                type="range"
                min={4}
                max={40}
                value={size}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setSize(n);
                  regenerate(preset === 'custom' ? 'random' : preset, n);
                }}
                className="mt-1 w-full accent-violet-500"
              />
            </label>
            <div className="mt-3">
              <label htmlFor="custom-input" className="text-xs text-muted">
                Your own numbers
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="custom-input"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && applyCustom()}
                  placeholder="e.g. 5, 2, 9, 1, 7"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-inset px-3 font-mono text-sm outline-none focus:border-violet-500"
                />
                <Button size="md" onClick={applyCustom}>
                  Apply
                </Button>
              </div>
              {customError && <p className="mt-1 text-xs text-rose-500">{customError}</p>}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="mb-3 text-sm font-semibold">Pseudocode</h3>
            <Pseudocode lines={algo.pseudocode} active={frame.line} />
          </Card>
        </div>
      </div>
    </div>
  );
}

function SortingStage({ algo, frame, player, speed, onSpeed, onShuffle }) {
  const { state } = useProgress();
  const mode = state.settings.theme === 'dark' ? 'dark' : 'light';
  const [hover, setHover] = useState(null);

  const n = frame.items.length;
  const max = Math.max(...frame.items.map((x) => x.value), 1);
  // Position of each stable item id → index, so bars glide when they move.
  const position = new Map(frame.items.map((it, idx) => [it.id, idx]));
  const byId = [...frame.items].sort((a, b) => a.id - b.id);
  const slot = 100 / n;
  const duration = Math.min(220, SPEEDS[speed].ms * 0.85);
  const showValues = n <= 20;

  return (
    <Card className="flex flex-col gap-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <span className="flex items-center gap-1.5 text-muted">
          <Activity size={14} className="text-faint" /> Comparisons
          <strong className="font-mono tabular-nums text-fg">{frame.comparisons}</strong>
        </span>
        <span className="flex items-center gap-1.5 text-muted">
          <ArrowLeftRight size={14} className="text-faint" /> {algo.id === 'merge' ? 'Writes' : 'Swaps'}
          <strong className="font-mono tabular-nums text-fg">{frame.writes}</strong>
        </span>
        <button onClick={onShuffle} className="ml-auto flex items-center gap-1.5 text-xs font-medium text-violet-500 hover:underline">
          <Shuffle size={13} /> Shuffle
        </button>
      </div>

      {/* Bars */}
      <div className="relative">
        <div className="relative h-64 sm:h-72" onMouseLeave={() => setHover(null)}>
          {frame.range && (
            <div
              className="absolute inset-y-0 rounded-md bg-violet-500/[0.07] ring-1 ring-inset ring-violet-500/20 transition-all duration-200"
              style={{ left: `${frame.range[0] * slot}%`, width: `${(frame.range[1] - frame.range[0] + 1) * slot}%` }}
            />
          )}
          {byId.map((item) => {
            const idx = position.get(item.id);
            const st = frame.states[idx] ?? 'default';
            const h = Math.max(3, (item.value / max) * 92);
            return (
              <div
                key={item.id}
                className="absolute bottom-0 flex flex-col items-center justify-end"
                style={{ left: `${idx * slot}%`, width: `${slot}%`, height: '100%', transition: `left ${duration}ms ease-in-out` }}
                onMouseEnter={() => setHover(idx)}
              >
                {showValues && (
                  <span className="mb-1 font-mono text-[10px] tabular-nums text-muted">{item.value}</span>
                )}
                <div
                  className="w-[calc(100%-2px)] rounded-t-[4px]"
                  style={{
                    height: `${h}%`,
                    background: STATE_COLORS[st][mode],
                    transition: `background-color 120ms, height ${duration}ms`,
                    outline: hover === idx ? '2px solid var(--cc-fg)' : 'none',
                    outlineOffset: 1,
                  }}
                />
              </div>
            );
          })}
          {hover != null && frame.items[hover] && (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-panel px-2.5 py-1.5 text-xs shadow-lg"
              style={{ left: `${(hover + 0.5) * slot}%`, top: 0 }}
            >
              <span className="font-mono">a[{hover}] = {frame.items[hover].value}</span>
              {frame.states[hover] && <span className="ml-2 text-muted">{STATE_LABELS[frame.states[hover]]}</span>}
            </div>
          )}
        </div>
        {/* Baseline + pointer labels (secondary encoding for every coloured state) */}
        <div className="h-px bg-line" />
        <div className="relative h-5">
          {frame.items.map((_, idx) => {
            const label = frame.pointers[idx] ?? (frame.states[idx] === 'sorted' ? '✓' : null);
            if (!label) return null;
            return (
              <span
                key={idx}
                className={`absolute top-1 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] font-semibold ${label === '✓' ? 'text-faint' : 'text-fg'}`}
                style={{ left: `${(idx + 0.5) * slot}%` }}
              >
                {label}
              </span>
            );
          })}
        </div>
      </div>

      <Legend mode={mode} />
      <Narration>{frame.message}</Narration>
      <PlayerControls player={player} speed={speed} onSpeed={onSpeed} />
      <p className="overflow-x-auto whitespace-nowrap font-mono text-xs text-faint" aria-label="Current array">
        [{frame.items.map((x) => x.value).join(', ')}]
      </p>
    </Card>
  );
}

export function Legend({ mode, states = ['compare', 'swap', 'pivot', 'sorted'] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      {states.map((s) => (
        <span key={s} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: STATE_COLORS[s][mode] }} />
          {STATE_LABELS[s]}
        </span>
      ))}
    </div>
  );
}
