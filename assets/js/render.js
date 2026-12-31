import { COPYRIGHT, CHORD_BY_FINGERS, CHORD_ZONE, HAND_CONNECTIONS, PIANO_TIPS, SITE_URL, STRUM_TIPS } from "./config.js";
import { ctx, video } from "./dom.js";
import { noteFor, noteName } from "./instruments.js";
import { toScreen } from "./layout.js";
import { reducedMotion, state, view } from "./state.js";

const UI_FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif";

export function drawVideo() {
  const { W, H } = state;
  ctx.save();
  ctx.translate(W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, view.dx, view.dy, view.dw, view.dh);
  ctx.restore();
  ctx.fillStyle = "rgba(5, 6, 10, 0.45)";
  ctx.fillRect(0, 0, W, H);
}

export function drawChordZone() {
  const { W, H } = state;
  ctx.fillStyle = "rgba(77,171,247,0.07)";
  ctx.fillRect(0, 0, W * CHORD_ZONE, H);
  ctx.strokeStyle = "rgba(77,171,247,0.35)";
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(W * CHORD_ZONE, 0);
  ctx.lineTo(W * CHORD_ZONE, H);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#9aa4b2";
  ctx.font = `600 11px ${UI_FONT}`;
  ctx.fillText("CHORD HAND", 18, 88);
  ctx.fillStyle = "#fff";
  ctx.font = `800 44px ${UI_FONT}`;
  ctx.fillText(state.currentChord || "open", 16, 134);
  drawChordLegend();
}

// Finger count -> chord, with the current chord highlighted, so nobody has to memorise it.
function drawChordLegend() {
  const rowH = 26, top = 166;
  CHORD_BY_FINGERS.forEach((chord, fingers) => {
    const y = top + fingers * rowH;
    const active = chord === state.currentChord;
    if (active) {
      ctx.fillStyle = "rgba(245,200,76,0.16)";
      ctx.beginPath();
      ctx.roundRect(10, y - 17, 96, 24, 6);
      ctx.fill();
    }
    ctx.font = `500 13px ${UI_FONT}`;
    ctx.fillStyle = active ? "#f5c84c" : "#7d8898";
    ctx.fillText(fingers === 0 ? "fist" : String(fingers), 18, y);
    ctx.font = `700 14px ${UI_FONT}`;
    ctx.fillStyle = active ? "#f5c84c" : "#c7ced9";
    ctx.fillText(chord, 62, y);
  });
}

export function drawStrings() {
  for (const s of state.strings) {
    const midi = noteFor(s.i);
    const muted = midi == null;
    s.amp *= 0.92;
    s.phase += 0.9;
    ctx.save();
    ctx.strokeStyle = muted ? "rgba(140,140,150,0.35)" : s.color;
    ctx.shadowColor = s.color;
    ctx.shadowBlur = muted ? 0 : 8 + s.amp * 2;
    ctx.lineWidth = state.mode === "guitar" ? 1.5 + (5 - s.i) * 0.5 : 2;
    ctx.beginPath();
    const len = s.x1 - s.x0;
    for (let k = 0; k <= 60; k++) {
      const x = s.x0 + (len * k) / 60;
      const y = s.y + Math.sin(s.phase + k * 0.5) * s.amp * Math.sin(Math.PI * (k / 60));
      k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = muted ? "rgba(140,140,150,0.6)" : "#e6e9ef";
    ctx.font = `600 12px ${UI_FONT}`;
    ctx.fillText(muted ? "x" : noteName(midi), s.x1 - 34, s.y - 8);
  }
}

export function drawPads() {
  for (const pad of state.pads) {
    pad.flash *= 0.88;
    ctx.save();
    ctx.shadowColor = pad.color;
    ctx.shadowBlur = 10 + pad.flash * 40;
    ctx.strokeStyle = pad.color;
    ctx.lineWidth = 3;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + pad.flash * 0.35})`;
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, pad.r * (1 + pad.flash * 0.08), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#e6e9ef";
    ctx.font = `700 14px ${UI_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(pad.label, pad.x, pad.y + 5);
    ctx.textAlign = "left";
  }
}

export function drawKeys() {
  const { keys } = state;
  if (!keys.length) return;
  for (const black of [false, true]) {
    for (const k of keys) {
      if (k.black !== black) continue;
      k.lit *= 0.9;
      const y = k.y + k.lit * 5;                  // pressed keys dip slightly
      ctx.save();
      if (k.lit > 0.02) {
        ctx.shadowColor = "#f5c84c";
        ctx.shadowBlur = 30 * k.lit;
      }
      ctx.fillStyle = black ? "rgba(12,14,20,0.92)" : "rgba(240,244,250,0.16)";
      ctx.beginPath();
      ctx.roundRect(k.x + 1, y, k.w - 2, k.h, [0, 0, 6, 6]);
      ctx.fill();
      if (k.lit > 0.02) {
        ctx.fillStyle = `rgba(245,200,76,${k.lit * 0.75})`;
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
      if (!black) {
        ctx.fillStyle = k.lit > 0.2 ? "#14120a" : "rgba(230,233,239,0.7)";
        ctx.font = `600 11px ${UI_FONT}`;
        ctx.textAlign = "center";
        ctx.fillText(noteName(k.midi), k.x + k.w / 2, y + k.h - 12);
        ctx.textAlign = "left";
      }
    }
  }
}

export function drawSparks() {
  const { sparks } = state;
  if (reducedMotion.matches) {
    sparks.length = 0;
    return;
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life -= 0.03;
    if (p.life <= 0) { sparks.splice(i, 1); continue; }
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;
}

export function drawHand(lms, isChordHand) {
  const pts = lms.map(toScreen);
  ctx.strokeStyle = isChordHand ? "#4dabf7" : "#ff4d4d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const [a, b] of HAND_CONNECTIONS) {
    ctx.moveTo(pts[a].x, pts[a].y);
    ctx.lineTo(pts[b].x, pts[b].y);
  }
  ctx.stroke();
  ctx.fillStyle = "#a3e635";
  for (const p of pts) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (isChordHand) return;
  // Glow on the fingertips that actually play, so it is clear which fingers count.
  ctx.save();
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "#fff";
  ctx.shadowBlur = 18;
  for (const tip of state.mode === "piano" ? PIANO_TIPS : STRUM_TIPS) {
    ctx.beginPath();
    ctx.arc(pts[tip].x, pts[tip].y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Drawn into the canvas, so it is burned into every recorded video.
export function drawWatermark() {
  const { W, H } = state;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 4;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = `700 14px ${UI_FONT}`;
  ctx.fillText("AIR STRINGS · " + state.mode.toUpperCase(), 16, H - 18);
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fillText(COPYRIGHT, W - 16, H - 36);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = `12px ${UI_FONT}`;
  ctx.fillText(SITE_URL, W - 16, H - 18);
  ctx.restore();
}
