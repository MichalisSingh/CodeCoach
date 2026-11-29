import { useEffect, useState } from 'react';
import { Pause, Plus, Search, Shuffle, Trash2, Waypoints } from 'lucide-react';
import { useProgress } from '../../context/progress';
import { Button, Card } from '../ui';
import { Narration } from './Player';
import { SPEEDS } from '../../visualizer/usePlayer';
import { STATE_COLORS } from './palette';

// Immutable-ish BST: { nodes: { [id]: { id, value, left, right } }, root }
const empty = () => ({ nodes: {}, root: null, nextId: 1 });

function insertValue(tree, value) {
  const nodes = { ...tree.nodes };
  const id = tree.nextId;
  const node = { id, value, left: null, right: null };
  if (tree.root == null) return { nodes: { [id]: node }, root: id, nextId: id + 1 };
  let cur = tree.root;
  for (;;) {
    const n = nodes[cur];
    const side = value < n.value ? 'left' : 'right';
    if (n[side] == null) {
      nodes[cur] = { ...n, [side]: id };
      nodes[id] = node;
      return { nodes, root: tree.root, nextId: id + 1 };
    }
    cur = n[side];
  }
}

const contains = (tree, value) => Object.values(tree.nodes).some((n) => n.value === value);

function pathSteps(tree, value, verb) {
  const steps = [];
  let cur = tree.root;
  while (cur != null) {
    const n = tree.nodes[cur];
    if (n.value === value) {
      steps.push({ active: cur, state: 'sorted', message: `${value} = ${n.value} — found it!` });
      return { steps, found: true };
    }
    const left = value < n.value;
    steps.push({ active: cur, state: 'compare', message: `${value} ${left ? '<' : '>'} ${n.value} → go ${left ? 'left' : 'right'}.` });
    cur = left ? n.left : n.right;
  }
  steps.push({
    active: null,
    state: null,
    message: verb === 'insert' ? `Reached an empty spot — insert ${value} here.` : `Reached an empty spot — ${value} is not in the tree.`,
  });
  return { steps, found: false };
}

function traversal(tree, order) {
  const out = [];
  const rec = (id) => {
    if (id == null) return;
    const n = tree.nodes[id];
    if (order === 'pre') out.push(id);
    rec(n.left);
    if (order === 'in') out.push(id);
    rec(n.right);
    if (order === 'post') out.push(id);
  };
  if (order === 'level') {
    const q = tree.root != null ? [tree.root] : [];
    while (q.length) {
      const id = q.shift();
      out.push(id);
      const n = tree.nodes[id];
      if (n.left != null) q.push(n.left);
      if (n.right != null) q.push(n.right);
    }
  } else rec(tree.root);
  return out;
}

// Layout: x from in-order rank, y from depth.
function layout(tree) {
  const pos = {};
  let rank = 0;
  let height = 0;
  const rec = (id, depth) => {
    if (id == null) return;
    const n = tree.nodes[id];
    rec(n.left, depth + 1);
    pos[id] = { x: rank++, y: depth };
    height = Math.max(height, depth + 1);
    rec(n.right, depth + 1);
  };
  rec(tree.root, 0);
  return { pos, count: rank, height };
}

const TRAVERSALS = [
  { id: 'in', label: 'In-order', note: 'left → node → right. On a BST this visits values in sorted order!' },
  { id: 'pre', label: 'Pre-order', note: 'node → left → right. Useful for copying/serialising a tree.' },
  { id: 'post', label: 'Post-order', note: 'left → right → node. Children before parents — e.g. deleting a tree.' },
  { id: 'level', label: 'Level-order', note: 'Breadth-first, level by level, using a queue.' },
];

const fromValues = (vals) => vals.reduce((t, v) => insertValue(t, v), empty());
const randomValues = (n) => {
  const s = new Set();
  while (s.size < n) s.add(1 + Math.floor(Math.random() * 99));
  return [...s];
};

export function BstVisualizer() {
  const { state } = useProgress();
  const mode = state.settings.theme === 'dark' ? 'dark' : 'light';
  const [tree, setTree] = useState(() => fromValues([50, 30, 70, 20, 40, 60, 80, 35]));
  const [draft, setDraft] = useState('');
  const [anim, setAnim] = useState(null); // { steps, i, onDone? , visited: [] , output: [] }
  const [message, setMessage] = useState('Insert, search, or run a traversal to see the tree in action.');
  const [speed, setSpeed] = useState(1);

  const busy = anim != null;
  const step = anim?.steps[anim.i];

  // Advance the current animation.
  useEffect(() => {
    if (!anim) return;
    const t = setTimeout(() => {
      if (anim.i + 1 < anim.steps.length) setAnim({ ...anim, i: anim.i + 1 });
      else {
        anim.onDone?.();
        setAnim(null);
      }
    }, SPEEDS[speed].ms * 2.2);
    return () => clearTimeout(t);
  }, [anim, speed]);

  // Keep narration in sync with the current step.
  const shownMessage = step?.message ?? message;

  const parseDraft = () => {
    const v = draft.trim() === '' ? Math.floor(Math.random() * 99) + 1 : Number(draft);
    return Number.isFinite(v) ? Math.round(v) : null;
  };

  const insert = () => {
    const v = parseDraft();
    if (v == null) return;
    if (contains(tree, v)) return setMessage(`${v} is already in the tree — this BST stores unique values.`);
    if (Object.keys(tree.nodes).length >= 31) return setMessage('The tree is full for this demo (31 nodes). Clear it to start again.');
    setDraft('');
    const { steps } = pathSteps(tree, v, 'insert');
    setAnim({
      steps,
      i: 0,
      onDone: () => {
        setTree((t) => insertValue(t, v));
        setMessage(`Inserted ${v}. Insert cost = the depth of the path: O(h).`);
      },
    });
  };

  const search = () => {
    const v = parseDraft();
    if (v == null) return;
    const { steps, found } = pathSteps(tree, v, 'search');
    setAnim({ steps, i: 0, onDone: () => setMessage(found ? `Found ${v} in ${steps.length} step${steps.length === 1 ? '' : 's'}.` : `${v} is not in the tree.`) });
  };

  const traverse = (order) => {
    const ids = traversal(tree, order);
    if (!ids.length) return setMessage('The tree is empty.');
    const info = TRAVERSALS.find((t) => t.id === order);
    const steps = ids.map((id, k) => ({
      active: id,
      state: 'compare',
      visited: ids.slice(0, k + 1),
      message: `${info.label}: visit ${tree.nodes[id].value}.`,
    }));
    const output = ids.map((id) => tree.nodes[id].value).join(', ');
    setAnim({ steps, i: 0, onDone: () => setMessage(`${info.label} → [${output}]. ${info.note}`) });
  };

  const { pos, count, height } = layout(tree);
  const W = Math.max(count, 1) * 56 + 24;
  const H = Math.max(height, 1) * 72 + 24;
  const px = (id) => 12 + pos[id].x * 56 + 28;
  const py = (id) => 12 + pos[id].y * 72 + 26;
  const visited = new Set(step?.visited ?? []);
  const visitedOrder = step?.visited?.map((id) => tree.nodes[id].value);

  const nodeFill = (id) => {
    if (step?.active === id) return STATE_COLORS[step.state ?? 'compare'][mode];
    if (visited.has(id)) return STATE_COLORS.pivot[mode];
    return null;
  };

  const balancedHeight = Math.ceil(Math.log2(count + 1));

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_22rem] [&>*]:min-w-0">
      <Card className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/[^\d-]/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && !busy && insert()}
            placeholder="value"
            className="h-9 w-24 rounded-lg border border-line bg-inset px-3 font-mono text-sm outline-none focus:border-violet-500"
            aria-label="Value"
          />
          <Button variant="primary" onClick={insert} disabled={busy}>
            <Plus size={14} /> Insert
          </Button>
          <Button onClick={search} disabled={busy}>
            <Search size={14} /> Search
          </Button>
          <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
          <Button variant="ghost" onClick={() => { setTree(fromValues(randomValues(10))); setMessage('A random tree of 10 values.'); }} disabled={busy}>
            <Shuffle size={14} /> Random
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setTree(fromValues([10, 20, 30, 40, 50, 60, 70]));
              setMessage('Inserting values in sorted order creates a "stick" — every operation degrades to O(n). This is why balanced trees (AVL, red-black) exist.');
            }}
            disabled={busy}
          >
            Worst case
          </Button>
          <Button variant="ghost" onClick={() => { setTree(empty()); setMessage('Cleared.'); }} disabled={busy} aria-label="Clear tree">
            <Trash2 size={14} />
          </Button>
          {busy && (
            <Button variant="ghost" onClick={() => setAnim(null)}>
              <Pause size={14} /> Stop
            </Button>
          )}
        </div>

        <div className="overflow-x-auto rounded-xl bg-inset/50">
          {count === 0 ? (
            <div className="grid h-64 place-items-center text-sm text-faint">Empty tree — insert a value to create the root.</div>
          ) : (
            <svg width={W} height={H} className="mx-auto block" role="img" aria-label="Binary search tree">
              {Object.values(tree.nodes).map((n) =>
                ['left', 'right'].map((side) =>
                  n[side] != null ? (
                    <line
                      key={`${n.id}-${side}`}
                      x1={px(n.id)}
                      y1={py(n.id)}
                      x2={px(n[side])}
                      y2={py(n[side])}
                      stroke="var(--cc-line)"
                      strokeWidth={2}
                    />
                  ) : null,
                ),
              )}
              {Object.values(tree.nodes).map((n) => {
                const fill = nodeFill(n.id);
                return (
                  <g key={n.id} style={{ transition: 'transform 300ms' }} className="animate-pop">
                    <circle cx={px(n.id)} cy={py(n.id)} r={19} fill={fill ?? 'var(--cc-panel)'} stroke={fill ?? 'var(--cc-faint)'} strokeWidth={2} />
                    <text x={px(n.id)} y={py(n.id) + 4.5} textAnchor="middle" fontSize={13} fontWeight={600} fontFamily="var(--font-mono)" fill={fill ? '#fff' : 'var(--cc-fg)'}>
                      {n.value}
                    </text>
                    {tree.root === n.id && (
                      <text x={px(n.id)} y={py(n.id) - 25} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--cc-muted)">
                        root
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {visitedOrder && (
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm">
            <span className="mr-1 font-sans text-xs text-muted">Output:</span>
            {visitedOrder.map((v, i) => (
              <span key={i} className="rounded-md bg-violet-500/15 px-2 py-0.5 text-fg animate-pop">
                {v}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: STATE_COLORS.compare[mode] }} />Current node</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: STATE_COLORS.pivot[mode] }} />Already visited</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: STATE_COLORS.sorted[mode] }} />Found</span>
        </div>
        <Narration>{shownMessage}</Narration>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-inset p-0.5" role="group" aria-label="Animation speed">
            {SPEEDS.slice(0, 5).map((s, i) => (
              <button
                key={s.label}
                onClick={() => setSpeed(i)}
                className={`rounded-md px-2 py-1 font-mono text-[11px] font-medium ${speed === i ? 'bg-panel text-fg shadow-sm' : 'text-muted hover:text-fg'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <span className="text-sm text-muted">
            nodes <strong className="font-mono text-fg">{count}</strong> · height{' '}
            <strong className="font-mono text-fg">{height}</strong>
            {count > 0 && <span className="text-faint"> (balanced: {balancedHeight})</span>}
          </span>
        </div>
      </Card>

      <div className="space-y-5">
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Binary Search Tree</h3>
          <p className="mt-1.5 text-sm text-muted">
            Every node's left subtree holds smaller values and its right subtree larger ones. Searching or inserting
            follows one path from the root, so the cost is the tree's <strong className="text-fg">height</strong>.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg bg-inset px-3 py-2">
              <p className="text-xs text-muted">Balanced</p>
              <p className="font-mono font-semibold">O(log n)</p>
            </div>
            <div className="rounded-lg bg-inset px-3 py-2">
              <p className="text-xs text-muted">Worst case</p>
              <p className="font-mono font-semibold">O(n)</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Waypoints size={15} className="text-violet-500" /> Traversals
          </h3>
          <div className="mt-3 space-y-2">
            {TRAVERSALS.map((t) => (
              <button
                key={t.id}
                onClick={() => traverse(t.id)}
                disabled={busy}
                className="w-full rounded-lg border border-line p-3 text-left transition-colors hover:border-violet-500/50 hover:bg-inset disabled:opacity-50"
              >
                <p className="text-sm font-semibold">{t.label}</p>
                <p className="mt-0.5 text-xs text-muted">{t.note}</p>
              </button>
            ))}
          </div>
          <a href="#/problems?topic=Trees" className="mt-4 inline-block text-sm font-medium text-violet-500 hover:underline">
            Practise tree problems →
          </a>
        </Card>
      </div>
    </div>
  );
}
