import test from "node:test";
import assert from "node:assert/strict";
import { countExtendedFingers } from "../assets/js/gestures.js";
import { pianoKeys } from "../assets/js/piano.js";

function closedHand() {
  const points = Array.from({ length: 21 }, () => ({ x: 0, y: 1 }));
  points[0] = { x: 0, y: 0 };
  return points;
}

test("each extended finger adds one, including the thumb", () => {
  const points = closedHand();
  assert.equal(countExtendedFingers(points), 0);
  for (const [i, tip] of [8, 12, 16, 20, 4].entries()) {
    points[tip].y = 2;
    assert.equal(countExtendedFingers(points), i + 1);
  }
});

test("a fingertip must be more than 15% farther from the wrist than its joint", () => {
  const points = closedHand();
  points[8].y = 1.15;
  assert.equal(countExtendedFingers(points), 0);
  points[8].y = 1.16;
  assert.equal(countExtendedFingers(points), 1);
});

test("thumb extension uses distance from the index base", () => {
  const points = closedHand();
  points[4].x = 0.55;
  assert.equal(countExtendedFingers(points), 0);
  points[4].x = 0.56;
  assert.equal(countExtendedFingers(points), 1);
});

test("the piano spans C4 through C6 with no missing or repeated keys", () => {
  const keys = pianoKeys(1200, 800);
  assert.deepEqual(keys.map(key => key.midi), Array.from({ length: 25 }, (_, i) => 60 + i));
  assert.deepEqual(keys.filter(key => key.black).map(key => key.midi),
    [61, 63, 66, 68, 70, 73, 75, 78, 80, 82]);
});

test("black keys are centered between adjacent white keys", () => {
  const keys = pianoKeys(375, 667);
  for (const [i, key] of keys.entries()) {
    if (!key.black) continue;
    assert.ok(key.h < keys[i - 1].h && key.w < keys[i - 1].w);
    const center = key.x + key.w / 2;
    assert.ok(Math.abs(center - (keys[i - 1].x + keys[i - 1].w)) < 1e-9);
    assert.ok(Math.abs(center - keys[i + 1].x) < 1e-9);
  }
});
