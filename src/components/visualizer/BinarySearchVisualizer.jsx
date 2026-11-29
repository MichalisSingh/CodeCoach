import { useMemo, useState } from 'react';
import { Search, Shuffle } from 'lucide-react';
import { useProgress } from '../../context/progress';
import { Button, Card } from '../ui';
import { Narration, PlayerControls, Pseudocode } from './Player';
import { usePlayer } from '../../visualizer/usePlayer';
import { Legend } from './SortingVisualizer';
import { STATE_COLORS } from './palette';

const PSEUDO = [
  'lo = 0, hi = n − 1',
  'while lo ≤ hi:',
  '  mid = ⌊(lo + hi) / 2⌋',
  '  if a[mid] == target: return mid',
  '  if a[mid] < target: lo = mid + 1',
  '  else: hi = mid − 1',
  'return −1  // not found',
];

function makeArray(n) {
  const set = new Set();
  while (set.size < n) set.add(1 + Math.floor(Math.random() * 99));
  return [...set].sort((a, b) => a - b);
}

function searchFrames(arr, target) {
  const frames = [];
  let lo = 0;
  let hi = arr.length - 1;
  let comparisons = 0;
  const snap = (line, message, extra = {}) => frames.push({ lo, hi, mid: null, found: null, line, message, comparisons, ...extra });
  snap(0, `Search for ${target}. The whole array [0…${hi}] is still possible.`);
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    snap(2, `mid = ⌊(${lo} + ${hi}) / 2⌋ = ${mid}. Check a[${mid}] = ${arr[mid]}.`, { mid });
    comparisons++;
    if (arr[mid] === target) {
      snap(3, `Found ${target} at index ${mid} after ${comparisons} comparison${comparisons === 1 ? '' : 's'}. A linear scan would need ${mid + 1}.`, { mid, found: mid });
      return frames;
    }
    if (arr[mid] < target) {
      lo = mid + 1;
      snap(4, `${arr[mid]} < ${target}, so the target can only be on the right. Discard [${frames.at(-1).lo}…${mid}].`, { mid });
    } else {
      hi = mid - 1;
      snap(5, `${arr[mid]} > ${target}, so the target can only be on the left. Discard [${mid}…${frames.at(-1).hi}].`, { mid });
    }
  }
  snap(6, `lo > hi — the range is empty, so ${target} is not in the array (${comparisons} comparisons, vs ${arr.length} for a linear scan).`, { found: -1 });
  return frames;
}

export function BinarySearchVisualizer() {
  const { state } = useProgress();
  const mode = state.settings.theme === 'dark' ? 'dark' : 'light';
  const [size, setSize] = useState(16);
  const [arr, setArr] = useState(() => makeArray(16));
  const [target, setTarget] = useState(() => arr[Math.floor(arr.length * 0.7)]);
  const [draft, setDraft] = useState(String(target));
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);

  const frames = useMemo(() => searchFrames(arr, target), [arr, target]);
  const player = usePlayer(frames.length, speed, `${run}`);
  const f = frames[Math.min(player.index, frames.length - 1)];

  const newArray = (n = size) => {
    const a = makeArray(n);
    const t = a[Math.floor(Math.random() * n)];
    setArr(a);
    setTarget(t);
    setDraft(String(t));
    setRun((r) => r + 1);
  };
  const applyTarget = () => {
    const t = Number(draft);
    if (!Number.isFinite(t)) return;
    setTarget(t);
    setRun((r) => r + 1);
  };

  const maxSteps = Math.floor(Math.log2(arr.length)) + 1;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_22rem] [&>*]:min-w-0">
      <Card className="flex flex-col gap-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs text-muted">
            Target
            <div className="mt-1 flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value.replace(/[^\d-]/g, ''))}
                onKeyDown={(e) => e.key === 'Enter' && applyTarget()}
                className="h-9 w-20 rounded-lg border border-line bg-inset px-3 font-mono text-sm text-fg outline-none focus:border-violet-500"
              />
              <Button onClick={applyTarget}>
                <Search size={14} /> Search
              </Button>
            </div>
          </label>
          <label className="text-xs text-muted">
            Size: <span className="font-mono text-fg">{size}</span>
            <input
              type="range"
              min={5}
              max={31}
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                newArray(Number(e.target.value));
              }}
              className="mt-2 block w-36 accent-violet-500"
            />
          </label>
          <Button variant="ghost" onClick={() => newArray()}>
            <Shuffle size={14} /> New array
          </Button>
          <span className="ml-auto text-sm text-muted">
            Comparisons <strong className="font-mono text-fg">{f.comparisons}</strong>
            <span className="text-faint"> / at most {maxSteps}</span>
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max gap-1.5 pt-6">
            {arr.map((v, i) => {
              const inRange = i >= f.lo && i <= f.hi && f.found !== -1;
              const isMid = i === f.mid;
              const isFound = i === f.found;
              const st = isFound ? 'sorted' : isMid ? 'compare' : null;
              const ptr = [i === f.lo && f.found == null && 'lo', isMid && 'mid', i === f.hi && f.found == null && 'hi'].filter(Boolean).join(' ');
              return (
                <div key={i} className="flex w-10 flex-col items-center gap-1">
                  <span className="h-4 font-mono text-[10px] font-semibold text-fg">{ptr}</span>
                  <div
                    className={`grid size-10 place-items-center rounded-lg border font-mono text-sm font-semibold transition-all duration-300 ${
                      st ? 'scale-110 border-transparent text-white shadow-lg' : inRange ? 'border-line bg-inset' : 'border-dashed border-line text-faint opacity-40'
                    }`}
                    style={st ? { background: STATE_COLORS[st][mode] } : undefined}
                    title={`a[${i}] = ${v}`}
                  >
                    {v}
                  </div>
                  <span className="font-mono text-[10px] text-faint">{i}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <Legend mode={mode} states={['compare', 'sorted']} />
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm border border-dashed border-faint" /> Eliminated
          </span>
        </div>
        <Narration>{f.message}</Narration>
        <PlayerControls player={player} speed={speed} onSpeed={setSpeed} />
      </Card>

      <div className="space-y-5">
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Binary Search</h3>
          <p className="mt-1.5 text-sm text-muted">
            On a <strong className="text-fg">sorted</strong> array, each comparison with the middle element rules out half
            of what's left. That's why {arr.length} elements need at most {maxSteps} checks — and a million need only 20.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg bg-inset px-3 py-2">
              <p className="text-xs text-muted">Time</p>
              <p className="font-mono font-semibold">O(log n)</p>
            </div>
            <div className="rounded-lg bg-inset px-3 py-2">
              <p className="text-xs text-muted">Space</p>
              <p className="font-mono font-semibold">O(1)</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="mb-3 text-sm font-semibold">Pseudocode</h3>
          <Pseudocode lines={PSEUDO} active={f.line} />
        </Card>
      </div>
    </div>
  );
}
