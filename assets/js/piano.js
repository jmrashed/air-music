import { PIANO_LOW, PIANO_OCTAVES } from "./config.js";

const SHARPS = [1, 3, 6, 8, 10];

// White keys span the screen; black keys sit on the boundaries between them, on top.
export function pianoKeys(W, H) {
  const last = PIANO_LOW + 12 * PIANO_OCTAVES;
  let whites = 0;
  for (let m = PIANO_LOW; m <= last; m++) if (!SHARPS.includes(m % 12)) whites++;
  const x0 = W * 0.04, ww = (W * 0.92) / whites, top = H * 0.5, wh = H * 0.4;
  const keys = [];
  let wi = 0;
  for (let m = PIANO_LOW; m <= last; m++) {
    const black = SHARPS.includes(m % 12);
    const w = black ? ww * 0.6 : ww;
    keys.push({ midi: m, black, x: black ? x0 + wi * ww - w / 2 : x0 + wi * ww, y: top, w, h: black ? wh * 0.6 : wh, lit: 0, lastHit: 0 });
    if (!black) wi++;
  }
  return keys;
}
