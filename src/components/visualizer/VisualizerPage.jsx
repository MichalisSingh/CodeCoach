import { ChartColumn, Layers, ListOrdered, Network, Search } from 'lucide-react';
import { useEffect } from 'react';
import { useProgress } from '../../context/progress';
import { VISUALIZERS } from '../../visualizer/catalog';
import { SortingVisualizer } from './SortingVisualizer';
import { BinarySearchVisualizer } from './BinarySearchVisualizer';
import { StackQueueVisualizer } from './StackQueueVisualizer';
import { BstVisualizer } from './BstVisualizer';

const COMPONENTS = {
  sorting: SortingVisualizer,
  'binary-search': BinarySearchVisualizer,
  'stack-queue': StackQueueVisualizer,
  bst: BstVisualizer,
};
const ICONS = { sorting: ChartColumn, 'binary-search': Search, 'stack-queue': Layers, bst: Network };

export function VisualizerPage({ id }) {
  const active = COMPONENTS[id] ? id : 'sorting';
  const Active = COMPONENTS[active];
  const meta = VISUALIZERS.find((v) => v.id === active);
  const { openVisualizer } = useProgress();
  useEffect(() => openVisualizer(active), [active, openVisualizer]);

  return (
    <div className="cc-glow min-h-full">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="animate-slide-up">
          <p className="flex items-center gap-1.5 text-sm font-medium text-violet-500">
            <ListOrdered size={15} /> Algorithm Visualizer
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">See how it works, step by step</h1>
          <p className="mt-2 max-w-2xl text-muted">
            Play, pause and scrub through every comparison and swap. Use <kbd>Space</kbd> to play/pause and{' '}
            <kbd>←</kbd> <kbd>→</kbd> to step.
          </p>
        </div>

        <nav className="mt-6 grid grid-cols-2 gap-3 animate-slide-up md:grid-cols-4" aria-label="Visualizers">
          {VISUALIZERS.map((v) => {
            const Icon = ICONS[v.id];
            const on = v.id === active;
            return (
              <a
                key={v.id}
                href={`#/visualize/${v.id}`}
                aria-current={on ? 'page' : undefined}
                className={`group rounded-2xl border p-4 transition-all ${
                  on
                    ? 'border-violet-500 bg-violet-500/10 shadow-lg shadow-violet-500/10'
                    : 'border-line bg-panel hover:-translate-y-0.5 hover:border-violet-500/50'
                }`}
              >
                <span className={`grid size-9 place-items-center rounded-xl ${on ? 'bg-violet-500 text-white' : 'bg-inset text-muted group-hover:text-violet-500'}`}>
                  <Icon size={18} />
                </span>
                <p className="mt-3 font-semibold">{v.name}</p>
                <p className="mt-0.5 text-xs text-muted">{v.tagline}</p>
              </a>
            );
          })}
        </nav>

        <section className="mt-6 animate-fade-in" key={active} aria-label={meta.name}>
          <Active />
        </section>
      </div>
    </div>
  );
}
