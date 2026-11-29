import { forwardRef } from 'react';
import { X } from 'lucide-react';

// The mascot's speech bubble. `onAfterAction` lets the owner restore keyboard focus after
// a button inside the bubble closes or replaces it.
export const CoachBubble = forwardRef(function CoachBubble({ bubble, onDismiss, onNotNow, onAfterAction, tail = 'bottom', className = '', ...rest }, ref) {
  const act = (fn) => () => {
    fn();
    onAfterAction?.();
  };
  return (
    <div
      ref={ref}
      className={`w-max max-w-[min(20rem,calc(100vw-1rem))] rounded-2xl border border-violet-500/30 bg-panel/95 px-3.5 py-2.5 shadow-xl shadow-violet-500/10 backdrop-blur ${
        tail === 'bottom' ? 'rounded-bl-sm' : 'rounded-tl-sm'
      } ${className}`}
      {...rest}
    >
      <div className="flex items-start gap-2">
        <p className="min-w-0 flex-1 text-sm leading-snug text-fg">
          {bubble.text}
          {bubble.line && <span className="ml-1 whitespace-nowrap font-medium text-violet-600 dark:text-violet-300">Check line {bubble.line}.</span>}
        </p>
        <button onClick={act(onDismiss)} className="-mr-1 -mt-0.5 rounded p-0.5 text-faint hover:text-fg" aria-label="Dismiss message">
          <X size={14} />
        </button>
      </div>
      {(bubble.actions?.length > 0 || bubble.proactive) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {bubble.actions.map((a) => (
            <button
              key={a.label}
              onClick={act(a.onClick)}
              className="rounded-lg bg-violet-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              {a.label}
            </button>
          ))}
          {bubble.proactive && (
            <button onClick={act(onNotNow)} className="rounded-lg px-2.5 py-1 text-xs font-medium text-muted hover:bg-inset hover:text-fg">
              Not now
            </button>
          )}
        </div>
      )}
    </div>
  );
});
