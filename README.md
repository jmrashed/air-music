<p align="center">
  <img src="assets/img/favicon.svg" alt="Air Strings logo" width="96" height="96">
</p>

<h1 align="center">Air Strings</h1>

<p align="center">
  Play guitar, harp, drums and piano in the air with your webcam. Air Strings tracks your hands in the browser and turns finger movement into sound. No install, no server, no account.
</p>

<p align="center">
  <a href="https://jmrashed.github.io/air-music/"><img alt="live app" src="https://img.shields.io/website?url=https%3A%2F%2Fjmrashed.github.io%2Fair-music%2F&label=live%20app&up_message=online&down_message=offline"></a>
  <a href="https://github.com/jmrashed/air-music/actions/workflows/pages.yml"><img alt="deploy" src="https://img.shields.io/github/actions/workflow/status/jmrashed/air-music/pages.yml?branch=main&label=deploy&logo=github"></a>
  <a href="https://github.com/jmrashed/air-music/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/jmrashed/air-music?label=version"></a>
  <a href="https://github.com/jmrashed/air-music/commits/main"><img alt="commit activity" src="https://img.shields.io/github/commit-activity/m/jmrashed/air-music?label=commits"></a>
  <a href="https://github.com/jmrashed/air-music/commits/main"><img alt="last commit" src="https://img.shields.io/github/last-commit/jmrashed/air-music?label=last%20commit"></a>
  <img alt="dependencies" src="https://img.shields.io/badge/dependencies-none-brightgreen">
  <img alt="build step" src="https://img.shields.io/badge/build%20step-none-brightgreen">
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/jmrashed/air-music?label=license"></a>
  <br>
  <a href="https://github.com/jmrashed/air-music/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/jmrashed/air-music?label=stars&logo=github"></a>
  <a href="https://github.com/jmrashed/air-music/forks"><img alt="forks" src="https://img.shields.io/github/forks/jmrashed/air-music?label=forks&logo=github"></a>
  <a href="https://github.com/jmrashed/air-music/graphs/contributors"><img alt="contributors" src="https://img.shields.io/github/contributors/jmrashed/air-music?label=contributors"></a>
  <a href="https://github.com/jmrashed/air-music/issues"><img alt="open issues" src="https://img.shields.io/github/issues/jmrashed/air-music?label=issues"></a>
  <a href="https://github.com/jmrashed/air-music/labels/good%20first%20issue"><img alt="good first issues" src="https://img.shields.io/github/issues/jmrashed/air-music/good%20first%20issue?label=good%20first%20issues&color=7057ff"></a>
  <a href="https://github.com/jmrashed/air-music/pulls?q=is%3Apr+is%3Amerged"><img alt="PRs merged" src="https://img.shields.io/github/issues-search/jmrashed/air-music?query=is%3Apr%20is%3Amerged&label=PRs%20merged&color=8957e5"></a>
  <a href="CONTRIBUTING.md"><img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-brightgreen"></a>
</p>

<p align="center">
  <a href="https://jmrashed.github.io/air-music/">
    <img src="docs/screenshots/demo.gif" alt="Guitar mode: one hand strums glowing strings while the other holds up two fingers to select a G chord" width="800">
  </a>
</p>

<p align="center">
  <a href="https://jmrashed.github.io/air-music/"><b>Try it in your browser</b></a> · no install, just allow the camera
</p>

## Screenshots

| Guitar | Harp |
| --- | --- |
| [![Guitar mode with chord chart and strummed strings](docs/screenshots/guitar.png)](docs/screenshots/guitar.png) | [![Harp mode with ten strings played by both hands](docs/screenshots/harp.png)](docs/screenshots/harp.png) |
| Strum with one hand, pick chords with the other. | Ten strings, every note in key. |

| Drums | Piano |
| --- | --- |
| [![Drums mode with a seven-piece kit struck by fingertips](docs/screenshots/drums.png)](docs/screenshots/drums.png) | [![Piano mode with two octaves of keys pressed by all ten fingers](docs/screenshots/piano.png)](docs/screenshots/piano.png) |
| Strike down onto a seven-piece kit. | Tap two octaves of keys with all ten fingers. |

| Start screen | How to play |
| --- | --- |
| [![Start screen with instrument cards](docs/screenshots/start.png)](docs/screenshots/start.png) | [![Help dialog with chord chart and keyboard shortcuts](docs/screenshots/help.png)](docs/screenshots/help.png) |

## Features

- **Guitar**: strum six strings with one hand; pick the chord with the other hand in the left zone.
- **Harp**: ten strings, every note in key, play with both hands.
- **Drums**: a seven-piece kit (hi-hat, crash, snare, tom, kick, floor tom, ride); strike down onto a pad like hitting it with a stick.
- **Piano**: two octaves from middle C; hold your hands over the keys and tap a finger down to press the key under it.
- **Recording**: a 3 second countdown, then the canvas and audio are captured as a video file (MP4 or WebM, depending on the browser).
- With reduced motion enabled, sparks are hidden. Strings still vibrate and pads and keys still light up.
- Velocity-sensitive: faster movement plays louder.
- Adjustable volume and sensitivity, remembered between visits along with the last instrument.
- On-screen guidance: a prompt when no hand is visible, a tip for each instrument and a chord chart in the chord zone.
- Everything runs locally. Camera frames never leave your machine.

## Controls

| Input | Action |
| --- | --- |
| `1` / `2` / `3` / `4` | Switch to guitar / harp / drums / piano |
| `R` | Start recording after a 3 second countdown; press again to cancel or stop |
| `S` | Open settings (volume, sensitivity, tracking stats) |
| `H` or `?` | Toggle How to play. Other app shortcuts pause until you close the dialog. |
| `F` | Toggle fullscreen |
| `D` | Toggle tracking stats, including whether hand tracking uses the GPU or CPU |
| `Esc` | Close settings or help |

Every action also has a button in the top bar.

Guitar chords are chosen by how many fingers the chord hand holds up:

| Fingers | Fist | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Chord | Em | C | G | Am | F | D |

## Getting started

The app is plain HTML, CSS and JavaScript modules with no build step. Browsers only grant camera access on `https://` or `localhost`, and load modules only over HTTP, so serve it locally instead of opening the file directly:

```sh
git clone https://github.com/jmrashed/air-music.git
cd air-music
python3 -m http.server 8000
# or: npx serve .
```

Open http://localhost:8000, click **Start playing** and allow camera access. If startup fails, the app releases the camera. Click **Try again** to reconnect.

When testing from a phone, use an HTTPS address. A plain HTTP link to your computer’s LAN address will not give the browser camera access.

If the camera stops while you play, Air Strings saves any active recording and returns to the start screen. Reconnect the camera or restore permission, then click **Try again** to resume with the same instrument.

### Requirements

- A recent Chromium-based browser, Firefox or Safari with WebGL and Web Audio
- A webcam
- Good, even lighting helps tracking

## Ghost Hunt

`game.html` is a shooting game built on the same hand tracking. Every hand is a pistol, so two players can use four hands at once.

- **Aim:** point your index finger with your thumb up. The crosshair follows your fingertip.
- **Fire:** snap your thumb down, like the hammer of a pistol. Raise it again to reload.
- **Score:** shots from the left half of the screen count for player 1, shots from the right half for player 2. Small gold ghosts are worth 20 points, large blue ones 10. The result shows each player's hit rate.

A round lasts 60 seconds. Shoot the big ghost to start, and again to replay. The best score is saved in your browser.

The trigger thresholds (`THUMB_SNAP`, `THUMB_MIN_DROP`), `AIM_ASSIST_PX` and `ROUND_SECONDS` live in `assets/js/config.js`. Run `node tests/shooter.test.mjs` to check the gesture and hit logic.

## How it works

1. [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) detects up to two hands and 21 landmarks per hand on each video frame. If the GPU fails to initialize, Air Strings retries on the CPU.
2. Fingertip speed and position are checked against the strings or pads on screen. Crossing a string or hitting a pad above a minimum speed triggers a note.
3. Notes are synthesized with the Web Audio API: Karplus-Strong plucked strings for guitar and harp, additive synthesis with inharmonic partials for piano, and oscillators and filtered noise for drums.
4. The video, overlays and audio are drawn to one canvas and recorded with `MediaRecorder`.

## Project structure

```
index.html              page markup
game.html               Ghost Hunt, a two-player shooting game
assets/
  css/main.css          styles
  js/main.js            entry point: start-up, mode switching, shortcuts, main loop
  js/config.js          tunings, chords, pads, hints and tuning constants
  js/settings.js        saved preferences (volume, sensitivity, stats, mode)
  js/ui.js              toast, hand prompt, loading steps, settings, help, fullscreen
  js/audio.js           Web Audio synthesis (strings, piano and drums)
  js/tracking.js        camera and MediaPipe hand tracking
  js/instruments.js     string, pad and piano key hit detection
  js/render.js          canvas drawing
  js/recorder.js        recording countdown and video capture
  js/layout.js          screen sizing and string, pad and key positions
  js/state.js           shared state
  js/dom.js             element references and the on-screen log
  js/game.js            Ghost Hunt entry point: ghosts, rounds, scores and drawing
  js/shooter.js         pistol gesture, hand matching and hit detection
  img/                  favicon and social preview image
docs/screenshots/        README demo GIF and screenshots (not deployed)
```

Tuning constants such as the sensitivity speed range, `COOLDOWN_MS` and `CHORD_ZONE` live in `assets/js/config.js`.

## Privacy

Hand tracking runs entirely in your browser. The page downloads the MediaPipe library and model from public CDNs (jsDelivr and Google Storage) and reads the public star and fork counts from the GitHub API; no video, audio or tracking data is sent anywhere. Recordings are saved straight to your device.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request. To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Contributors

Thank you to everyone who has helped make Air Strings better. 🙌

| Contributor | Contributions |
| --- | --- |
| [<img src="https://github.com/jmrashed.png?size=48" width="24" height="24" alt=""> jmrashed](https://github.com/jmrashed) | Creator and maintainer |
| [<img src="https://github.com/AshHubMaker.png?size=48" width="24" height="24" alt=""> AshHubMaker](https://github.com/AshHubMaker) | Camera access message, shortcuts behind the help dialog, reduced motion sparks, camera release after a failed start |
| [<img src="https://github.com/Rockdrigo0806.png?size=48" width="24" height="24" alt=""> Rockdrigo0806](https://github.com/Rockdrigo0806) | CPU fallback for hand tracking, camera disconnect recovery |
| [<img src="https://github.com/daniellizhengdong.png?size=48" width="24" height="24" alt=""> Daniel1231](https://github.com/daniellizhengdong) | Local time in recording filenames |
| [<img src="https://github.com/swanandpatil9195.png?size=48" width="24" height="24" alt=""> Swanand Patil](https://github.com/swanandpatil9195) | Warning before leaving during a recording |

Want to see your name here? Pick an [open issue](https://github.com/jmrashed/air-music/issues) and read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © jmrashed

MediaPipe is licensed under the Apache License 2.0 by Google.
