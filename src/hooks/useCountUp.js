import { useEffect, useRef, useState } from 'react';

const reducedMotion = () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// Animates a number from its previously shown value to `target` (ease-out). Under
// reduced motion, or for non-numeric targets, it returns `target` directly.
export function useCountUp(target, duration = 900) {
  const animate = typeof target === 'number' && !reducedMotion();
  const [value, setValue] = useState(animate ? 0 : target);
  const shown = useRef(animate ? 0 : target);

  useEffect(() => {
    if (!animate) return;
    const start = performance.now();
    const origin = typeof shown.current === 'number' ? shown.current : 0;
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const v = Math.round(origin + (target - origin) * (1 - (1 - p) ** 3));
      shown.current = v;
      setValue(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, animate]);

  return animate ? value : target;
}
