import { useState } from 'react';
import { ArrowDown, ArrowRight, Eye, Plus, Trash2, Undo2 } from 'lucide-react';
import { Button, Card } from '../ui';

const CAPACITY = 10;
let nextId = 1;

export function StackQueueVisualizer() {
  const [kind, setKind] = useState('stack');
  const [items, setItems] = useState(() => [12, 7, 33].map((value) => ({ id: nextId++, value })));
  const [draft, setDraft] = useState('');
  const [log, setLog] = useState([]);
  const [flash, setFlash] = useState(null); // { id, type }

  const isStack = kind === 'stack';
  const push = () => {
    const value = draft.trim() === '' ? Math.floor(Math.random() * 99) + 1 : Number(draft);
    if (!Number.isFinite(value)) return;
    if (items.length >= CAPACITY) return record(`${isStack ? 'push' : 'enqueue'}(${value}) → full (capacity ${CAPACITY})`, true);
    const item = { id: nextId++, value };
    setItems((xs) => [...xs, item]);
    setFlash({ id: item.id, type: 'in', n: Date.now() });
    setDraft('');
    record(`${isStack ? 'push' : 'enqueue'}(${value})`);
  };
  const pop = () => {
    if (!items.length) return record(`${isStack ? 'pop' : 'dequeue'}() → empty!`, true);
    const removed = isStack ? items.at(-1) : items[0];
    setItems((xs) => (isStack ? xs.slice(0, -1) : xs.slice(1)));
    record(`${isStack ? 'pop' : 'dequeue'}() → ${removed.value}`);
  };
  const peek = () => {
    if (!items.length) return record('peek() → empty!', true);
    const top = isStack ? items.at(-1) : items[0];
    setFlash({ id: top.id, type: 'peek', n: Date.now() });
    record(`peek() → ${top.value}`);
  };
  const record = (text, error = false) => setLog((l) => [{ id: Date.now() + Math.random(), text, error }, ...l].slice(0, 8));

  const switchKind = (k) => {
    setKind(k);
    setLog([]);
  };

  const ends = isStack ? { at: items.length - 1, label: 'top' } : null;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_22rem] [&>*]:min-w-0">
      <Card className="flex flex-col gap-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-lg bg-inset p-0.5">
            {['stack', 'queue'].map((k) => (
              <button
                key={k}
                onClick={() => switchKind(k)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium capitalize transition-colors ${kind === k ? 'bg-panel text-fg shadow-sm' : 'text-muted hover:text-fg'}`}
              >
                {k}
              </button>
            ))}
          </div>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/[^\d-]/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && push()}
            placeholder="value"
            className="h-9 w-24 rounded-lg border border-line bg-inset px-3 font-mono text-sm outline-none focus:border-violet-500"
            aria-label="Value to add"
          />
          <Button variant="primary" onClick={push}>
            <Plus size={14} /> {isStack ? 'Push' : 'Enqueue'}
          </Button>
          <Button onClick={pop}>
            <Undo2 size={14} /> {isStack ? 'Pop' : 'Dequeue'}
          </Button>
          <Button variant="ghost" onClick={peek}>
            <Eye size={14} /> Peek
          </Button>
          <Button variant="ghost" onClick={() => { setItems([]); record('clear()'); }}>
            <Trash2 size={14} />
          </Button>
        </div>

        <div className="grid min-h-80 place-items-center rounded-xl bg-inset/50 p-6">
          {isStack ? (
            <div className="flex flex-col items-center">
              <ArrowDown size={18} className="mb-1 text-violet-500" />
              <span className="mb-2 text-xs text-muted">push / pop happen here</span>
              <div className="flex w-40 flex-col-reverse gap-1.5 rounded-b-xl border-x-2 border-b-2 border-faint/50 p-2" style={{ minHeight: `${CAPACITY * 2.4}rem` }}>
                {items.map((it, i) => (
                  <Cell key={it.id} item={it} flash={flash} label={i === ends.at ? 'top' : null} wide />
                ))}
              </div>
              <span className="mt-2 text-xs text-faint">bottom</span>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <div className="flex min-w-max items-center gap-3 px-2">
                <span className="text-xs text-muted">dequeue ←</span>
                <div className="flex min-h-20 items-center gap-1.5 rounded-xl border-y-2 border-faint/50 px-2 py-3" style={{ minWidth: `${CAPACITY * 3.4}rem` }}>
                  {items.map((it, i) => (
                    <Cell key={it.id} item={it} flash={flash} label={i === 0 ? 'front' : i === items.length - 1 ? 'rear' : null} />
                  ))}
                </div>
                <span className="flex items-center gap-1 text-xs text-muted">
                  <ArrowRight size={12} className="rotate-180" /> enqueue
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <span>
            size = <strong className="font-mono text-fg">{items.length}</strong> / {CAPACITY}
          </span>
          <span className="font-mono text-xs text-faint">[{items.map((i) => i.value).join(', ')}]</span>
        </div>
      </Card>

      <div className="space-y-5">
        <Card className="p-5">
          <h3 className="text-sm font-semibold">{isStack ? 'Stack — Last In, First Out' : 'Queue — First In, First Out'}</h3>
          <p className="mt-1.5 text-sm text-muted">
            {isStack
              ? 'Like a stack of plates: you only add to and remove from the top. Perfect for matching brackets, undo history, DFS and monotonic-stack problems.'
              : 'Like a line at a shop: join at the rear, leave from the front. The backbone of breadth-first search and task scheduling.'}
          </p>
          <ul className="mt-4 space-y-1.5 text-sm">
            {(isStack ? ['push', 'pop', 'peek'] : ['enqueue', 'dequeue', 'peek']).map((op) => (
              <li key={op} className="flex justify-between rounded-lg bg-inset px-3 py-1.5">
                <span className="font-mono">{op}()</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">O(1)</span>
              </li>
            ))}
          </ul>
          {!isStack && (
            <p className="mt-3 text-xs text-muted">
              In JavaScript, <code className="font-mono">array.shift()</code> is O(n). Real queues use a head index or a
              linked list to keep dequeue O(1).
            </p>
          )}
          <a href={`#/problems?topic=${isStack ? 'Stack' : 'Trees'}`} className="mt-4 inline-block text-sm font-medium text-violet-500 hover:underline">
            Practise {isStack ? 'stack' : 'BFS / queue'} problems →
          </a>
        </Card>
        <Card className="p-5">
          <h3 className="mb-2 text-sm font-semibold">Operation log</h3>
          {log.length === 0 ? (
            <p className="text-sm text-faint">Operations you perform appear here.</p>
          ) : (
            <ul className="space-y-1 font-mono text-[13px]">
              {log.map((l, i) => (
                <li key={l.id} className={`animate-fade-in ${l.error ? 'text-rose-500' : i === 0 ? 'text-fg' : 'text-muted'}`}>
                  {l.text}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function Cell({ item, flash, label, wide = false }) {
  const peeked = flash?.id === item.id && flash.type === 'peek';
  return (
    <div className="relative animate-pop">
      <div
        key={peeked ? `peek-${flash.n}` : 'cell'}
        className={`grid place-items-center rounded-lg font-mono text-sm font-semibold text-white shadow-md transition-all ${wide ? 'h-9 w-full' : 'size-12'} ${
          peeked ? 'animate-pop bg-amber-600 ring-2 ring-amber-400' : 'bg-gradient-to-br from-violet-500 to-fuchsia-500'
        }`}
      >
        {item.value}
      </div>
      {label && (
        <span className={`absolute whitespace-nowrap font-mono text-[10px] font-semibold text-fg ${wide ? '-right-10 top-1/2 -translate-y-1/2' : '-bottom-5 left-1/2 -translate-x-1/2'}`}>
          {label}
        </span>
      )}
    </div>
  );
}
