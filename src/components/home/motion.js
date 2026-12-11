import { useCallback, useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';

// Motion for the Home page, in three places only: the hero's entrance and count, the small
// card stories below (one plays by itself per group, with a pause button; the rest play
// while hovered), and one scroll moment (the iris on "Meet Brackets"). Everything rests on
// its finished picture under reduced motion and on phones.

const REDUCED = '(prefers-reduced-motion: reduce)';
const PHONE = '(max-width: 639px)';
const FINE = '(hover: hover) and (pointer: fine)';

/** True where nothing should loop: reduced motion or a phone. */
export function useStill() {
  const reduced = useMediaQuery(REDUCED);
  const phone = useMediaQuery(PHONE);
  return reduced || phone;
}

/**
 * A card story: `at` lists when each change lands (ms from the cycle's start), `cycle` is the
 * whole loop (2.5-4 s). Returns the number of changes shown, from 0 (the reset, dimmed) to
 * at.length (the finished picture). It is seeded on the finished picture and rests there for
 * 600 ms before the first cycle.
 *
 * mode 'auto' plays from load and restarts when the pointer or focus enters its card;
 * mode 'hover' holds the finished picture and plays only while the pointer or focus is in.
 */
export function useStory(at, cycle, { mode = 'auto' } = {}) {
  const still = useStill();
  const fine = useMediaQuery(FINE);
  const done = at.length;
  const [step, setStep] = useState(done);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [run, setRun] = useState(0); // bumping it restarts the cycle from the top
  const started = useRef(0);

  const playing = !still && !paused && (mode === 'auto' || (hovered && fine));

  useEffect(() => {
    if (!playing) return;
    const timers = [];
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    const cycleOnce = (delay) => {
      later(delay, () => {
        started.current = performance.now();
        setStep(0);
      });
      at.forEach((ms, i) => later(delay + ms, () => setStep(i + 1)));
      later(delay + cycle, () => cycleOnce(0));
    };
    cycleOnce(run === 0 && mode === 'auto' ? 600 : 0);
    return () => timers.forEach(clearTimeout);
    // `at` and `cycle` are constants of each story
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, run]);

  // Leaving a hover story, pausing, or going still shows the finished picture.
  useEffect(() => {
    if (!playing && !paused) setStep(done);
  }, [playing, paused, done]);

  const enter = useCallback(() => {
    setHovered(true);
    if (mode === 'auto' && performance.now() - started.current > 800) setRun((r) => r + 1);
  }, [mode]);
  const leave = useCallback((e) => {
    if (e?.currentTarget?.contains(e.relatedTarget)) return;
    setHovered(false);
  }, []);

  return {
    step: still ? done : step,
    still,
    paused,
    togglePause: () => setPaused((p) => !p),
    bind: { onPointerEnter: enter, onPointerLeave: leave, onFocus: enter, onBlur: leave },
  };
}

// ---------- iris-opens (the page's dealt moment) ----------
// The section keeps its own ground edge to edge. Inside it, a stage inset by an even gutter
// holds the ground of the section before it, and a disc opens in the middle of what is on
// screen, with a hairline accent ring at its edge, until it has uncovered the whole stage.
// Each block (a heading, paragraph, button...) stays invisible until the disc holds all of
// it, then fades in whole, so the edge never cuts a word. Scrubbed to the scroll position (of
// whatever scrolls the page), no pin; done by the time the section's top is a fifth of the way
// down the visible area, and from then on it stays open. Phones, reduced motion
// and no script: no stage, every block as it is. Ported from the taste-skill moment.

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const BLOCK = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,label,a,button,img,svg,figure,[data-moment-block]';

function blocks(root, skip) {
  const list = [];
  const walk = (el) => {
    for (const c of el.children) {
      if (skip.includes(c)) continue;
      const own = [...c.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (c.matches(BLOCK) || own) list.push({ el: c, was: c.style.opacity, l: 0, t: 0, r: 0, b: 0 });
      else walk(c);
    }
  };
  walk(root);
  const measure = () => {
    const rr = root.getBoundingClientRect();
    for (const b of list) {
      const r = b.el.getBoundingClientRect();
      b.l = r.left - rr.left;
      b.t = r.top - rr.top;
      b.r = r.right - rr.left;
      b.b = r.bottom - rr.top;
    }
  };
  measure();
  const set = (fn) => {
    for (const b of list) {
      const o = fn(b);
      b.el.style.opacity = o >= 0.999 ? b.was : o <= 0 ? '0' : o.toFixed(3);
    }
  };
  const release = () => list.forEach((b) => (b.el.style.opacity = b.was));
  return { measure, set, release };
}

// The nearest ancestor that scrolls vertically, or null for the window.
function scrollParent(el) {
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(p).overflowY)) return p;
  }
  return null;
}

/** Mounts the iris on the section `ref` points at; `onOpen` fires once it has fully opened (or at once when still). */
export function useIris(ref, onOpen) {
  const still = useStill();
  const opened = useRef(onOpen);
  useEffect(() => {
    opened.current = onOpen;
  }, [onOpen]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (still) {
      opened.current?.();
      return;
    }
    const stage = document.createElement('div');
    stage.className = 'cc-iris__stage';
    stage.setAttribute('aria-hidden', 'true');
    const cover = document.createElement('div');
    cover.className = 'cc-iris__cover';
    const ring = document.createElement('div');
    ring.className = 'cc-iris__ring';
    stage.append(cover, ring);
    root.append(stage);
    root.classList.add('cc-iris');

    const bl = blocks(root, [stage]);
    // The page may scroll inside an element (the app scrolls <main>, not the window): measure
    // against the nearest scrolling ancestor's visible box, and fall back to the window.
    const scroller = scrollParent(root);
    let open = false;
    let alive = true;
    let raf = 0;

    // Fully open, for good: the stage goes and every block is shown. Once open it stays open,
    // so nothing can be hidden again, and it is also the way out of anything going wrong.
    const finish = () => {
      if (open) return;
      open = true;
      root.style.setProperty('--iris-r', '9999px');
      root.classList.add('is-open');
      bl.release();
      opened.current?.();
    };

    const draw = () => {
      const view = scroller ? scroller.getBoundingClientRect() : null;
      const top = Math.max(0, view ? view.top : 0);
      const bottom = Math.min(innerHeight, view ? view.bottom : innerHeight);
      const vh = Math.max(1, bottom - top);
      const r = root.getBoundingClientRect();
      // done by the time the section's top is a fifth of the way down the visible area
      const u = clamp((vh * 0.98 - (r.top - top)) / (vh * 0.78));
      const t = 1 - (1 - u) * (1 - u); // quick at first, so the words have time on screen
      if (t >= 0.999) return finish();
      const sr = stage.getBoundingClientRect();
      const gx = sr.left - r.left;
      const gy = sr.top - r.top;
      const v0 = Math.max(top, sr.top);
      const v1 = Math.min(bottom, sr.bottom);
      const cx = sr.width / 2;
      const cy = v0 - sr.top + Math.max(0, v1 - v0) / 2;
      const R = Math.hypot(Math.max(cx, sr.width - cx), Math.max(cy, sr.height - cy)) + 2;
      const rad = t * R;
      root.style.setProperty('--iris-cx', `${cx.toFixed(1)}px`);
      root.style.setProperty('--iris-cy', `${cy.toFixed(1)}px`);
      root.style.setProperty('--iris-r', `${rad.toFixed(1)}px`);
      const soft = Math.max(48, R * 0.12);
      bl.set((b) => {
        const x0 = b.l - gx;
        const x1 = b.r - gx;
        const y0 = b.t - gy;
        const y1 = b.b - gy;
        const d = Math.hypot(Math.max(Math.abs(x0 - cx), Math.abs(x1 - cx)), Math.max(Math.abs(y0 - cy), Math.abs(y1 - cy)));
        return smooth(0, 1, (rad - d) / soft);
      });
    };
    const tick = () => {
      raf = 0;
      if (!alive || open) return;
      try {
        draw();
      } catch {
        finish(); // a wrong animation is fine; hidden content is not
      }
    };
    const req = () => {
      if (alive && !open && !raf) raf = requestAnimationFrame(tick);
    };
    const remeasure = () => {
      if (!alive || open) return;
      bl.measure();
      req();
    };

    // Redraw on any scroll: capture on document catches <main> and every other scroller
    // (scroll events do not bubble); the window listeners stay for window scrolling.
    const opts = { capture: true, passive: true };
    document.addEventListener('scroll', req, opts);
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    const ro = new ResizeObserver(remeasure);
    ro.observe(root);
    document.fonts?.ready.then(remeasure);
    // A second, independent signal: the observer reports as the section moves on screen,
    // whatever scrolls it. It redraws, and once the section is past the point where the
    // reveal should be done (its top in the top 15% of the screen, or all of it on screen)
    // it opens it outright: the safety net if the scroll-driven path ever misses.
    const io = new IntersectionObserver(
      ([e]) => {
        const rootTop = e.rootBounds?.top ?? 0;
        const rootH = e.rootBounds?.height || innerHeight;
        const past = e.boundingClientRect.top - rootTop <= rootH * 0.15 || e.intersectionRatio >= 0.98;
        if (e.isIntersecting && past) finish();
        else req();
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    io.observe(root);
    req(); // already past the open point on mount (a reload while scrolled there): opens at once

    return () => {
      alive = false;
      document.removeEventListener('scroll', req, opts);
      removeEventListener('scroll', req);
      removeEventListener('resize', req);
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      bl.release();
      stage.remove();
      root.classList.remove('cc-iris', 'is-open');
      root.style.removeProperty('--iris-r');
    };
  }, [ref, still]);
}
