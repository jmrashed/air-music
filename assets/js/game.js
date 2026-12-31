// Ghost Hunt: every hand is a pistol. Entry point for game.html; reuses the camera, tracking and audio modules of Air Strings.
import { AIM_ASSIST_PX, AIM_LAG_MS, GAME_HANDS, GAME_TRACKING_CONFIDENCE, HAND_GRACE_MS, MAX_GHOSTS, ROUND_SECONDS } from "./config.js";
import { playDrum, playGhostDie, playShot, startAudio } from "./audio.js";
import { coachEl, ctx, fsBtn, startBtn, startScreen, video } from "./dom.js";
import { resize, toScreen } from "./layout.js";
import { drawSparks, drawVideo } from "./render.js";
import { aimAt, hitGhost, matchHands, thumbOpen, trigger } from "./shooter.js";
import { reducedMotion, state } from "./state.js";
import { CAMERA_ERRORS, detectHands, isTracking, loadHandModel, startCamera, stopCamera } from "./tracking.js";
import { showStartError, showStep, toggleFullscreen, updateCoach } from "./ui.js";

const $ = id => document.getElementById(id);
const hudEl = $("gameHud"), navEl = $("gameNav"), scoreEls = [$("score1"), $("score2")], clockEl = $("clock"), bestEl = $("best");
const resultEl = $("result"), resultTitle = $("resultTitle"), resultText = $("resultText"), againBtn = $("againBtn");

const UI_FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif";
const PLAYER_COLORS = ["#4dabf7", "#ffa94d"];   // left half of the screen is player 1, right half is player 2
const BEST_KEY = "air-strings:ghost-best";
const ROUND_MS = ROUND_SECONDS * 1000;
const DIE_MS = 400;
const BLUE = "#8fd0ff", GOLD = "#ffd166";        // ghost glow: gold ones are small, fast and worth double
const PLAY_AGAIN_DELAY_MS = 1500;               // keeps a stray shot at the buzzer from restarting the game

let phase = "ready";                             // ready -> playing -> over -> playing ...
let scores = [0, 0], shots = [0, 0], hits = [0, 0], timeLeft = ROUND_MS, shownSecond = -1, spawnIn = 0, spawnSide = 0, overAt = 0;
let tracks = [], ghosts = [], effects = [];
let best = 0;
try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch {}

const playerAt = x => (x < state.W / 2 ? 0 : 1);
const panAt = x => (x / state.W) * 2 - 1;

// ---------- ghosts ----------

function spawnGhost() {
  const { W, H } = state;
  const small = Math.random() < 0.3;
  const r = Math.min(W, H) * (small ? 0.05 : 0.075);
  let x, y;
  for (let tries = 0; tries < 8; tries++) {       // overlapping ghosts are impossible to pick apart with a fingertip
    x = W * (0.08 + 0.38 * Math.random() + 0.46 * spawnSide);
    y = H * (0.26 + 0.54 * Math.random());
    if (!ghosts.some(g => Math.hypot(g.x - x, g.y - y) < (g.r + r) * 1.3)) break;
  }
  const angle = Math.random() * Math.PI * 2, speed = (small ? 90 : 45) + Math.random() * 40;
  ghosts.push({
    x, y, r, points: small ? 20 : 10, tint: small ? GOLD : BLUE,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed * 0.5,
    age: 0, life: 3500 + Math.random() * 1500, dead: 0, wobble: Math.random() * 6,
  });
  spawnSide = 1 - spawnSide;                     // alternate halves so both players get the same number of targets
}

// A big ghost that waits to be shot. It starts the round, so the first shot is also the tutorial.
function spawnStartGhost(label, fy) {
  const { W, H } = state;
  ghosts = [{ x: W / 2, y: H * fy, r: Math.min(W, H) * 0.1, tint: BLUE, vx: 0, vy: 0, age: 0, life: Infinity, dead: 0, wobble: 0, label }];
}

function updateGhosts(dt) {
  const { W, H } = state;
  for (let i = ghosts.length - 1; i >= 0; i--) {
    const g = ghosts[i];
    g.age += dt;
    if (g.dead) g.dead += dt;
    else {
      g.x += (g.vx * dt) / 1000; g.y += (g.vy * dt) / 1000;
      if (g.x < g.r || g.x > W - g.r) g.vx *= -1;
      if (g.y < H * 0.2 || g.y > H - g.r) g.vy *= -1;
    }
    if (g.dead > DIE_MS || g.age > g.life) ghosts.splice(i, 1);
  }
}

// Each ghost look is painted once and reused: a glow drawn with shadowBlur on every ghost, every frame, was the slowest part of the loop.
const SPRITE = 256, SPRITE_R = SPRITE * 0.36;
const sprites = new Map();

function ghostSprite(tint, hit) {
  const key = tint + hit;
  if (sprites.has(key)) return sprites.get(key);
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d"), r = SPRITE_R;
  g.translate(SPRITE / 2, SPRITE / 2);
  g.shadowColor = tint;
  g.shadowBlur = SPRITE * 0.09;
  const body = g.createRadialGradient(-r * 0.3, -r * 0.55, r * 0.1, 0, 0, r * 1.5);
  body.addColorStop(0, "#fff");
  body.addColorStop(0.55, hit ? "#fff" : "#edf5ff");
  body.addColorStop(1, tint);
  g.fillStyle = body;
  g.beginPath();
  g.arc(0, -r * 0.15, r, Math.PI, 0);
  g.lineTo(r, r * 0.75);
  for (let i = 0; i < 3; i++) {                  // three rounded feet, right to left
    const x = r - (i + 1) * ((2 * r) / 3);
    g.quadraticCurveTo(x + r / 3, r * 1.12, x, r * 0.75);
  }
  g.closePath();
  g.fill();
  g.shadowBlur = 0;
  for (const side of [-1, 1]) {
    g.fillStyle = "#10131c";
    g.beginPath();
    g.ellipse(side * r * 0.35, -r * 0.25, r * 0.14, r * (hit ? 0.05 : 0.2), 0, 0, Math.PI * 2);
    g.fill();
    if (hit) continue;
    g.fillStyle = "#fff";                        // a catchlight makes the eyes read as eyes
    g.beginPath();
    g.arc(side * r * 0.35 + r * 0.05, -r * 0.33, r * 0.045, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "#10131c";
  g.beginPath();
  g.ellipse(0, r * 0.22, r * 0.12, r * (hit ? 0.28 : 0.13), 0, 0, Math.PI * 2);
  g.fill();
  sprites.set(key, c);
  return c;
}

function drawGhost(g, now) {
  const dying = g.dead / DIE_MS;
  const alpha = g.dead ? 1 - dying : Math.min(1, g.age / 300, (g.life - g.age) / 500);
  const still = reducedMotion.matches;
  const pop = g.dead || still ? 1 : Math.min(1, 0.6 + g.age / 500);   // ghosts swell into view
  const size = (g.r / SPRITE_R) * SPRITE * (1 + dying * 0.5) * pop;
  const bob = still ? 0 : Math.sin(now / 400 + g.wobble) * g.r * 0.12;
  ctx.save();
  ctx.translate(g.x, g.y + bob - dying * g.r);
  if (!still) ctx.rotate(Math.max(-0.2, Math.min(0.2, g.vx / 500)));    // lean into the drift
  ctx.globalAlpha = Math.max(0, alpha) * 0.95;
  ctx.drawImage(ghostSprite(g.tint, g.dead > 0), -size / 2, -size / 2, size, size);
  ctx.restore();
  if (g.label && !g.dead) {
    const r = g.r;
    ctx.save();
    ctx.fillStyle = "#fff";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 8;
    ctx.textAlign = "center";
    ctx.font = `800 ${Math.max(18, r * 0.36)}px ${UI_FONT}`;
    ctx.fillText(g.label, g.x, g.y + r * 1.5);
    // The gesture stays on screen until someone lands a shot, so nobody has to remember the start page.
    ctx.font = `600 ${Math.max(14, r * 0.2)}px ${UI_FONT}`;
    ctx.fillText("Thumb up to aim  ·  snap your thumb down to fire", g.x, g.y + r * 1.5 + Math.max(24, r * 0.34));
    ctx.restore();
  }
}

// ---------- hands and shooting ----------

function updateHands(detected, now) {
  const hands = detected.map(lms => lms.map(toScreen));
  const seen = matchHands(tracks, hands.map(pts => pts[0]), state.W * 0.25);
  // Tracking drops a hand for a frame or two now and then; keep it briefly so the crosshair does not blink and the trigger stays armed.
  tracks = seen.concat(tracks.filter(t => !seen.includes(t) && now - t.seen < HAND_GRACE_MS));
  hands.forEach((pts, i) => {
    const hand = seen[i], tip = pts[8];
    hand.seen = now;
    // Light smoothing takes the tracking jitter out of the crosshair without making it feel laggy.
    hand.x = hand.x == null ? tip.x : hand.x + (tip.x - hand.x) * 0.6;
    hand.y = hand.y == null ? tip.y : hand.y + (tip.y - hand.y) * 0.6;
    hand.knuckle = pts[5];
    hand.aims.push({ x: hand.x, y: hand.y, t: now });
    while (hand.aims[0].t < now - 300) hand.aims.shift();
    if (trigger(hand, thumbOpen(pts), now)) shoot(hand, now);
  });
}

function shoot(hand, now) {
  const before = aimAt(hand.aims, now - AIM_LAG_MS);
  // Prefer where the hand aimed just before the thumb moved, then the crosshair, then anywhere it swept during the snap.
  let ghost = hitGhost(ghosts, before, AIM_ASSIST_PX) || hitGhost(ghosts, hand, AIM_ASSIST_PX);
  for (let i = hand.aims.length - 1; !ghost && i >= 0 && hand.aims[i].t >= now - 2 * AIM_LAG_MS; i--) ghost = hitGhost(ghosts, hand.aims[i], AIM_ASSIST_PX);
  const at = ghost || before;
  const player = playerAt(hand.x), color = PLAYER_COLORS[player];
  playShot(panAt(at.x));
  effects.push({ x: at.x, y: at.y, t: now, color });
  if (phase === "playing") shots[player]++;
  if (!ghost) return;

  ghost.dead = 1;
  playGhostDie(panAt(ghost.x));
  if (!reducedMotion.matches) {
    for (let i = 0; i < 16; i++) state.sparks.push({ x: ghost.x, y: ghost.y, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.5) * 9, life: 1, color: "#dff3ff" });
  }
  if (ghost.label) return beginRound();
  hits[player]++;
  effects.push({ x: ghost.x, y: ghost.y, t: now, color, ring: ghost.r });
  scores[player] += ghost.points;
  scoreEls[player].textContent = scores[player];
  effects.push({ x: ghost.x, y: ghost.y - ghost.r, t: now, color, text: "+" + ghost.points });
}

// Stroke the current path with a dark edge first, so it stays readable over any background without a costly shadow.
function strokeOutlined(color, width) {
  ctx.strokeStyle = "rgba(0,0,0,0.55)";
  ctx.lineWidth = width + 3;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawCrosshair(hand, now) {
  const color = PLAYER_COLORS[playerAt(hand.x)];
  const locked = hitGhost(ghosts, hand, AIM_ASSIST_PX);
  const kick = Math.max(0, 1 - (now - hand.lastShot) / 120);
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.45;                        // the barrel: index knuckle to fingertip
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(hand.knuckle.x, hand.knuckle.y);
  ctx.lineTo(hand.x, hand.y);
  ctx.stroke();

  // Dim until the thumb is up, so players can see when the pistol is ready to fire.
  ctx.globalAlpha = hand.cocked ? 1 : 0.4;
  if (locked) {
    // Four arcs close in on the ghost this hand would hit, in the player's colour, so "on target" is unmistakable.
    const r = locked.r * 1.3, spin = reducedMotion.matches ? 0 : now / 500;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = spin + (i * Math.PI) / 2;
      ctx.moveTo(locked.x + Math.cos(a) * r, locked.y + Math.sin(a) * r);
      ctx.arc(locked.x, locked.y, r, a, a + 0.9);
    }
    strokeOutlined(color, 4);
  }
  const r = (locked ? 18 : 24) + kick * 12;      // the ring tightens on a target
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, r, 0, Math.PI * 2);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.moveTo(hand.x + dx * (r - 7), hand.y + dy * (r - 7));
    ctx.lineTo(hand.x + dx * (r + 9), hand.y + dy * (r + 9));
  }
  strokeOutlined(locked ? "#fff" : color, locked ? 4 : 2.5);
  if (hand.cocked) {
    ctx.fillStyle = locked ? "#fff" : color;
    ctx.beginPath();
    ctx.arc(hand.x, hand.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Muzzle flashes and floating "+10" labels.
function drawEffects(now) {
  ctx.save();
  ctx.textAlign = "center";
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i], k = (now - e.t) / (e.text ? 800 : e.ring ? 350 : 180);
    if (k >= 1) { effects.splice(i, 1); continue; }
    ctx.globalAlpha = 1 - k;
    if (e.text) {
      ctx.font = `800 30px ${UI_FONT}`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(0,0,0,0.7)";
      ctx.strokeText(e.text, e.x, e.y - k * 50);
      ctx.fillStyle = e.color;
      ctx.fillText(e.text, e.x, e.y - k * 50);
    } else if (e.ring) {                          // a shockwave in the scorer's colour
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 6 * (1 - k);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.ring * (1 + k * 1.2), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#fff6d6";
      ctx.beginPath();
      ctx.arc(e.x, e.y, 10 + k * 34, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- rounds ----------

function showClock() {
  const second = Math.max(0, Math.ceil(timeLeft / 1000));
  if (second === shownSecond) return;
  shownSecond = second;
  clockEl.textContent = second;
  clockEl.parentElement.classList.toggle("low", second <= 5);
  if (phase === "playing" && second <= 5 && second > 0) playDrum("hihat", 0.7, 0);
}

function beginRound() {
  phase = "playing";
  scores = [0, 0]; shots = [0, 0]; hits = [0, 0];
  scoreEls.forEach(el => (el.textContent = 0));
  timeLeft = ROUND_MS;
  spawnIn = 700;
  ghosts = ghosts.filter(g => g.dead);            // let the start ghost finish dying
  resultEl.hidden = true;
  showClock();
}

function endRound(now) {
  phase = "over";
  overAt = now;
  ghosts = [];
  playDrum("crash", 1, 0);
  const [a, b] = scores, top = Math.max(a, b);
  resultTitle.textContent = a === b ? (a ? "It's a draw" : "Time's up") : `Player ${a > b ? 1 : 2} wins`;
  const line = p => `Player ${p + 1}: ${scores[p]}` + (shots[p] ? ` (${Math.round((100 * hits[p]) / shots[p])}% hits)` : "");
  let text = `${line(0)}  ·  ${line(1)}`;
  if (top > best) {
    best = top;
    try { localStorage.setItem(BEST_KEY, best); } catch {}
    text += `  ·  New best: ${best}`;
  }
  bestEl.textContent = best;
  resultText.textContent = text;
  resultEl.hidden = false;
  againBtn.focus();                               // Enter or Space replays for whoever is at the keyboard
}

function update(dt, now) {
  updateGhosts(dt);
  if (phase === "over" && !ghosts.length && now - overAt > PLAY_AGAIN_DELAY_MS) spawnStartGhost("Shoot me to play again", 0.64);
  if (phase !== "playing") return;
  timeLeft -= dt;
  showClock();
  if (timeLeft <= 0) return endRound(now);
  spawnIn -= dt;
  if (spawnIn <= 0 && ghosts.length < MAX_GHOSTS) {
    spawnGhost();
    spawnIn = 450 + 650 * (timeLeft / ROUND_MS);  // ghosts come faster as the clock runs down
  }
}

// ---------- main loop and start-up ----------

let frameId, last = 0;

function loop() {
  const now = performance.now();
  const dt = Math.min(100, now - last);           // a hidden tab stops the frames, so the round pauses with it
  last = now;

  const detected = detectHands(now);
  if (detected) updateHands(detected, now);
  update(dt, now);

  const { W, H } = state;
  drawVideo();
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.moveTo(W / 2, H * 0.16);
  ctx.lineTo(W / 2, H);
  ctx.stroke();
  ctx.restore();
  for (const g of ghosts) drawGhost(g, now);
  drawSparks();
  drawEffects(now);
  for (const hand of tracks) drawCrosshair(hand, now);

  updateCoach(tracks.length, now);
  frameId = requestAnimationFrame(loop);
}

function cameraStopped() {
  cancelAnimationFrame(frameId);
  video.srcObject = null;
  tracks = []; ghosts = []; effects = [];
  state.sparks.length = 0;
  hudEl.hidden = navEl.hidden = resultEl.hidden = coachEl.hidden = true;
  startScreen.hidden = false;
  showStartError("The camera stopped. Reconnect it or allow camera access, then try again.");
  startBtn.focus();
}

async function start() {
  startBtn.disabled = true;
  try {
    await startAudio();

    showStep("camera");
    const track = await startCamera();
    resize();

    showStep("model");
    if (!isTracking()) await loadHandModel(GAME_HANDS, GAME_TRACKING_CONFIDENCE);
    if (track.readyState === "ended") return cameraStopped();

    track.addEventListener("ended", cameraStopped, { once: true });
    startScreen.hidden = true;
    hudEl.hidden = navEl.hidden = false;
    phase = "ready";
    timeLeft = ROUND_MS;
    showClock();
    spawnStartGhost("Shoot me to start", 0.5);
    last = performance.now();
    frameId = requestAnimationFrame(loop);
  } catch (err) {
    stopCamera();
    showStartError(CAMERA_ERRORS[err.name] || "Something went wrong: " + err.message);
    console.error(err);
  }
}

window.addEventListener("keydown", e => {
  if (hudEl.hidden || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.key.toLowerCase() === "f") toggleFullscreen();
});
window.addEventListener("resize", resize);
startBtn.addEventListener("click", start);
againBtn.addEventListener("click", beginRound);
fsBtn.hidden = !document.fullscreenEnabled;
fsBtn.addEventListener("click", toggleFullscreen);
bestEl.textContent = best;
resize();
