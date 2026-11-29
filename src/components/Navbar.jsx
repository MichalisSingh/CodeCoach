import { useEffect, useRef, useState } from 'react';
import { ChartColumn, CodeXml, Flame, LayoutDashboard, ListChecks, Minus, Moon, Plus, Settings, Sun, Trash2 } from 'lucide-react';
import { useProgress } from '../context/progress';
import { computeStreaks } from '../lib/stats';
import { Button } from './ui';
import { MASCOT_NAME } from '../data/mascotLines';

const NAV = [
  { href: '#/dashboard', label: 'Dashboard', icon: LayoutDashboard, match: (r) => r.name === 'dashboard' },
  { href: '#/problems', label: 'Problems', icon: ListChecks, match: (r) => r.name === 'problems' || r.name === 'problem' },
  { href: '#/visualize', label: 'Visualize', icon: ChartColumn, match: (r) => r.name === 'visualize' },
];

export function Navbar({ route }) {
  const { state, updateSettings } = useProgress();
  const streak = computeStreaks(state.activity);
  const isDark = state.settings.theme === 'dark';

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-panel/80 backdrop-blur-xl">
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-4 sm:px-5">
        <a href="#/" className="group flex items-center gap-2.5 pr-2">
          <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-500/30 transition-transform group-hover:scale-105">
            <CodeXml size={18} strokeWidth={2.5} />
          </span>
          <span className="hidden text-[15px] font-bold tracking-tight sm:block">
            Code<span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">Coach</span>
          </span>
        </a>

        <nav className="flex items-center gap-1">
          {NAV.map(({ href, label, icon: Icon, match }) => {
            const active = match(route);
            return (
              <a
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active ? 'bg-inset text-fg' : 'text-muted hover:text-fg'
                }`}
              >
                <Icon size={16} className={active ? 'text-violet-500' : ''} />
                <span className="hidden sm:inline">{label}</span>
              </a>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <div
            title={streak.activeToday ? 'You practised today — streak secured!' : 'Submit a solution today to keep your streak'}
            className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold ${
              streak.current > 0 ? 'bg-orange-500/10 text-orange-500' : 'text-faint'
            }`}
          >
            <Flame size={16} className={streak.activeToday ? 'fill-orange-500' : ''} />
            {streak.current}
          </div>
          <button
            onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
            className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-inset hover:text-fg"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title="Toggle theme"
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <SettingsMenu />
        </div>
      </div>
    </header>
  );
}

function SettingsMenu() {
  const { state, updateSettings, resetAll } = useProgress();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const ref = useRef(null);
  const { fontSize } = state.settings;

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) {
        setOpen(false);
        setConfirming(false);
      }
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`grid size-8 place-items-center rounded-lg transition-colors hover:bg-inset hover:text-fg ${open ? 'bg-inset text-fg' : 'text-muted'}`}
        aria-label="Settings"
        aria-expanded={open}
      >
        <Settings size={17} />
      </button>
      {open && (
        <div className="absolute right-0 top-10 w-72 rounded-xl border border-line bg-panel p-4 shadow-2xl shadow-black/20 animate-pop">
          <p className="text-xs font-semibold uppercase tracking-wider text-faint">Editor</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm">Font size</span>
            <div className="flex items-center gap-1">
              <button
                className="grid size-7 place-items-center rounded-md bg-inset hover:bg-line"
                onClick={() => updateSettings({ fontSize: Math.max(11, fontSize - 1) })}
                aria-label="Decrease font size"
              >
                <Minus size={14} />
              </button>
              <span className="w-10 text-center font-mono text-sm">{fontSize}px</span>
              <button
                className="grid size-7 place-items-center rounded-md bg-inset hover:bg-line"
                onClick={() => updateSettings({ fontSize: Math.min(22, fontSize + 1) })}
                aria-label="Increase font size"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-faint">Coach</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-sm">{MASCOT_NAME}</span>
            <div className="flex rounded-lg bg-inset p-0.5" role="group" aria-label={`${MASCOT_NAME} mode`}>
              {[
                ['chatty', 'Chatty'],
                ['quiet', 'Quiet'],
                ['off', 'Off'],
              ].map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => updateSettings({ mascotMode: v })}
                  aria-pressed={(state.settings.mascotMode ?? 'chatty') === v}
                  className={`rounded-md px-2 py-1 text-xs font-medium ${(state.settings.mascotMode ?? 'chatty') === v ? 'bg-panel text-fg shadow-sm' : 'text-muted hover:text-fg'}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-1 text-xs text-muted">Quiet shows a badge instead of speech bubbles.</p>
          <label className="mt-3 flex cursor-pointer items-center justify-between gap-2 text-sm">
            Let {MASCOT_NAME} wander around
            <input
              type="checkbox"
              checked={state.settings.companionRoam ?? true}
              onChange={(e) => updateSettings({ companionRoam: e.target.checked })}
              className="size-4 accent-violet-600"
            />
          </label>

          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-faint">Shortcuts</p>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">
            <li className="flex justify-between">Run sample tests <span><kbd>Ctrl</kbd> <kbd>'</kbd></span></li>
            <li className="flex justify-between">Submit <span><kbd>Ctrl</kbd> <kbd>Enter</kbd></span></li>
          </ul>

          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-faint">Data</p>
          <p className="mt-1 text-xs text-muted">Progress is stored locally in this browser.</p>
          {confirming ? (
            <div className="mt-2 flex gap-2">
              <Button
                variant="danger"
                size="sm"
                className="flex-1"
                onClick={() => {
                  resetAll();
                  setConfirming(false);
                  setOpen(false);
                }}
              >
                Yes, erase everything
              </Button>
              <Button size="sm" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button size="sm" className="mt-2 w-full text-rose-500" onClick={() => setConfirming(true)}>
              <Trash2 size={14} /> Reset all progress
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
