import { CHORDS, CHORD_BY_FINGERS, HARP, MODE_HINTS, OPEN, PIANO_LOW, PIANO_OCTAVES } from "./config.js";
import { audioState, isAudioReady, pianoBuffer, playNote, pluckBuffer, startAudio } from "./audio.js";
import { audioStateEl, bar, coachEl, fpsEl, handsEl, helpDialog, log, modeButtons, recBtn, startBtn, startScreen, video } from "./dom.js";
import { checkKeys, checkPads, checkStrings, isChordHand, resetMotion } from "./instruments.js";
import { layout, resize } from "./layout.js";
import { stopRecording, toggleRecord, updateRecButton } from "./recorder.js";
import { drawChordZone, drawHand, drawKeys, drawPads, drawSparks, drawStrings, drawVideo, drawWatermark } from "./render.js";
import { saveSettings, settings } from "./settings.js";
import { state } from "./state.js";
import { showRepoStats } from "./github.js";
import { CAMERA_ERRORS, countExtendedFingers, detectHands, isTracking, loadHandModel, startCamera, stopCamera } from "./tracking.js";
import { initControls, showStartError, showStep, toast, toggleFullscreen, toggleHelp, toggleSettings, toggleStats, updateCoach } from "./ui.js";

function setMode(next) {
  state.mode = next;
  state.currentChord = null;
  resetMotion();
  layout();
  modeButtons.forEach(b => b.setAttribute("aria-selected", String(b.dataset.mode === next)));
  settings.mode = next;
  saveSettings();
  toast(MODE_HINTS[next]);
  log(`> mode ${next}`);
}

function updateChord(chordHand) {
  const nextChord = chordHand ? CHORD_BY_FINGERS[countExtendedFingers(chordHand)] : null;
  if (nextChord === state.currentChord) return;
  state.currentChord = nextChord;
  log(`> chord ${nextChord || "open"}`);
}

let frames = 0, fpsT = performance.now(), hands = [];
let frameId;

function cameraStopped() {
  cancelAnimationFrame(frameId);
  stopRecording();
  video.srcObject = null;
  hands = [];
  handsEl.textContent = "hands 0";
  state.sparks.length = 0;
  helpDialog.close();
  toggleSettings(false);
  coachEl.hidden = true;
  bar.hidden = true;
  startScreen.hidden = false;
  showStartError("The camera stopped. Reconnect it or allow camera access, then try again.");
  startBtn.focus();
}

function loop() {
  const now = performance.now();

  const detected = detectHands(now);
  if (detected) {
    hands = detected;
    frames++;
    let chordHand = null;
    hands.forEach((lms, h) => {
      if (isChordHand(lms)) chordHand = lms;
      else if (state.mode === "drums") checkPads(h, lms, now);
      else if (state.mode === "piano") checkKeys(h, lms, now);
      else checkStrings(h, lms, now);
    });
    if (state.mode === "guitar") updateChord(chordHand);
    handsEl.textContent = "hands " + hands.length;
  }

  drawVideo();
  if (state.mode === "guitar") drawChordZone();
  drawStrings();
  drawPads();
  drawKeys();
  drawSparks();
  for (const lms of hands) drawHand(lms, isChordHand(lms));
  drawWatermark();

  updateCoach(hands.length, now);
  updateRecButton(now);

  if (now - fpsT > 1000) {
    fpsEl.textContent = `${frames} fps`;
    audioStateEl.textContent = "audio " + audioState();
    frames = 0; fpsT = now;
  }
  frameId = requestAnimationFrame(loop);
}

const nextFrame = () => new Promise(requestAnimationFrame);

async function start() {
  startBtn.disabled = true;
  try {
    await startAudio();

    showStep("camera");
    const track = await startCamera();
    resize();

    showStep("model");
    if (!isTracking()) await loadHandModel();

    showStep("sound");
    await nextFrame();                    // let the step render before the synchronous synthesis below
    if (track.readyState === "ended") return cameraStopped();
    for (const m of new Set([...OPEN, ...Object.values(CHORDS).flat(), ...HARP])) if (m != null) pluckBuffer(m);
    for (let m = PIANO_LOW; m <= PIANO_LOW + 12 * PIANO_OCTAVES; m++) pianoBuffer(m);

    track.addEventListener("ended", cameraStopped, { once: true });
    startScreen.hidden = true;
    bar.hidden = false;
    setMode(settings.mode);
    playNote(52, 0.6);
    frames = 0; fpsT = performance.now();
    frameId = requestAnimationFrame(loop);
  } catch (err) {
    stopCamera();
    showStartError(CAMERA_ERRORS[err.name] || "Something went wrong: " + err.message);
    console.error(err);
  }
}

const SHORTCUTS = {
  "1": () => setMode("guitar"),
  "2": () => setMode("harp"),
  "3": () => setMode("drums"),
  "4": () => setMode("piano"),
  r: toggleRecord,
  s: () => toggleSettings(),
  h: toggleHelp,
  "?": toggleHelp,
  f: toggleFullscreen,
  d: toggleStats,
};

window.addEventListener("keydown", e => {
  // Leave Escape to the native dialog so it doesn't close settings behind it.
  if (helpDialog.open && !["h", "?"].includes(e.key.toLowerCase())) return;
  if (e.key === "Escape") return toggleSettings(false);
  if (bar.hidden || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.target instanceof HTMLInputElement && e.target.type !== "checkbox") return;
  const action = SHORTCUTS[e.key.toLowerCase()];
  if (!action) return;
  e.preventDefault();
  action();
});

window.addEventListener("resize", resize);
startBtn.addEventListener("click", start);
recBtn.addEventListener("click", () => isAudioReady() && toggleRecord());
modeButtons.forEach(b => b.addEventListener("click", () => isAudioReady() && setMode(b.dataset.mode)));
initControls();
showRepoStats();
resize();
