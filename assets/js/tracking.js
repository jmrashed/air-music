import { FilesetResolver, HandLandmarker } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";
import { MEDIAPIPE_URL, MODEL_URL } from "./config.js";
import { delegateEl, video } from "./dom.js";

let landmarker = null;

export const isTracking = () => Boolean(landmarker);

export const CAMERA_ERRORS = {
  InsecureContextError: "Camera access requires HTTPS or localhost. Open the https:// version of this page or use localhost on this device.",
  CameraUnavailableError: "This browser doesn't support camera access. Try a different browser.",
  NotReadableError: "Your camera is busy. Close other apps or tabs using it (Zoom, Meet, another Air Strings tab), then try again.",
  NotAllowedError: "Camera permission was blocked. Allow the camera from the icon in the address bar, then try again.",
  NotFoundError: "No camera was found. Connect a webcam and try again.",
};

// Some drivers refuse specific resolutions, so fall back to whatever the camera offers.
async function openCamera() {
  if (!window.isSecureContext) throw new DOMException("Insecure page", "InsecureContextError");
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException("Camera API unavailable", "CameraUnavailableError");
  try {
    return await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }, audio: false });
  } catch (err) {
    if (err.name !== "NotReadableError" && err.name !== "OverconstrainedError") throw err;
    return await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
  }
}

export function stopCamera() {
  video.srcObject?.getTracks().forEach(track => track.stop());
  video.srcObject = null;
}

export async function startCamera() {
  stopCamera();
  video.srcObject = await openCamera();
  lastVideoTime = -1;
  await video.play();
  return video.srcObject.getVideoTracks()[0];
}

export async function loadHandModel(numHands = 2, confidence = 0.5) {
  const fileset = await FilesetResolver.forVisionTasks(`${MEDIAPIPE_URL}/wasm`);
  const create = delegate => HandLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate },
    runningMode: "VIDEO",
    numHands,
    minHandPresenceConfidence: confidence,
    minTrackingConfidence: confidence,
  });
  let delegate = "GPU";
  try {
    landmarker = await create(delegate);
  } catch {
    delegate = "CPU";
    landmarker = await create(delegate);
  }
  if (delegateEl) delegateEl.textContent = delegate;   // game.html has no stats panel
}

let lastVideoTime = -1;

// Returns hand landmarks for a new video frame, or null if the frame was already processed.
export function detectHands(now) {
  if (video.readyState < 2 || video.currentTime === lastVideoTime) return null;
  lastVideoTime = video.currentTime;
  return landmarker.detectForVideo(video, now).landmarks;
}

export function countExtendedFingers(lms) {
  const wrist = lms[0];
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let count = 0;
  for (const [tip, pip] of [[8, 6], [12, 10], [16, 14], [20, 18]]) {
    if (d(lms[tip], wrist) > d(lms[pip], wrist) * 1.15) count++;
  }
  // Thumb is extended when its tip is far from the index-finger base.
  if (d(lms[4], lms[5]) > d(lms[0], lms[5]) * 0.55) count++;
  return count;
}
