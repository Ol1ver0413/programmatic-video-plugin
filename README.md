# Programmatic Video

[![Version](https://img.shields.io/badge/version-0.2.0-ffdf48?style=flat&labelColor=131826)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-5aeeff?style=flat&labelColor=131826)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-87fc59?style=flat&labelColor=131826)](package.json)
[![Douyin: 47421190572](https://img.shields.io/badge/Douyin-47421190572-FE2C55?style=flat&logo=tiktok&logoColor=white)](https://www.douyin.com/search/47421190572?type=user)

**English** | [简体中文](README.zh-CN.md)

**An editable audiovisual arsenal for AI coding agents — high creative freedom, 60fps hybrid HD rendering, zero workflow bureaucracy.**

![Real 60fps hybrid HD frames produced with Programmatic Video Arsenal v2](docs/images/showcase.jpg)

> Rendered directly from code + AI-drawn sprite sheets at **1280×720 @ 60fps** with beat-synced multi-track SFX, comic HUDs, and crisp pixel art — every scene stays 100% editable in `project.json` and `src/scenes.js`.

---

## Philosophy: An Arsenal, Not a Cage

Early agent video plugins often fail by wrapping models in rigid step-by-step bureaucracy (mandatory multi-file planning rituals, locked palettes, single-scene templates) that turns expressive models into stiff slide-show builders.

**Programmatic Video v2 flips that model:**

- **Creative freedom belongs to the director.** Color palettes, lighting moods, character likeness, comedy timing, and camera cuts always follow the lyrics and story — never a hardcoded template.
- **Mechanical grind belongs to the arsenal.** Beat onset extraction, clean background matting without eating white eyes, procedural arcade SFX, impact FX, 60fps browser preview with Web Audio, and verified FFmpeg H.264 export are all zero-dependency, one-command tools.
- **Low rework by default.** Align a one-page shot sheet, validate the hero look and a 5-second moving sample early, then scale to the full cut — edit any single scene or timestamp without regenerating approved assets.

![Programmatic Video Arsenal v2 Architecture](docs/images/arsenal-architecture.svg)

---

## What's in the Arsenal

### 1. Hybrid HD Canvas Runtime (`1280×720 @ 60fps` default)

Keep pixel sprites razor-sharp with `drawCrispSprite` (`imageSmoothingEnabled = false`) while rendering floating pill captions, comic speech bubbles, boss HP bars, rhythm combo meters, shockwaves, and particles at native HD resolution.

| Module | Exports & Capabilities |
|---|---|
| **`juice.mjs`** | `shockwaveRing`, `pixelSparkles`, `confettiBurst`, `drawTrailArc`, `speedLines`, `hitStopTime`, `knockbackTransform`, `squashStretch`, `shakeOffset`, `popScale`, `beatPulse` |
| **`comic-hud.mjs`** | `createTheme`, `drawSpeechBubble` (with in-place text flips), `drawTag`, `drawHpBar`, `drawRhythmMeter`, `drawViewfinder`, floating pill captions |
| **`staging.mjs`** | Foreground pop-ins, wipe/flash transitions, dynamic camera framing |
| **`animation.mjs`** | `drawBackdrop`, `drawCrispSprite`, `cameraAt`, `createPoseLibrary`, `drawPose`, `stateAt`, `captionRowsAt`, deterministic `seeded` PRNG |

Three built-in project presets via `init --preset`:
- **`hd`** (default): `1280×720 @ 60fps` landscape MV / showcase
- **`vertical`**: `720×1280 @ 60fps` Douyin / Reels / Shorts
- **`classic`**: `320×180 @ 30fps` retro pixel upscale

### 2. Zero-Dependency Media CLI

| Command | What it does |
|---|---|
| `programmatic-video init` | Scaffold a standalone editable video project (`--preset hd\|vertical\|classic`, optional `--with-docs`) |
| `programmatic-video beats` | Extract BPM, beat grid, and strong onset transients directly from local audio (`beats.json`) |
| `programmatic-video matte` | Edge-flood background removal & halo defringe (`--dir`, `--trim`, `--force`) while preserving interior white eyes & highlights |
| `programmatic-video sfx` | Synthesize a ready-to-use arcade/comic WAV SFX pack (`impact`, `kick`, `pop`, `whoosh`, `sparkle`, `bell`, `spring`, `shutter`, `clang`, `tear`, `riser`, `thump`, `scan`) |
| `programmatic-video preview` | Launch the **Director Studio** — 60fps live canvas + Web Audio BGM/SFX playback, beat ticks, scene chips, `Space` play/pause, `←/→` frame step, `L` loop, `S` 0.5×/1× speed, `M` timestamp notes |
| `programmatic-video render` | Stream raw RGBA frames directly to FFmpeg H.264 + automatic multi-track BGM/SFX mixing + incremental scene cache |
| `programmatic-video frames` | Export QA contact sheets from source or encoded MP4 for visual frame-by-frame inspection |
| `programmatic-video validate` | Verify full-frame H.264 decode, audio sync correlation, caption integrity, and project manifest hashes |
| `programmatic-video doctor` | Check Node.js, FFmpeg/ffprobe, and Chrome/Edge/Playwright availability |

---

## Quick Start

### Requirements
- **Node.js 20+**
- **FFmpeg** (with `ffprobe`)
- **Chrome, Microsoft Edge, or Playwright Chromium**

### Install CLI

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin
npm install --global .
programmatic-video doctor
```

Then **load the plugin in Codex or Claude Code** using the [setup guide](docs/getting-started.md). *(CLI installation and host plugin loading are separate steps; the package is not published to npm.)*

### Start Directing

Invoke `using-programmatic-video` in your coding agent and describe what you want to build:

> Make a 45-second pixel-art rap MV for this audio clip. Extract beats first, align a one-page lyrics-to-visual-gag shot sheet with me, verify the hero look and a 5s moving sample, then build the full 60fps cut with SFX and contact-sheet QA.

### Standalone Project Layout

```text
my-video/
├── project.json          # Timeline, scenes, assets, theme, SFX triggers, caption config
├── captions.json         # Timed lyric/dialogue rows
├── index.html            # Director Studio (60fps live preview + beat ticks + M-key notes)
├── src/
│   ├── scenes.js         # Scene choreography & visual gags
│   ├── drawing.js        # Re-exports juice, comic-hud, staging & animation primitives
│   └── player.js         # Deterministic time-driven Canvas + Web Audio runtime
├── assets/               # Backgrounds, matted sprites, audio, beats.json, SFX WAVs, fonts
├── tools/                # Copied standalone runtime (project runs with zero external links)
└── output/               # Rendered 60fps MP4, render-report.json, QA contact sheets
```

---

## Documentation

- [Setup & Migration Guide](docs/getting-started.md)
- [Visual & Audio Arsenal Reference](skills/using-programmatic-video/references/arsenal.md)
- [MV Directing & Comedy Craft](skills/using-programmatic-video/references/mv-craft.md)
- [CLI & Project Conventions](skills/using-programmatic-video/references/toolkit.md)
- [Production Lessons](docs/production-lessons.md)
- [Changelog](CHANGELOG.md) · [Releasing](docs/releasing.md)

*Note: Most in-depth craft guides are currently written in Chinese. WorkBuddy / CodeBuddy distribution metadata is included (unverified desktop listing — see [distribution notes](docs/workbuddy.md)).*

## License

[MIT](LICENSE). Bundled pixel fonts retain their [original licenses](templates/video/assets/fonts/LICENSE.txt).
