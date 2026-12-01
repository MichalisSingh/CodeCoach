import { useEffect, useRef, useState } from 'react';
import { useProgress } from '../../context/progress';
import { MASCOT_NAME } from '../../data/mascotLines';
import { PHYS, followSurface, jumpVelocity, stepAir, stepWalk, supported, throwVelocity } from '../../lib/companionPhysics';
import { MascotFigure } from './MascotFigure';
import { CoachBubble } from './CoachBubble';

const S = PHYS.size;
const TOP = 60; // below the sticky navbar
const TYPING_CALM_MS = 3500; // stay still while the user is typing
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const reducedMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// Horizontal surfaces Brackets can stand on: elements marked [data-perch] (top edge, or
// bottom edge for data-perch="bottom") plus the floor. On narrow screens the layout
// scrolls, so only the floor is used.
function collectSurfaces() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const floor = { x1: 0, x2: W, y: H - 2, id: 'floor' };
  if (W < 1024) return { surfaces: [floor], home: { surface: floor, x: W - S } };
  const surfaces = [];
  let home = null;
  document.querySelectorAll('[data-perch]').forEach((el, i) => {
    const r = el.getBoundingClientRect();
    const y = el.dataset.perch === 'bottom' ? r.bottom - 3 : r.top;
    if (r.width < S * 1.5 || y < TOP + S * 0.7 || y > H) return;
    const s = { x1: r.left, x2: r.right, y, id: el.dataset.perchId ?? `perch-${i}` };
    surfaces.push(s);
    if (el.hasAttribute('data-companion-home')) home = { surface: s, x: r.left + S * 0.9 };
  });
  surfaces.push(floor);
  return { surfaces, home: home ?? { surface: floor, x: W - S } };
}

/**
 * A free-roaming, draggable, throwable companion. Physics runs in a rAF loop that writes
 * transforms straight to the DOM (no React re-render per frame); React state only changes
 * when the phase changes (standing / walking / airborne / dragged).
 */
export function Companion({ coach }) {
  const { state } = useProgress();
  const roam = state.settings.companionRoam ?? true;

  const wrapRef = useRef(null);
  const innerRef = useRef(null);
  const bubbleRef = useRef(null);
  const buttonRef = useRef(null);
  const focusInBubble = useRef(false);

  const [phase, setPhaseState] = useState(() => (reducedMotion() ? 'stand' : 'air')); // 'stand' | 'walk' | 'air' | 'drag'
  const [dizzy, setDizzy] = useState(false);
  const [hint, setHint] = useState(true); // first-time "drag me" tip

  // Live values the animation loop reads without re-subscribing.
  const live = useRef({});
  useEffect(() => {
    live.current = { roam, coach };
  });

  const sim = useRef(null);
  const setPhase = (p) => {
    if (sim.current) sim.current.phase = p;
    setPhaseState(p);
  };

  // ---------- the simulation loop ----------
  useEffect(() => {
    const reduced = reducedMotion();
    const world = collectSurfaces();
    const start = world.home;
    const s = {
      phase: reduced ? 'stand' : 'air',
      body: { x: start.x, y: reduced ? start.surface.y : TOP + S + 4, vx: 0, vy: 0 },
      surface: reduced ? start.surface : null,
      world,
      target: null,
      rot: 0,
      squash: 0,
      arms: [0, 0],
      facing: 1,
      grab: null,
      pointer: { x: start.x, y: 0 },
      nextActionAt: performance.now() + 4000,
      frame: 0,
      t: 0,
      lastCelebrate: false,
      dizzyUntil: 0,
    };
    sim.current = s;

    const onPointerMove = (e) => {
      s.pointer = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // `now` is rAF time (ms since page load); keystroke times are wall-clock (Date.now()).
    const sinceKey = () => Date.now() - live.current.coach.lastKeyAt();

    const decide = (now) => {
      const { roam: canRoam, coach: c } = live.current;
      const typing = sinceKey() < TYPING_CALM_MS;
      const home = s.world.home;
      // While the user types, head back to the bench and stay put.
      if (typing || c.bubble || c.mood === 'sleepy' || document.hidden || reduced) {
        if (typing && !reduced && canRoam && s.surface && (s.surface.id !== home.surface.id || Math.abs(s.body.x - home.x) > 6)) {
          if (s.surface.id === home.surface.id) {
            s.target = home.x;
            setPhase('walk');
          } else {
            jumpTo(home.surface, home.x);
          }
        }
        s.nextActionAt = now + rand(2500, 5000);
        return;
      }
      if (!canRoam) return;
      const r = Math.random();
      const others = s.world.surfaces.filter((x) => x.id !== s.surface.id && x.x2 - x.x1 > S * 2);
      if (r < 0.55) {
        s.target = clamp(s.body.x + rand(-260, 260), s.surface.x1 + PHYS.edgePad, s.surface.x2 - PHYS.edgePad);
        setPhase('walk');
      } else if (r < 0.8 && others.length) {
        const to = others[Math.floor(Math.random() * others.length)];
        jumpTo(to, rand(to.x1 + S, to.x2 - S));
      }
      s.nextActionAt = now + rand(3500, 8000);
    };

    const jumpTo = (surface, x) => {
      const v = jumpVelocity(s.body, x, surface.y, 40 + Math.random() * 30);
      s.body = { ...s.body, vx: v.vx, vy: v.vy };
      s.facing = Math.sign(v.vx) || s.facing;
      s.surface = null;
      setPhase('air');
    };

    let raf;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(3, (now - last) / 16.667);
      last = now;
      s.t += dt;
      s.frame += 1;
      const W = window.innerWidth;
      const H = window.innerHeight;
      // Re-measure every frame while standing or walking so Brackets rides along when a
      // pane is resized; otherwise twice a second is enough.
      const grounded = s.phase === 'stand' || s.phase === 'walk';
      if (grounded || s.frame % 30 === 0) s.world = collectSurfaces();
      if (grounded && s.surface) ({ body: s.body, surface: s.surface } = followSurface(s.body, s.surface, s.world.surfaces));
      const bounds = { left: 0, right: W, top: TOP };
      const { coach: c } = live.current;

      // Celebrate with a hop when a submission is accepted.
      if (c.celebrating && !s.lastCelebrate && s.phase === 'stand' && !reduced) {
        s.body = { ...s.body, vy: -10.5, vx: 0 };
        s.surface = null;
        setPhase('air');
      }
      s.lastCelebrate = c.celebrating;

      let armTarget = [0, 0];
      let rotTarget = 0;

      if (s.phase === 'drag' && s.grab) {
        const tx = s.pointer.x - s.grab.dx;
        const ty = s.pointer.y - s.grab.dy;
        const k = Math.min(1, 0.38 * dt);
        const nx = clamp(s.body.x + (tx - s.body.x) * k, S / 2, W - S / 2);
        const ny = clamp(s.body.y + (ty - s.body.y) * k, TOP + S, H);
        s.body = { x: nx, y: ny, vx: (nx - s.body.x) / dt, vy: (ny - s.body.y) / dt };
        rotTarget = clamp(-s.body.vx * 2.4, -45, 45); // dangles like a ragdoll
        armTarget = [clamp(-30 + s.body.vy * 3, -80, 30), clamp(30 - s.body.vy * 3, -30, 80)];
      } else if (s.phase === 'air') {
        const r = stepAir(s.body, dt, s.world.surfaces, bounds);
        s.body = r.body;
        if (r.bounced && r.impact) s.squash = Math.min(0.32, r.impact / 45);
        if (r.impact > PHYS.dizzyImpact) {
          if (!s.dizzyUntil) setDizzy(true);
          s.dizzyUntil = now + 1800;
        }
        if (r.landedOn) {
          s.surface = r.landedOn;
          s.squash = Math.min(0.3, 0.08 + r.impact / 50);
          s.nextActionAt = now + rand(1500, 3500);
          setPhase('stand');
        }
        rotTarget = clamp(s.body.vx * 2, -25, 25);
        const flail = Math.sin(s.t * 0.35) * 28;
        armTarget = [-35 + flail, 35 - flail];
      } else if (s.phase === 'walk') {
        if (!supported(s.body, s.surface)) {
          s.surface = null;
          setPhase('air');
        } else {
          const r = stepWalk(s.body, dt, s.surface, s.target ?? s.body.x);
          s.facing = Math.sign(r.body.vx) || s.facing;
          s.body = r.body;
          const swing = Math.sin(s.t * 0.3) * 16;
          armTarget = [swing, swing];
          if (r.arrived) {
            setPhase('stand');
            s.nextActionAt = now + rand(2500, 6000);
          }
        }
      } else if (s.phase === 'stand') {
        if (!supported(s.body, s.surface)) {
          s.surface = null;
          setPhase('air');
        } else if (now >= s.nextActionAt) {
          decide(now);
        } else if (sinceKey() < 300 && live.current.roam && !reduced) {
          // Typing started: react promptly rather than at the next decision.
          s.nextActionAt = now;
        }
      }

      if (s.dizzyUntil && now > s.dizzyUntil) {
        s.dizzyUntil = 0;
        setDizzy(false);
      }

      // Springs for rotation and limbs; squash decays.
      s.rot += (rotTarget - s.rot) * Math.min(1, 0.18 * dt);
      s.arms = s.arms.map((a, i) => a + (armTarget[i] - a) * Math.min(1, 0.25 * dt));
      s.squash *= 0.86 ** dt;

      // ---- write to the DOM ----
      const wrap = wrapRef.current;
      const inner = innerRef.current;
      if (wrap && inner) {
        wrap.style.transform = `translate3d(${s.body.x - S / 2}px, ${s.body.y - S}px, 0)`;
        inner.style.transformOrigin = s.phase === 'drag' ? '50% 12%' : '50% 100%';
        inner.style.transform = `rotate(${s.rot.toFixed(2)}deg) scale(${(s.facing * (1 + s.squash * 0.55)).toFixed(3)}, ${(1 - s.squash).toFixed(3)})`;
        wrap.style.setProperty('--arm-l', `${s.arms[0].toFixed(1)}deg`);
        wrap.style.setProperty('--arm-r', `${s.arms[1].toFixed(1)}deg`);
        // Eyes follow the cursor (mirrored when facing left).
        const dx = s.pointer.x - s.body.x;
        const dy = s.pointer.y - (s.body.y - S * 0.5);
        const len = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, len / 120);
        wrap.style.setProperty('--look-x', `${((dx / len) * 1.7 * reach * s.facing).toFixed(2)}px`);
        wrap.style.setProperty('--look-y', `${((dy / len) * 1.5 * reach).toFixed(2)}px`);
      }
      const bub = bubbleRef.current;
      if (bub) {
        const bw = bub.offsetWidth;
        const bh = bub.offsetHeight;
        const bx = clamp(s.body.x - S * 0.3, 8, W - bw - 8);
        let by = s.body.y - S - bh - 6;
        if (by < TOP + 4) by = Math.min(s.body.y + 6, H - bh - 8);
        bub.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onResize = () => {
      s.world = collectSurfaces();
      s.body = { ...s.body, x: clamp(s.body.x, S / 2, window.innerWidth - S / 2) };
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Restore keyboard focus to Brackets when a bubble that had focus disappears (Esc etc.).
  useEffect(() => {
    if (!coach.bubble && focusInBubble.current) {
      focusInBubble.current = false;
      buttonRef.current?.focus();
    }
  }, [coach.bubble]);

  // ---------- pointer: click to talk, hold to drag, release to throw ----------
  const press = useRef(null);
  const onPointerDown = (e) => {
    if (e.button !== 0 || !sim.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = sim.current;
    s.pointer = { x: e.clientX, y: e.clientY };
    press.current = { x: e.clientX, y: e.clientY, dx: e.clientX - s.body.x, dy: e.clientY - s.body.y, dragging: false };
  };
  const onPointerMove = (e) => {
    const p = press.current;
    if (!p || p.dragging) return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 5) {
      p.dragging = true;
      const s = sim.current;
      s.grab = { dx: p.dx, dy: p.dy };
      s.surface = null;
      setHint(false);
      setPhase('drag');
    }
  };
  const release = () => {
    const p = press.current;
    press.current = null;
    if (!p) return;
    const s = sim.current;
    if (p.dragging) {
      const v = throwVelocity(s.body.vx, s.body.vy);
      s.body = { ...s.body, vx: v.vx, vy: v.vy };
      s.grab = null;
      setPhase('air');
    } else {
      coach.openMenu();
    }
  };

  if (coach.mode === 'off') return null;

  const mood = phase === 'drag' ? 'surprised' : dizzy ? 'dizzy' : phase === 'air' && coach.mood !== 'celebrate' ? 'surprised' : coach.mood;
  const label = `${MASCOT_NAME}, your coach${coach.pending ? ', 1 suggestion' : ''}${coach.muted ? ' (muted on this problem)' : ''}. Press Enter for help. Drag to move.`;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-live="off">
      {coach.bubble && (
        <div
          className="pointer-events-auto absolute left-0 top-0 will-change-transform"
          ref={bubbleRef}
          onFocus={() => (focusInBubble.current = true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) focusInBubble.current = false;
          }}
        >
          <CoachBubble
            key={coach.bubble.text}
            className="animate-pop"
            bubble={coach.bubble}
            onDismiss={coach.dismiss}
            onNotNow={coach.notNow}
            onAfterAction={() =>
              requestAnimationFrame(() => {
                if (focusInBubble.current && !bubbleRef.current?.contains(document.activeElement)) buttonRef.current?.focus();
              })
            }
          />
        </div>
      )}

      <div ref={wrapRef} data-phase={phase} className="cc-companion pointer-events-auto absolute left-0 top-0 will-change-transform" style={{ width: S, height: S }}>
        <button
          ref={buttonRef}
          type="button"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onLostPointerCapture={release}
          onClick={(e) => e.detail === 0 && coach.openMenu() /* keyboard activation */}
          className={`group relative block size-full touch-none select-none rounded-2xl text-violet-500 outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
            phase === 'drag' ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          aria-label={label}
          title={`${MASCOT_NAME}: click for help, drag to move`}
        >
          <div ref={innerRef} className="size-full">
            <MascotFigure mood={mood} size={S} walking={phase === 'walk'} title="" />
          </div>
          {coach.pending && (
            <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-amber-500 text-[10px] font-bold text-white ring-2 ring-canvas">1</span>
          )}
          {hint && !coach.bubble && phase !== 'air' && (
            <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-fg/85 px-2 py-0.5 text-[10px] font-medium text-canvas opacity-0 transition-opacity group-hover:opacity-100">
              Click me · drag me
            </span>
          )}
        </button>
      </div>

      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {coach.bubble ? `${MASCOT_NAME} says: ${coach.bubble.text}${coach.bubble.line ? ` Check line ${coach.bubble.line}.` : ''}` : ''}
      </div>
    </div>
  );
}
