// Shared mutable state, read and written by the other modules.
export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

export const state = {
  W: 0,
  H: 0,
  mode: "guitar",
  currentChord: null,
  strings: [],
  pads: [],
  keys: [],
  sparks: [],
};

// Where the video is drawn on screen; see updateView in layout.js.
export const view = { dx: 0, dy: 0, dw: 1, dh: 1 };
