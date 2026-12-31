import { COUNTDOWN_SECONDS } from "./config.js";
import { canvas, countdownEl, log, recBtn, recLabel } from "./dom.js";
import { recordingAudioTracks } from "./audio.js";
import { toast } from "./ui.js";

let recorder = null, recStart = 0, countdownTimer = null;

function warnBeforeLeaving(event) {
  event.preventDefault();
  event.returnValue = true;
}

export function toggleRecord() {
  if (recorder || countdownTimer) return stopRecording();
  startCountdown();
  updateRecButton(performance.now());
}

export function stopRecording() {
  if (countdownTimer) stopCountdown();
  if (recorder && recorder.state !== "inactive") recorder.stop();
  updateRecButton(performance.now());
}

function showCount(n) {
  countdownEl.hidden = false;
  countdownEl.textContent = n;
  countdownEl.classList.remove("tick");
  void countdownEl.offsetWidth;          // restart the CSS animation
  countdownEl.classList.add("tick");
}

function startCountdown() {
  if (typeof MediaRecorder === "undefined") {
    toast("Recording is not supported in this browser.");
    return;
  }
  let n = COUNTDOWN_SECONDS;
  showCount(n);
  countdownTimer = setInterval(() => {
    n--;
    if (n > 0) return showCount(n);
    stopCountdown();
    startRecording();
  }, 1000);
}

function stopCountdown() {
  clearInterval(countdownTimer);
  countdownTimer = null;
  countdownEl.hidden = true;
}

export function formatRecordingFilename(ext, date = new Date()) {
  const pad = n => String(n).padStart(2, "0");
  const stamp = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join("-");
  return `air-strings-${stamp}.${ext}`;
}

function startRecording() {
  const videoTrack = canvas.captureStream(30).getVideoTracks()[0];
  const stream = new MediaStream([videoTrack, ...recordingAudioTracks()]);
  const mimeType = ["video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm"].find(t => MediaRecorder.isTypeSupported(t));
  let rec;
  try {
    rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
  } catch (err) {
    videoTrack.stop();
    toast("Could not start recording: " + err.message);
    return;
  }
  const chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    window.removeEventListener("beforeunload", warnBeforeLeaving);

    videoTrack.stop();
    const ext = rec.mimeType.includes("mp4") ? "mp4" : "webm";
    const blob = new Blob(chunks, { type: rec.mimeType });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = formatRecordingFilename(ext);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    recorder = null;
    updateRecButton(performance.now());
    toast(`Video saved to your downloads (${ext.toUpperCase()}).`);
    log("> saved video");
  };
  rec.start(1000);
  recorder = rec;
  window.addEventListener("beforeunload", warnBeforeLeaving);
  recStart = performance.now();
  updateRecButton(recStart);
  log("> recording");
}

let lastLabel = "";

export function updateRecButton(now) {
  let label = "Record";
  if (recorder) {
    const secs = Math.floor((now - recStart) / 1000);
    label = `Stop ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  } else if (countdownTimer) {
    label = "Cancel";
  }
  if (label === lastLabel) return;
  lastLabel = label;
  recLabel.textContent = label;
  recBtn.classList.toggle("recording", Boolean(recorder));
  recBtn.classList.toggle("counting", Boolean(countdownTimer));
  recBtn.setAttribute("aria-pressed", String(Boolean(recorder)));
}
