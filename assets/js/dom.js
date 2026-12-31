const $ = id => document.getElementById(id);

export const video = $("video");
export const canvas = $("canvas");
export const ctx = canvas.getContext("2d");

export const startScreen = $("start");
export const startBtn = $("startBtn");
export const statusEl = $("status");
export const stepsEl = $("steps");

export const bar = $("bar");
export const modeButtons = document.querySelectorAll("#bar [data-mode]");
export const recBtn = $("recBtn");
export const recLabel = $("recLabel");
export const settingsBtn = $("settingsBtn");
export const helpBtn = $("helpBtn");
export const fsBtn = $("fsBtn");

export const settingsPanel = $("settings");
export const volumeInput = $("volume");
export const sensitivityInput = $("sensitivity");
export const statsInput = $("stats");

export const helpDialog = $("help");
export const coachEl = $("coach");
export const countdownEl = $("countdown");
export const toastEl = $("toast");

export const hud = $("hud");
export const delegateEl = $("delegate");
export const fpsEl = $("fps");
export const handsEl = $("hands");
export const audioStateEl = $("audioState");
const logEl = $("log");

export function log(text, cls) {
  if (hud.hidden) return;
  const div = document.createElement("div");
  div.textContent = text;
  if (cls) div.className = cls;
  logEl.prepend(div);
  while (logEl.children.length > 10) logEl.lastChild.remove();
}
