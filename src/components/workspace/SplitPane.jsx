import { useRef, useState } from 'react';

// Two-pane resizable layout. `direction` = 'horizontal' (side by side) or 'vertical' (stacked).
export function SplitPane({ direction = 'horizontal', initial = 0.5, min = 0.2, max = 0.8, children, className = '' }) {
  const [ratio, setRatio] = useState(initial);
  const [dragging, setDragging] = useState(false);
  const container = useRef(null);
  const horizontal = direction === 'horizontal';
  const [first, second] = children;

  const onPointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onPointerMove = (e) => {
    if (!dragging || !container.current) return;
    const rect = container.current.getBoundingClientRect();
    const pos = horizontal ? (e.clientX - rect.left) / rect.width : (e.clientY - rect.top) / rect.height;
    setRatio(Math.min(max, Math.max(min, pos)));
  };
  const onKeyDown = (e) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    const dec = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const inc = horizontal ? 'ArrowRight' : 'ArrowDown';
    if (e.key === dec) setRatio((r) => Math.max(min, r - step));
    if (e.key === inc) setRatio((r) => Math.min(max, r + step));
  };

  return (
    <div
      ref={container}
      className={`flex min-h-0 min-w-0 ${horizontal ? 'flex-row' : 'flex-col'} ${dragging ? 'select-none' : ''} ${className}`}
    >
      <div className="min-h-0 min-w-0 overflow-hidden" style={{ flexBasis: `${ratio * 100}%`, flexGrow: 0, flexShrink: 0 }}>
        {first}
      </div>
      <div
        role="separator"
        aria-orientation={horizontal ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(ratio * 100)}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onKeyDown={onKeyDown}
        onDoubleClick={() => setRatio(initial)}
        className={`group relative z-10 flex shrink-0 items-center justify-center outline-none ${
          horizontal ? 'w-2 cursor-col-resize' : 'h-2 cursor-row-resize'
        }`}
      >
        <span
          className={`rounded-full transition-colors group-hover:bg-violet-500 group-focus-visible:bg-violet-500 ${
            dragging ? 'bg-violet-500' : 'bg-line'
          } ${horizontal ? 'h-8 w-1' : 'h-1 w-8'}`}
        />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{second}</div>
    </div>
  );
}
