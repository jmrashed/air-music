// Run with: node tests/shooter.test.mjs
import assert from "node:assert/strict";
import { SHOT_COOLDOWN_MS } from "../assets/js/config.js";
import { aimAt, hitGhost, matchHands, thumbOpen, trigger } from "../assets/js/shooter.js";

// A flat hand: wrist at the bottom, knuckles 100 px above it, thumb tip placed by the caller.
function hand(thumb) {
  const pts = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  pts[0] = { x: 50, y: 200 };
  pts[5] = { x: 20, y: 100 };
  pts[6] = { x: 20, y: 60 };
  pts[10] = { x: 45, y: 60 };
  pts[17] = { x: 90, y: 110 };
  pts[4] = thumb;
  return pts;
}

const up = thumbOpen(hand({ x: -60, y: 70 })), down = thumbOpen(hand({ x: 25, y: 85 }));
assert(up > 0.55 && down < 0.38, `thumb up (${up}) reads well above thumb down (${down})`);

const fresh = () => ({ cocked: true, lastShot: -Infinity });
let h = fresh();
assert.equal(trigger(h, down, 0), false, "a hand that appears with its thumb down does not fire");
assert.equal(trigger(h, up, 33), false);
assert.equal(trigger(h, up - 0.05, 66), false, "jitter does not fire");
assert.equal(trigger(h, down, 100), true, "thumb snap fires");
assert.equal(trigger(h, down, 133), false, "holding the thumb down fires once");
assert.equal(trigger(h, down + 0.03, 166), false, "jitter at the bottom does not reload");
trigger(h, up, 200);
assert.equal(trigger(h, down, 100 + SHOT_COOLDOWN_MS - 1), false, "cooldown blocks a double shot");
trigger(h, up, 400);
assert.equal(trigger(h, down, 433), true, "lifting the thumb reloads");

h = fresh();
trigger(h, 0.5, 0);
assert.equal(trigger(h, 0.34, 66), true, "a half snap from a relaxed thumb fires");

h = fresh();
let slow = false;
for (let t = 0, open = 0.8; open > 0.3; t += 33, open -= 0.008) slow = trigger(h, open, t) || slow;
assert.equal(slow, false, "a hand slowly turning away does not fire");

// Four hands keep their own state when MediaPipe reorders them.
let tracks = matchHands([], [{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 600, y: 0 }, { x: 900, y: 0 }], 200);
tracks.forEach((t, i) => (t.id = i));
tracks = matchHands(tracks, [{ x: 910, y: 5 }, { x: 10, y: 5 }, { x: 590, y: 0 }, { x: 310, y: 0 }], 200);
assert.deepEqual(tracks.map(t => t.id), [3, 0, 2, 1]);
assert.equal(matchHands(tracks, [{ x: 450, y: 600 }], 200)[0].id, undefined, "a far-away hand is a new hand");

const aims = [{ t: 0, x: 1 }, { t: 50, x: 2 }, { t: 100, x: 3 }];
assert.equal(aimAt(aims, 60).x, 2);
assert.equal(aimAt(aims, -5).x, 1);

const ghosts = [{ x: 100, y: 100, r: 30 }, { x: 150, y: 100, r: 30, dead: 1 }, { x: 400, y: 100, r: 30 }];
assert.equal(hitGhost(ghosts, { x: 140, y: 100 }, 20), ghosts[0], "dead ghosts are skipped");
assert.equal(hitGhost(ghosts, { x: 445, y: 100 }, 20), ghosts[2], "aim assist reaches just past the edge");
assert.equal(hitGhost(ghosts, { x: 250, y: 100 }, 20), null);

console.log("shooter: all checks passed");
