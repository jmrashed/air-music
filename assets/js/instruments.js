import { CHORDS, CHORD_ZONE, COOLDOWN_MS, HARP, MAX_FRAME_GAP_MS, NOTE_NAMES, OPEN, PIANO_TIPS, STRUM_TIPS } from "./config.js";
import { log } from "./dom.js";
import { playDrum, playNote, playPiano } from "./audio.js";
import { toScreen } from "./layout.js";
import { minSpeed } from "./settings.js";
import { reducedMotion, state } from "./state.js";

const prevTips = new Map();       // "hand:tip" -> {x, y, t}

export const resetMotion = () => {
  prevTips.clear();
  fingers.clear();
};

export const isChordHand = lms => state.mode === "guitar" && toScreen(lms[0]).x < state.W * CHORD_ZONE;

export function noteName(midi) {
  return NOTE_NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
}

export function noteFor(i) {
  if (state.mode === "harp") return HARP[i];
  return (state.currentChord ? CHORDS[state.currentChord] : OPEN)[i];
}

function tipMotion(key, lm, now) {
  const p = toScreen(lm);
  const prev = prevTips.get(key);
  prevTips.set(key, { ...p, t: now });
  if (!prev || now - prev.t > MAX_FRAME_GAP_MS || now <= prev.t) return null;
  const speed = Math.hypot(p.x - prev.x, p.y - prev.y) / ((now - prev.t) / 1000);
  return speed < minSpeed() ? null : { prev, p, speed };
}

function velocityOf(speed) {
  return Math.min(1, (speed - minSpeed()) / 3000 + 0.2);
}

function burst(x, y, color, count) {
  if (reducedMotion.matches) return;
  for (let k = 0; k < count; k++) {
    state.sparks.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, life: 1, color });
  }
}

export function checkStrings(handIdx, lms, now) {
  for (const tip of STRUM_TIPS) {
    const m = tipMotion(handIdx + ":" + tip, lms[tip], now);
    if (!m) continue;
    const { prev, p, speed } = m;
    for (const s of state.strings) {
      if ((prev.y - s.y) * (p.y - s.y) > 0) continue;
      const cx = prev.x + (p.x - prev.x) * ((s.y - prev.y) / (p.y - prev.y || 1e-6));
      if (cx < s.x0 || cx > s.x1 || now - s.lastHit < COOLDOWN_MS) continue;
      s.lastHit = now;
      pluckString(s, cx, speed);
    }
  }
}

function pluckString(s, x, speed) {
  const midi = noteFor(s.i);
  const velocity = velocityOf(speed);
  s.amp = 6 + velocity * 14;
  burst(x, s.y, s.color, 14);
  if (midi == null) {
    log(`> flick ${Math.round(speed)} px/s   -> mute s${s.i + 1}`);
    return;
  }
  playNote(midi, velocity, (s.i / (state.strings.length - 1)) * 1.2 - 0.6);
  log(`> flick ${Math.round(speed)} px/s   -> play ${noteName(midi)}`, "play");
}

export function checkPads(handIdx, lms, now) {
  for (const tip of STRUM_TIPS) {
    const m = tipMotion(handIdx + ":" + tip, lms[tip], now);
    if (!m) continue;
    const { prev, p, speed } = m;
    if (p.y <= prev.y) continue;          // only a downward strike hits a drum, so pulling back out stays silent
    for (const pad of state.pads) {
      const inside = Math.hypot(p.x - pad.x, p.y - pad.y) < pad.r;
      const wasInside = Math.hypot(prev.x - pad.x, prev.y - pad.y) < pad.r;
      if (!inside || wasInside || now - pad.lastHit < COOLDOWN_MS) continue;
      pad.lastHit = now;
      const velocity = velocityOf(speed);
      pad.flash = 0.4 + velocity * 0.6;
      burst(p.x, p.y, pad.color, 20);
      playDrum(pad.kind, velocity, (pad.x / state.W) * 1.2 - 0.6);
      log(`> hit ${Math.round(speed)} px/s     -> ${pad.kind}`, "play");
    }
  }
}

// Landmark each fingertip is measured against: thumb base for the thumb, the knuckle for the other fingers.
const KNUCKLE = { 4: 2, 8: 5, 12: 9, 16: 13, 20: 17 };
const fingers = new Map();        // "hand:tip" -> { bend, t, armed }

function keyAt(x, y) {
  const under = k => x >= k.x && x < k.x + k.w;
  return state.keys.find(k => k.black && under(k) && y < k.y + k.h) || state.keys.find(k => !k.black && under(k));
}

// A key plays when a finger bends down quickly, measured against its own knuckle, so moving the whole
// hand does not play every finger. Webcam hands rise from the bottom of the frame with fingertips pointing
// up, so a tip moving down relative to its knuckle is the finger pressing. One press per downward stroke.
export function checkKeys(handIdx, lms, now) {
  for (const tip of PIANO_TIPS) {
    const id = handIdx + ":" + tip;
    const p = toScreen(lms[tip]);
    const bend = p.y - toScreen(lms[KNUCKLE[tip]]).y;
    const prev = fingers.get(id);
    const finger = { bend, t: now, armed: prev ? prev.armed : true };
    fingers.set(id, finger);
    if (!prev || now - prev.t > MAX_FRAME_GAP_MS || now <= prev.t) continue;
    const speed = (bend - prev.bend) / ((now - prev.t) / 1000);
    if (speed <= 0) { finger.armed = true; continue; }
    if (!finger.armed || speed < minSpeed()) continue;
    finger.armed = false;
    const key = keyAt(p.x, p.y);
    if (!key || now - key.lastHit < COOLDOWN_MS) continue;
    key.lastHit = now;
    const velocity = velocityOf(speed);
    key.lit = 0.5 + velocity * 0.5;
    burst(p.x, p.y, "#f5c84c", 10);
    playPiano(key.midi, velocity, (p.x / state.W) * 1.2 - 0.6);
    log(`> press ${Math.round(speed)} px/s   -> play ${noteName(key.midi)}`, "play");
  }
}
