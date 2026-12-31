// Pistol gesture and hit logic for Ghost Hunt. Pure functions over screen-space points, so they run under Node (tests/shooter.test.mjs).
import { SHOT_COOLDOWN_MS, THUMB_MIN_DROP, THUMB_PEAK_DECAY_PER_S, THUMB_REARM, THUMB_SNAP } from "./config.js";

// How far the thumb tip is from the index finger, relative to hand size: roughly 0.8 with the thumb up, 0.25 with it snapped down.
export function thumbOpen(pts) {
  const d = (a, b) => Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y);
  // The longest palm edge keeps the scale stable when the hand points at the camera and the others foreshorten.
  return Math.min(d(4, 5), d(4, 6), d(4, 10)) / Math.max(d(0, 5), d(5, 17), d(0, 17));
}

// A quick drop of the thumb fires once; lifting it a little reloads. Returns true on the frame the shot goes off.
// The drop is measured against the hand's own recent peak, not a fixed pose, so small thumbs, odd angles and half snaps all work.
export function trigger(hand, open, now) {
  const dt = now - (hand.t ?? now);
  hand.t = now;
  if (!hand.cocked) {
    hand.low = Math.min(hand.low, open);
    if (open > hand.low + THUMB_REARM) { hand.cocked = true; hand.peak = open; }
    return false;
  }
  hand.peak = Math.max(open, (hand.peak ?? open) - (THUMB_PEAK_DECAY_PER_S * dt) / 1000);
  if (hand.peak - open < THUMB_MIN_DROP || open > hand.peak * THUMB_SNAP) return false;
  hand.cocked = false;
  hand.low = open;
  if (now - hand.lastShot < SHOT_COOLDOWN_MS) return false;
  hand.lastShot = now;
  return true;
}

// MediaPipe does not keep hands in a stable order, so each wrist is matched to the nearest hand from the previous frame.
export function matchHands(tracks, wrists, maxDist) {
  const free = [...tracks];
  return wrists.map(w => {
    let bestI = -1, bestD = maxDist;
    free.forEach((t, i) => {
      const dist = Math.hypot(t.wx - w.x, t.wy - w.y);
      if (dist < bestD) { bestD = dist; bestI = i; }
    });
    const track = bestI >= 0 ? free.splice(bestI, 1)[0] : { cocked: true, lastShot: -Infinity, aims: [] };
    track.wx = w.x; track.wy = w.y;
    return track;
  });
}

// Where the hand was aiming at time t: the newest sample at or before t, else the oldest one kept.
export function aimAt(aims, t) {
  for (let i = aims.length - 1; i >= 0; i--) if (aims[i].t <= t) return aims[i];
  return aims[0];
}

// The living ghost nearest to p, if p is within `assist` px of its edge.
export function hitGhost(ghosts, p, assist) {
  let best = null, bestD = assist;
  for (const g of ghosts) {
    if (g.dead) continue;
    const dist = Math.hypot(g.x - p.x, g.y - p.y) - g.r;
    if (dist < bestD) { bestD = dist; best = g; }
  }
  return best;
}
