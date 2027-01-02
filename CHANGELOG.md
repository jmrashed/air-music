# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Pull requests now run `node --test` to check finger counting, saved settings, piano layout and the existing shooter tests.
- Ghost Hunt (`game.html`): a 60 second shooting game for one or two players. Every hand is a pistol, up to four at once. Aim with your index finger, snap your thumb down to fire. Scores are kept per player and the best score is saved between visits.

### Changed

- Hand tracking now falls back to the CPU if GPU setup fails. Press `D` to see which one is active.
- Closing or reloading the page during a recording asks for confirmation first.

### Fixed

- Explain how to enable camera access on an insecure page instead of displaying a JavaScript error.
- Opening help no longer lets keyboard shortcuts change instruments or start recording behind the dialog.
- Canvas sparks now follow the system reduced motion setting, including changes during play.
- A failed startup now stops all camera tracks before showing the retry prompt.
- If the camera disconnects during play, Air Strings saves the recording and lets you reconnect without reloading the page.
- Recording filenames use the local date and time instead of UTC.

## [1.0.0] - 2026-12-30

First public release.

### Added

- Four instruments played with your hands in front of a webcam:
  - Guitar: six strummable strings, with chords (Em, C, G, Am, F, D) picked by raising fingers in the chord zone.
  - Harp: ten strings in C major pentatonic for two-handed play.
  - Drums: a seven-piece kit that triggers on a downward fingertip strike.
  - Piano: two octaves from middle C. Each finger presses the key under it by bending down quickly, measured against its own knuckle.
- Velocity-sensitive Web Audio synthesis: Karplus-Strong strings, synthesized drums and additive piano tones.
- Video recording of the canvas and audio to MP4 or WebM, with a 3 second countdown and a copyright watermark burned into every frame.
- Start screen with instrument cards, a privacy note and step-by-step loading progress.
- On-screen guidance: a prompt when no hand is visible, a tip for each instrument, a chord chart in the guitar chord zone and glowing fingertips.
- Settings panel with volume, sensitivity and tracking stats, saved between visits along with the last instrument.
- How-to-play dialog and keyboard shortcuts: `1`-`4` instruments, `R` record, `S` settings, `H` help, `F` fullscreen, `D` tracking stats.
- Clear messages for common camera errors, with a fallback to any camera resolution.
- GitHub star and fork buttons with live counts, favicon, social preview image and link-sharing meta tags.
- Accessible interface: system font, large touch targets, visible keyboard focus and reduced-motion support.
- Static, build-free code organized into `assets/css`, `assets/js` modules and `assets/img`, deployed to GitHub Pages.

[Unreleased]: https://github.com/jmrashed/air-music/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/jmrashed/air-music/releases/tag/v1.0.0
