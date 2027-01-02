import { CHORD_ZONE, HARP, OPEN, PADS, PAD_RADIUS } from "./config.js";
import { canvas, ctx, video } from "./dom.js";
import { pianoKeys } from "./piano.js";
import { state, view } from "./state.js";

export function resize() {
  const dpr = window.devicePixelRatio || 1;
  state.W = window.innerWidth; state.H = window.innerHeight;
  canvas.width = state.W * dpr; canvas.height = state.H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  updateView();
  layout();
}

// Matches object-fit: cover, so landmarks land where the hand is drawn.
function updateView() {
  const { W, H } = state;
  const vw = video.videoWidth || 1280, vh = video.videoHeight || 720;
  const s = Math.max(W / vw, H / vh);
  view.dw = vw * s; view.dh = vh * s;
  view.dx = (W - view.dw) / 2; view.dy = (H - view.dh) / 2;
}

export function toScreen(lm) {
  return { x: state.W - (view.dx + lm.x * view.dw), y: view.dy + lm.y * view.dh };
}

export function layout() {
  const { W, H, mode } = state;
  state.strings = []; state.pads = []; state.keys = [];
  if (mode === "piano") {
    state.keys = pianoKeys(W, H);
    return;
  }
  if (mode === "drums") {
    const r = Math.min(W, H) * PAD_RADIUS;
    state.pads = PADS.map(p => ({ ...p, x: p.fx * W, y: p.fy * H, r, flash: 0, lastHit: 0 }));
    return;
  }
  const n = mode === "guitar" ? OPEN.length : HARP.length;
  const x0 = W * ((mode === "guitar" ? CHORD_ZONE : 0) + 0.05);
  const top = H * 0.2, bottom = H * 0.8;
  for (let i = 0; i < n; i++) {
    state.strings.push({ i, y: top + (bottom - top) * (i / (n - 1)), x0, x1: W * 0.97, amp: 0, phase: 0, lastHit: 0, color: `hsl(${(i / n) * 300}, 90%, 65%)` });
  }
}
