import { useEffect, useEffectEvent, useState } from 'react';

export const SPEEDS = [
  { label: '0.25×', ms: 900 },
  { label: '0.5×', ms: 500 },
  { label: '1×', ms: 260 },
  { label: '2×', ms: 120 },
  { label: '4×', ms: 50 },
  { label: '8×', ms: 16 },
];

// Steps through `total` frames. Playback resets to the start whenever `resetKey` changes.
export function usePlayer(total, speedIndex, resetKey) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [prevKey, setPrevKey] = useState(resetKey);
  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setIndex(0);
    setPlaying(false);
  }
  const atEnd = index >= total - 1;
  const isPlaying = playing && !atEnd;

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => setIndex((i) => Math.min(total - 1, i + 1)), SPEEDS[speedIndex].ms);
    return () => clearTimeout(t);
  }, [isPlaying, index, total, speedIndex]);

  const controls = {
    index,
    total,
    isPlaying,
    atEnd,
    toggle: () => {
      if (atEnd) {
        setIndex(0);
        setPlaying(true);
      } else setPlaying((p) => !p);
    },
    pause: () => setPlaying(false),
    step: (d) => {
      setPlaying(false);
      setIndex((i) => Math.max(0, Math.min(total - 1, i + d)));
    },
    seek: (i) => {
      setPlaying(false);
      setIndex(i);
    },
  };

  // Keyboard: space = play/pause, ←/→ = step (ignored while typing in a field).
  const onKey = useEffectEvent((e) => {
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === ' ') {
      e.preventDefault();
      controls.toggle();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      controls.step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      controls.step(-1);
    }
  });
  useEffect(() => {
    const h = (e) => onKey(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  return controls;
}
