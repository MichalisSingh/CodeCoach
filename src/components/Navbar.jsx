import { useEffect, useRef, useState } from 'react';
import { ALargeSmall, Bot, ChartColumn, CloudAlert, CloudCheck, CodeXml, Flame, Github, HardDrive, Keyboard, LayoutDashboard, ListChecks, LoaderCircle, LogOut, Moon, RotateCcw, Settings, Sun, Trash2 } from 'lucide-react';
import { useProgress } from '../context/progress';
import { useCloud } from '../context/cloud';
import { computeStreaks } from '../lib/stats';
import { DEFAULT_SETTINGS } from '../lib/storage';
import { Button } from './ui';
import { MASCOT_NAME } from '../data/mascotLines';
import { OPEN_SETTINGS_EVENT } from '../lib/openSettings';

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
      {/* Moves focus to <main> without touching the hash, which the router owns. */}
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only rounded-lg bg-panel text-sm font-medium text-fg shadow-lg ring-2 ring-accent-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-2 focus:z-50 focus:px-4 focus:py-2.5"
      >
        Skip to content
      </a>
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-4 sm:px-5">
        <a href="#/" className="group flex items-center gap-2.5 pr-2">
          <span className="grid size-7 place-items-center rounded-lg bg-brand text-white">
            <CodeXml size={16} strokeWidth={2.25} />
          </span>
          <span className="hidden text-base font-medium sm:block">
            CodeCoach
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
                <Icon size={16} strokeWidth={1.75} className={active ? 'text-fg' : 'text-faint'} />
                <span className="hidden sm:inline">{label}</span>
              </a>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <div
            title={streak.activeToday ? 'You practised today — streak secured!' : 'Submit a solution today to keep your streak'}
            className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 font-mono text-sm tabular-nums ${
              streak.current > 0 ? 'text-fg' : 'text-faint'
            }`}
          >
            <Flame size={16} strokeWidth={1.75} className={streak.activeToday ? 'fill-accent text-accent' : streak.current > 0 ? 'text-accent-ink' : ''} />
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

const FONT_MIN = 11;
const FONT_MAX = 22;
const FONT_PRESETS = [
  { label: 'Small', size: 12 },
  { label: 'Medium', size: 14 },
  { label: 'Large', size: 17 },
  { label: 'Extra large', size: 20 },
];

// Plain-language name for any size in range, so the slider never announces a bare number.
function sizeName(px) {
  const preset = FONT_PRESETS.find((p) => p.size === px);
  if (preset) return preset.label;
  if (px < 12) return 'Extra small';
  if (px < 14) return 'Between Small and Medium';
  if (px < 17) return 'Between Medium and Large';
  if (px < 20) return 'Between Large and Extra large';
  return 'Extra large';
}

const FOCUS_RING = 'outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel';

const MASCOT_MODES = [
  ['chatty', 'Chatty', 'Speech bubbles with tips and cheers.'],
  ['quiet', 'Quiet', 'A small badge instead of speech bubbles.'],
  ['off', 'Off', `${MASCOT_NAME} stays hidden.`],
];

function SettingsSection({ icon: Icon, title, help, action, children }) {
  const id = `cc-settings-${title.toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <section aria-labelledby={id} className="border-t border-line px-4 py-4 first:border-t-0">
      <div className="flex min-h-7 items-center gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-inset text-muted" aria-hidden="true">
          <Icon size={15} strokeWidth={1.75} />
        </span>
        <h3 id={id} className="text-sm font-medium text-fg">
          {title}
        </h3>
        {action && <div className="ml-auto">{action}</div>}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">{help}</p>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function FontSizeSetting({ fontSize, onChange }) {
  const presetRefs = useRef({});
  const isDefault = fontSize === DEFAULT_SETTINGS.fontSize;
  const defaultName = sizeName(DEFAULT_SETTINGS.fontSize);

  const reset = () => {
    onChange(DEFAULT_SETTINGS.fontSize);
    // The Reset button disappears once the size is back to default; keep keyboard focus in the section.
    requestAnimationFrame(() => presetRefs.current[DEFAULT_SETTINGS.fontSize]?.focus());
  };

  return (
    <SettingsSection
      icon={ALargeSmall}
      title="Text size"
      help="Make the code in the editor bigger or smaller."
      action={
        !isDefault && (
          <button
            type="button"
            onClick={reset}
            aria-label={`Reset text size to ${defaultName}`}
            className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-accent-ink hover:bg-inset ${FOCUS_RING}`}
          >
            <RotateCcw size={12} aria-hidden="true" /> Reset
          </button>
        )
      }
    >
      <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Text size presets">
        {FONT_PRESETS.map(({ label, size }) => {
          const active = fontSize === size;
          return (
            <button
              key={size}
              ref={(el) => (presetRefs.current[size] = el)}
              type="button"
              onClick={() => onChange(size)}
              aria-pressed={active}
              className={`flex h-16 flex-col items-center justify-center gap-1 rounded-lg border px-1 transition-colors ${FOCUS_RING} ${
                active
                  ? 'border-accent bg-accent/10 text-fg'
                  : 'border-line bg-inset text-muted hover:border-faint/50 hover:text-fg'
              }`}
            >
              <span aria-hidden="true" className="font-semibold leading-none" style={{ fontSize: size }}>
                Aa
              </span>
              <span className="text-xs font-medium leading-tight">
                {label}
                <span className="sr-only">, {size} pixels</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <label htmlFor="cc-font-size" className="text-xs font-medium text-muted">
          Fine-tune<span className="sr-only"> text size</span>
        </label>
        <span className="font-mono text-xs text-muted" aria-hidden="true">
          {fontSize}px
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-2.5">
        <span aria-hidden="true" className="text-xs font-semibold text-faint">
          A
        </span>
        <input
          id="cc-font-size"
          type="range"
          min={FONT_MIN}
          max={FONT_MAX}
          step={1}
          value={fontSize}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-valuetext={`${sizeName(fontSize)}, ${fontSize} pixels`}
          className={`h-1.5 flex-1 cursor-pointer rounded-full accent-accent ${FOCUS_RING}`}
        />
        <span aria-hidden="true" className="text-lg font-semibold leading-none text-faint">
          A
        </span>
      </div>

      <div aria-hidden="true" className="mt-4 rounded-lg border border-line bg-inset">
        <p className="border-b border-line px-3 py-1 text-xs text-faint">Preview</p>
        <div className="flex h-14 items-center overflow-hidden whitespace-nowrap px-3 font-mono" style={{ fontSize }}>
          <span className="text-violet-600 dark:text-violet-400">const</span>
          <span>&nbsp;sum = a + b;</span>
        </div>
      </div>
    </SettingsSection>
  );
}

// "Synced just now" for the first minute, then the clock time, so the polite live
// region announces real status changes rather than a ticking counter.
function syncLabel(status, lastSyncedAt, now) {
  if (status === 'syncing') return 'Syncing…';
  if (status === 'error') return "Couldn't sync, will try again";
  if (!lastSyncedAt) return 'Getting ready to sync…';
  if (now - lastSyncedAt < 60_000) return 'Synced just now';
  return `Synced at ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}

const SYNC_ICONS = { syncing: LoaderCircle, error: CloudAlert, synced: CloudCheck };

function CloudAccount() {
  const { user, status, lastSyncedAt, authError, signIn, signOut } = useCloud();
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);

  // Re-render now and then so "just now" turns into a time.
  useEffect(() => {
    if (!user) return;
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, [user]);

  if (!user) {
    return (
      <div className="mb-3">
        <Button
          size="sm"
          variant="primary"
          className="w-full"
          data-settings-signin
          disabled={busy}
          onClick={() => {
            setBusy(true);
            signIn().finally(() => setBusy(false));
          }}
        >
          {busy ? <LoaderCircle size={14} className="animate-spin" aria-hidden="true" /> : <Github size={14} aria-hidden="true" />}
          Sign in with GitHub
        </Button>
        <p className="mt-1.5 text-xs text-rose-600 empty:hidden dark:text-rose-400" role="status">
          {authError}
        </p>
      </div>
    );
  }

  const meta = user.user_metadata ?? {};
  const username = meta.user_name || meta.preferred_username || meta.full_name || meta.name || user.email || 'GitHub user';
  const avatar = meta.avatar_url;
  const StatusIcon = SYNC_ICONS[status] ?? CloudCheck;
  const label = syncLabel(status, lastSyncedAt, Math.max(now, lastSyncedAt ?? 0));

  return (
    <div className="mb-3 flex items-center gap-3 rounded-lg border border-line bg-inset p-3">
      {avatar ? (
        <img src={avatar} alt="" width={36} height={36} referrerPolicy="no-referrer" className="size-9 shrink-0 rounded-full bg-line" />
      ) : (
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-line text-muted" aria-hidden="true">
          <Github size={16} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-fg">
          <span className="sr-only">Signed in as </span>
          {username}
        </p>
        <p
          className={`mt-0.5 flex items-start gap-1 text-xs leading-snug ${status === 'error' ? 'text-amber-700 dark:text-amber-400' : 'text-muted'}`}
          aria-live="polite"
        >
          <StatusIcon size={12} aria-hidden="true" className={`mt-px shrink-0 ${status === 'syncing' ? 'animate-spin' : ''}`} />
          <span>{label}</span>
        </p>
      </div>
      <Button
        size="sm"
        variant="ghost"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          signOut().finally(() => setBusy(false));
        }}
      >
        <LogOut size={14} aria-hidden="true" /> Sign out
      </Button>
    </div>
  );
}

function SettingsMenu() {
  const { state, updateSettings, resetAll } = useProgress();
  const { user } = useCloud();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const ref = useRef(null);
  const gearRef = useRef(null);
  const resetRef = useRef(null);
  const cancelRef = useRef(null);
  const { fontSize } = state.settings;
  const mascotMode = state.settings.mascotMode ?? 'chatty';
  const roam = state.settings.companionRoam ?? true;

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) {
        setOpen(false);
        setConfirming(false);
      }
    };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      // Hand focus back to the gear so keyboard users aren't dropped at the top of the page.
      if (ref.current?.contains(document.activeElement)) gearRef.current?.focus();
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Opened from elsewhere on the page: show the panel and put focus on sign-in (or the gear when signed in).
  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      requestAnimationFrame(() => (ref.current?.querySelector('[data-settings-signin]') ?? gearRef.current)?.focus());
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, onOpen);
  }, []);

  // Keep keyboard focus on a sensible button as the reset confirm swaps in and out.
  const startConfirm = () => {
    setConfirming(true);
    requestAnimationFrame(() => cancelRef.current?.focus());
  };
  const cancelConfirm = () => {
    setConfirming(false);
    requestAnimationFrame(() => resetRef.current?.focus());
  };

  return (
    <div className="relative" ref={ref}>
      <button
        ref={gearRef}
        onClick={() => setOpen((o) => !o)}
        className={`grid size-8 place-items-center rounded-lg transition-colors hover:bg-inset hover:text-fg ${FOCUS_RING} ${open ? 'bg-inset text-fg' : 'text-muted'}`}
        aria-label="Settings"
        aria-expanded={open}
        aria-controls="cc-settings-panel"
      >
        <Settings size={17} />
      </button>
      {open && (
        <div
          id="cc-settings-panel"
          role="dialog"
          aria-label="Settings"
          className="absolute right-0 top-10 flex max-h-[calc(100dvh-4.5rem)] w-[22rem] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-xl border border-line bg-panel shadow-2xl shadow-black/20 animate-pop"
        >
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <Settings size={15} className="text-faint" aria-hidden="true" />
            <h2 className="text-sm font-medium">Settings</h2>
            <span className="ml-auto text-xs text-faint">Saved automatically</span>
          </div>

          <div className="overflow-y-auto overscroll-contain">
            <FontSizeSetting fontSize={fontSize} onChange={(v) => updateSettings({ fontSize: v })} />

            <SettingsSection icon={Bot} title="Coach" help={`${MASCOT_NAME} is your coding buddy. Choose how much it talks while you practise.`}>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-inset p-1" role="group" aria-label={`${MASCOT_NAME} mode`}>
                {MASCOT_MODES.map(([v, l]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => updateSettings({ mascotMode: v })}
                    aria-pressed={mascotMode === v}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors ${FOCUS_RING} ${
                      mascotMode === v ? 'bg-panel text-fg shadow-sm' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-muted" aria-live="polite">
                {MASCOT_MODES.find(([v]) => v === mascotMode)?.[2]}
              </p>
              <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5">
                <span className="text-sm">Let {MASCOT_NAME} wander around</span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={roam}
                  onChange={(e) => updateSettings({ companionRoam: e.target.checked })}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="relative h-5 w-9 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-panel after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-4"
                />
              </label>
            </SettingsSection>

            <SettingsSection icon={Keyboard} title="Shortcuts" help="Use these while typing in the code editor.">
              <ul className="space-y-2 text-sm">
                <li className="flex items-center justify-between gap-2">
                  Run sample tests
                  <span className="flex gap-1">
                    <kbd>Ctrl</kbd>
                    <kbd>'</kbd>
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  Submit your answer
                  <span className="flex gap-1">
                    <kbd>Ctrl</kbd>
                    <kbd>Enter</kbd>
                  </span>
                </li>
              </ul>
            </SettingsSection>

            <SettingsSection
              icon={HardDrive}
              title="Your data"
              help={
                user
                  ? 'Your progress is saved in this browser and backed up to your account, so it follows you to every device you sign in on.'
                  : 'Your progress is saved in this browser. Sign in to back it up and use it on your other devices.'
              }
            >
              <CloudAccount />
              {confirming ? (
                <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3">
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {user
                      ? "Erase all solved problems, saved code and streaks from this browser and from your cloud backup? Your other devices will be reset too. This can't be undone. Your settings stay."
                      : "Erase all solved problems, saved code and streaks from this browser? This can't be undone. Your settings stay."}
                  </p>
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
                    <Button size="sm" ref={cancelRef} onClick={cancelConfirm}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button size="sm" ref={resetRef} className="w-full text-rose-600 dark:text-rose-400" onClick={startConfirm}>
                  <Trash2 size={14} aria-hidden="true" /> Reset all progress
                </Button>
              )}
            </SettingsSection>
          </div>
        </div>
      )}
    </div>
  );
}
