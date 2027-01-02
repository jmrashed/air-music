import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SETTINGS, SPEED_AT_HIGH_SENSITIVITY, SPEED_AT_LOW_SENSITIVITY,
} from "../assets/js/config.js";

// Settings load once at import time. Give each test its own module instance.
function loadSettings(t, stored) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => stored },
  });
  return import(`../assets/js/settings.js?test=${encodeURIComponent(t.name)}`);
}

test("malformed JSON falls back to the defaults", async t => {
  const { settings } = await loadSettings(t, "{");
  assert.deepEqual(settings, DEFAULT_SETTINGS);
});

test("invalid fields fall back individually without losing valid values", async t => {
  const { settings } = await loadSettings(t, JSON.stringify({
    volume: "0.4", sensitivity: null, stats: true, mode: "unknown",
  }));
  assert.deepEqual(settings, { ...DEFAULT_SETTINGS, stats: true });
});

test("high sensitivity is clamped and gives the lowest speed threshold", async t => {
  const { settings, minSpeed } = await loadSettings(t, JSON.stringify({
    volume: -1, sensitivity: 2, stats: "false", mode: "piano",
  }));
  assert.deepEqual(settings, { volume: 0, sensitivity: 1, stats: DEFAULT_SETTINGS.stats, mode: "piano" });
  assert.equal(minSpeed(), SPEED_AT_HIGH_SENSITIVITY);
});

test("low sensitivity is clamped and the threshold tracks live edits", async t => {
  const { settings, minSpeed } = await loadSettings(t, JSON.stringify({ volume: 2, sensitivity: -1 }));
  assert.equal(settings.volume, 1);
  assert.equal(settings.sensitivity, 0);
  assert.equal(minSpeed(), SPEED_AT_LOW_SENSITIVITY);
  settings.sensitivity = 0.5;
  assert.equal(minSpeed(), (SPEED_AT_LOW_SENSITIVITY + SPEED_AT_HIGH_SENSITIVITY) / 2);
});
