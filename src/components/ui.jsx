import { Fragment } from 'react';
import { Circle, CircleCheck, CircleDot } from 'lucide-react';

// Difficulty is meaning, not decoration: toned semantic colors as quiet text with a dot.
// Medium uses yellow so it never reads as the amber accent.
const DIFFICULTY_TEXT = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-yellow-700 dark:text-yellow-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

export function DifficultyBadge({ difficulty, plain = false, className = '' }) {
  if (plain) return <span className={`text-sm font-medium ${DIFFICULTY_TEXT[difficulty]} ${className}`}>{difficulty}</span>;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md bg-inset px-2 py-0.5 text-xs font-medium ${DIFFICULTY_TEXT[difficulty]} ${className}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {difficulty}
    </span>
  );
}

export function StatusIcon({ status, size = 18 }) {
  if (status === 'solved') return <CircleCheck size={size} className="text-emerald-500" aria-label="Solved" />;
  if (status === 'attempted') return <CircleDot size={size} className="text-amber-500" aria-label="Attempted" />;
  return <Circle size={size} className="text-faint/60" aria-label="Not started" />;
}

export function Card({ className = '', children, ...rest }) {
  return (
    <div className={`rounded-2xl border border-line bg-panel shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-none ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ icon: Icon, title, action, subtitle }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5">
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 text-sm font-medium text-fg">
          {Icon && <Icon size={16} strokeWidth={1.75} className="text-faint" />}
          {title}
        </h3>
        {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

const BUTTON_VARIANTS = {
  primary: 'bg-accent text-accent-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] hover:brightness-105',
  success: 'bg-emerald-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] hover:bg-emerald-500',
  secondary: 'bg-inset text-fg ring-1 ring-inset ring-line hover:bg-line/60',
  ghost: 'text-muted hover:text-fg hover:bg-inset',
  danger: 'bg-rose-600 text-white hover:bg-rose-500',
};

export function Button({ variant = 'secondary', size = 'md', className = '', children, ...rest }) {
  const sizes = { sm: 'h-8 px-3 text-xs gap-1.5', md: 'h-9 px-4 text-sm gap-2', lg: 'h-11 px-5 text-sm gap-2' };
  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center justify-center rounded-lg font-medium transition-[background-color,color,filter,transform] duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50 ${sizes[size]} ${BUTTON_VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function ProgressBar({ value, max, className = '', barClassName = 'bg-accent' }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={`h-1 overflow-hidden rounded-full bg-inset ${className}`}>
      <div className={`h-full rounded-full transition-[width] duration-500 ease-out ${barClassName}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Tabs({ tabs, active, onChange, className = '' }) {
  return (
    <div role="tablist" className={`flex items-center gap-1 overflow-x-auto ${className}`}>
      {tabs.map((t) => {
        const isActive = t.id === active;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(t.id)}
            className={`relative flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
              isActive ? 'bg-inset text-fg' : 'text-muted hover:text-fg'
            }`}
          >
            {Icon && <Icon size={14} strokeWidth={1.75} className={isActive ? t.iconClass ?? 'text-fg' : ''} />}
            {t.label}
            {t.badge != null && (
              <span className="font-mono text-xs tabular-nums text-faint">{t.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Renders problem text: paragraphs split by blank lines, `inline code` and **bold**.
export function RichText({ text, className = '' }) {
  return (
    <div className={`space-y-3 leading-relaxed ${className}`}>
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i}>
          {para.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, j) => {
            if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
              return (
                <code key={j} className="rounded-md border border-line bg-inset px-1.5 py-0.5 font-mono text-[0.85em] text-fg">
                  {part.slice(1, -1)}
                </code>
              );
            }
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={j} className="font-medium text-fg">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return <Fragment key={j}>{part}</Fragment>;
          })}
        </p>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center animate-fade-in">
      {Icon && (
        <div className="mb-3 grid size-11 place-items-center rounded-xl bg-inset text-faint">
          <Icon size={20} />
        </div>
      )}
      <p className="text-sm font-medium text-fg">{title}</p>
      {children && <div className="mt-1 max-w-sm text-sm text-muted">{children}</div>}
    </div>
  );
}
