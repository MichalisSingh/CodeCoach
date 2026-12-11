import { Suspense, lazy, useEffect } from 'react';
import { LoaderCircle, SearchX } from 'lucide-react';
import { ProgressProvider } from './context/ProgressProvider';
import { useProgress } from './context/progress';
import { useHashRoute } from './hooks/useHashRoute';
import { getProblemBySlug } from './data/problems';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { ProblemList } from './components/ProblemList';
import { EmptyState } from './components/ui';
import { ErrorBoundary } from './components/ErrorBoundary';

// The editor (CodeMirror) and visualizers are the heaviest parts — load them on demand.
const Workspace = lazy(() => import('./components/workspace/Workspace').then((m) => ({ default: m.Workspace })));
const Home = lazy(() => import('./components/home/Home').then((m) => ({ default: m.Home })));
const VisualizerPage = lazy(() => import('./components/visualizer/VisualizerPage').then((m) => ({ default: m.VisualizerPage })));

const PageLoader = () => (
  <div className="grid h-full min-h-64 place-items-center text-muted">
    <LoaderCircle className="animate-spin text-faint" />
  </div>
);

export default function App() {
  return (
    <ProgressProvider>
      <Shell />
    </ProgressProvider>
  );
}

function Shell() {
  const route = useHashRoute();
  const { state } = useProgress();
  const theme = state.settings.theme;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  let page;
  let title = 'CodeCoach';
  if (route.name === 'problem') {
    const problem = getProblemBySlug(route.slug);
    title = problem ? `${problem.title} · CodeCoach` : title;
    page = problem ? (
      <Workspace key={problem.id} problem={problem} />
    ) : (
      <EmptyState icon={SearchX} title="Problem not found">
        <a href="#/problems" className="text-accent-ink hover:underline">
          Back to the problem list
        </a>
      </EmptyState>
    );
  } else if (route.name === 'problems') {
    title = 'Problems · CodeCoach';
    page = <ProblemList key={route.query.topic ?? 'all'} initialTopic={route.query.topic} />;
  } else if (route.name === 'visualize') {
    title = 'Visualizer · CodeCoach';
    page = <VisualizerPage id={route.id} />;
  } else if (route.name === 'dashboard') {
    title = 'Dashboard · CodeCoach';
    page = <Dashboard />;
  } else {
    title = 'CodeCoach — Practise coding interviews with a coach';
    page = <Home />;
  }

  useEffect(() => {
    document.title = title;
  }, [title]);

  const fullHeight = route.name === 'problem';

  return (
    <div className="flex h-dvh flex-col">
      <Navbar route={route} />
      {/* `relative` makes <main> the containing block for absolutely positioned
          descendants (e.g. Tailwind's sr-only spans). Without it they resolve against
          the page, escape <main>'s scroll box and make the whole document scroll past
          the last section into empty space. */}
      <main id="main" tabIndex={-1} className={`relative min-h-0 flex-1 outline-none ${fullHeight ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        <ErrorBoundary key={route.name + (route.slug ?? route.id ?? '')}>
          <Suspense fallback={<PageLoader />}>{page}</Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}
