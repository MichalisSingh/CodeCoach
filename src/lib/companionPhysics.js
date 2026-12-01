// Tiny 2D physics for the roaming mascot. Pure functions so they can be unit tested.
//
// A body is { x, y, vx, vy } where (x, y) is the centre-bottom (the feet) in viewport
// pixels. Surfaces are horizontal segments { x1, x2, y, id } the mascot can stand on
// (the floor and the top edges of panels). Units are px and "frames" (dt = 1 at 60 fps).

export const PHYS = {
  size: 60, // rendered mascot size (px)
  gravity: 0.6,
  airDrag: 0.992,
  bounce: 0.42, // fraction of speed kept when bouncing
  bounceMin: 5, // vertical impact below this lands instead of bouncing
  walkSpeed: 1.15,
  edgePad: 10, // can't stand closer than this to a surface edge
  maxThrow: 32,
  dizzyImpact: 17, // landing harder than this makes the mascot dizzy
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Advance a falling/thrown body by dt. Returns { body, landedOn, impact, bounced }. */
export function stepAir(body, dt, surfaces, bounds) {
  const half = PHYS.size / 2;
  let { x, y, vx, vy } = body;
  vy += PHYS.gravity * dt;
  vx *= PHYS.airDrag ** dt;
  vy = clamp(vy, -PHYS.maxThrow * 1.5, PHYS.maxThrow * 1.5);
  let nx = x + vx * dt;
  let ny = y + vy * dt;
  let bounced = false;

  // Walls
  if (nx < bounds.left + half) {
    nx = bounds.left + half;
    vx = Math.abs(vx) * PHYS.bounce;
    bounced = true;
  } else if (nx > bounds.right - half) {
    nx = bounds.right - half;
    vx = -Math.abs(vx) * PHYS.bounce;
    bounced = true;
  }
  // Ceiling (the top of the mascot can't pass bounds.top)
  if (ny - PHYS.size < bounds.top) {
    ny = bounds.top + PHYS.size;
    vy = Math.abs(vy) * PHYS.bounce;
    bounced = true;
  }

  // Landing: the first surface we cross while moving down, within its horizontal span.
  if (vy > 0) {
    let hit = null;
    for (const s of surfaces) {
      if (y <= s.y + 0.5 && ny >= s.y && nx >= s.x1 + PHYS.edgePad && nx <= s.x2 - PHYS.edgePad) {
        if (!hit || s.y < hit.y) hit = s;
      }
    }
    if (hit) {
      const impact = vy;
      if (impact > PHYS.bounceMin) {
        return { body: { x: nx, y: hit.y, vx: vx * 0.8, vy: -impact * PHYS.bounce }, landedOn: null, impact, bounced: true };
      }
      return { body: { x: nx, y: hit.y, vx: 0, vy: 0 }, landedOn: hit, impact, bounced: false };
    }
  }
  return { body: { x: nx, y: ny, vx, vy }, landedOn: null, impact: 0, bounced };
}

/** Is a standing body still supported by its surface? */
export function supported(body, surface) {
  return Boolean(surface) && Math.abs(body.y - surface.y) < 2 && body.x >= surface.x1 + PHYS.edgePad - 1 && body.x <= surface.x2 - PHYS.edgePad + 1;
}

/**
 * Keep a standing body on its surface after the layout moves (e.g. a resized pane).
 * Finds the surface with the same id in the fresh list and moves the body to its new height.
 * Returns { body, surface }; surface is null if it's gone, so the body falls.
 */
export function followSurface(body, surface, surfaces) {
  const next = surface && surfaces.find((s) => s.id === surface.id);
  if (!next) return { body, surface: null };
  return { body: { ...body, y: next.y }, surface: next };
}

/** Walk toward targetX along a surface. Returns { body, arrived }. */
export function stepWalk(body, dt, surface, targetX) {
  const lo = surface.x1 + PHYS.edgePad;
  const hi = surface.x2 - PHYS.edgePad;
  const goal = clamp(targetX, lo, hi);
  const dir = Math.sign(goal - body.x);
  const nx = body.x + dir * PHYS.walkSpeed * dt;
  const arrived = dir === 0 || (dir > 0 ? nx >= goal : nx <= goal);
  return { body: { ...body, x: arrived ? goal : nx, y: surface.y, vx: arrived ? 0 : dir * PHYS.walkSpeed, vy: 0 }, arrived };
}

/** Initial velocity for a jump that lands on (tx, ty), arcing `apex` px above the higher end. */
export function jumpVelocity(from, tx, ty, apex = 50) {
  const g = PHYS.gravity;
  const peakY = Math.min(from.y, ty) - apex; // remember: y grows downward
  const vy = -Math.sqrt(2 * g * (from.y - peakY));
  const fall = ty - peakY;
  const t = -vy / g + Math.sqrt((2 * fall) / g);
  // Compensate for air drag: distance covered = vx · (1 − dᵗ) / (1 − d).
  const d = PHYS.airDrag;
  return { vx: ((tx - from.x) * (1 - d)) / (1 - d ** t), vy };
}

/** Clamp a release velocity so throws feel fun but not chaotic. */
export function throwVelocity(vx, vy) {
  const speed = Math.hypot(vx, vy);
  if (speed <= PHYS.maxThrow) return { vx, vy };
  const k = PHYS.maxThrow / speed;
  return { vx: vx * k, vy: vy * k };
}
