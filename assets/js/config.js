// Keep the version in sync with the import at the top of tracking.js.
export const MEDIAPIPE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
export const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// MIDI note per string, low E first; null = muted string.
export const OPEN = [40, 45, 50, 55, 59, 64];
export const CHORDS = {
  Em: [40, 47, 52, 55, 59, 64],
  C:  [null, 48, 52, 55, 60, 64],
  G:  [43, 47, 50, 55, 59, 67],
  Am: [null, 45, 52, 57, 60, 64],
  F:  [41, 48, 53, 57, 60, 65],
  D:  [null, null, 50, 57, 62, 66],
};
export const CHORD_BY_FINGERS = ["Em", "C", "G", "Am", "F", "D"];
// C major pentatonic, high notes at the top.
export const HARP = [81, 79, 76, 74, 72, 69, 67, 64, 62, 60];
// A seven-piece kit laid out roughly as a drummer sees it: cymbals high, snare and floor tom low.
export const PADS = [
  { kind: "hihat", label: "HI-HAT",    fx: 0.13, fy: 0.52, color: "#ffd43b" },
  { kind: "crash", label: "CRASH",     fx: 0.27, fy: 0.26, color: "#a9e34b" },
  { kind: "snare", label: "SNARE",     fx: 0.32, fy: 0.66, color: "#ff6b6b" },
  { kind: "tom",   label: "TOM",       fx: 0.5,  fy: 0.4,  color: "#4dabf7" },
  { kind: "kick",  label: "KICK",      fx: 0.5,  fy: 0.86, color: "#da77f2" },
  { kind: "floor", label: "FLOOR TOM", fx: 0.68, fy: 0.66, color: "#38d9a9" },
  { kind: "ride",  label: "RIDE",      fx: 0.82, fy: 0.36, color: "#ffa94d" },
];
export const PAD_RADIUS = 0.09;          // fraction of the shorter screen side
// Two octaves from middle C, ending on the top C.
export const PIANO_LOW = 60;
export const PIANO_OCTAVES = 2;
export const PIANO_TIPS = [4, 8, 12, 16, 20];   // every fingertip plays a key
export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export const CHORD_ZONE = 0.3;           // left fraction of the screen reserved for the chord hand in guitar mode
export const STRUM_TIPS = [8, 12];       // index and middle fingertips
// The sensitivity setting (0..1) picks the fingertip speed, in px/s, needed to count as a pluck or hit.
export const SPEED_AT_LOW_SENSITIVITY = 600;
export const SPEED_AT_HIGH_SENSITIVITY = 100;
export const COOLDOWN_MS = 90;
export const MAX_FRAME_GAP_MS = 400;
export const HAND_CONNECTIONS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];

export const MODES = ["guitar", "harp", "drums", "piano"];
export const MODE_HINTS = {
  guitar: "Swipe through the strings to strum. Raise fingers in the blue zone to change chord.",
  harp: "Every note is in key. Use both hands and play freely.",
  drums: "Strike down onto a pad with a fingertip. Faster strikes play louder.",
  piano: "Hold your hands over the keys and tap a finger down, like pressing a real key."
};
export const DEFAULT_SETTINGS = { volume: 0.8, sensitivity: 0.7, stats: false, mode: "guitar" };
export const NO_HAND_HINT_MS = 1500;
export const COUNTDOWN_SECONDS = 3;

export const COPYRIGHT = "© 2026 jmrashed";
export const SITE_URL = "jmrashed.github.io/air-music";
export const REPO = "jmrashed/air-music";
export const REPO_STATS_CACHE_MS = 60 * 60 * 1000;

// ---------- Ghost Hunt (game.html) ----------
export const GAME_HANDS = 4;             // two players, two pistols each
export const ROUND_SECONDS = 60;
export const MAX_GHOSTS = 6;
// The trigger adapts to each hand: a shot is a quick drop of the thumb from wherever that hand was holding it. See trigger in shooter.js.
export const THUMB_SNAP = 0.75;          // fire when thumb openness falls below this fraction of its recent peak...
export const THUMB_MIN_DROP = 0.12;      // ...and has dropped at least this much, so tracking jitter cannot fire
export const THUMB_REARM = 0.07;         // lift the thumb this far off its lowest point to reload
export const THUMB_PEAK_DECAY_PER_S = 0.4;   // the peak sinks slowly, so only a quick snap counts, not a hand turning
export const SHOT_COOLDOWN_MS = 180;
export const HAND_GRACE_MS = 250;        // a hand lost for a few frames keeps its crosshair and trigger state
export const GAME_TRACKING_CONFIDENCE = 0.35;   // below MediaPipe's 0.5 default: a hand pointing at the camera is hard to see
export const AIM_LAG_MS = 90;            // snapping the thumb jerks the fingertip, so a shot lands where the hand aimed just before
export const AIM_ASSIST_PX = 30;
