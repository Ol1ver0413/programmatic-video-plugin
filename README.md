<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/hero-light.svg">
  <img alt="programmatic-video — An editable audiovisual arsenal for AI coding agents" src="docs/images/hero-light.svg" width="760">
</picture>

<br/>

[![Version 0.2.1](https://img.shields.io/badge/v0.2.1-Arsenal-B45309?style=flat-square&labelColor=27272A)](CHANGELOG.md)
[![1280x720 60fps](https://img.shields.io/badge/Canvas-1280×720%20@%2060fps-047857?style=flat-square&labelColor=27272A)](#local-cli)
[![3 Skills + 1 Subagent](https://img.shields.io/badge/Plugin-3%20Skills%20%2B%201%20Subagent-6D28D9?style=flat-square&labelColor=27272A)](#skills--subagent)
[![Douyin 47421190572](https://img.shields.io/badge/Douyin-47421190572-FE2C55?style=flat-square&labelColor=27272A)](https://www.douyin.com/search/47421190572?type=user)

<p>
  <a href="#skills--subagent"><b>Skills &amp; Subagent</b></a> &nbsp;·&nbsp;
  <a href="#local-cli"><b>CLI</b></a> &nbsp;·&nbsp;
  <a href="#quick-start"><b>Quick Start</b></a> &nbsp;·&nbsp;
  <a href="docs/getting-started.md"><b>Setup</b></a> &nbsp;·&nbsp;
  <a href="README.zh-CN.md"><b>简体中文</b></a>
</p>

</div>

---

![Real 60fps hybrid HD frames rendered with Programmatic Video](docs/images/showcase.jpg)

**An Arsenal, Not a Cage.** A Codex / Claude Code plugin built around **3 focused skills + 1 independent Review & Taste subagent + a zero-dependency media CLI**. Color, lighting, character likeness, and gags follow your lyrics and story; the CLI handles sheet slicing, matting, beat timing, 60fps preview, `-12 LUFS` mastering, and QA checks.

![Programmatic Video Arsenal Architecture](docs/images/arsenal-architecture.svg)

---

## Skills & Subagent

| Component | Role | What it does |
| :--- | :--- | :--- |
| **[`using-programmatic-video`](skills/using-programmatic-video/SKILL.md)** | Skill · Entry & Arsenal | Aligns a 1-page lyrics-to-gag shot sheet; loads [visual primitives](skills/using-programmatic-video/references/arsenal.md) & [MV craft](skills/using-programmatic-video/references/mv-craft.md) |
| **[`producing-video`](skills/producing-video/SKILL.md)** | Skill · Production | Runs `slice`/`matte`/`beats`/`sfx`, builds 60fps scenes in `src/scenes.js`, previews & exports mastered MP4 |
| **[`reviewing-video`](skills/reviewing-video/SKILL.md)** | Skill · QA & Polish | Runs `validate --audit` + `frames` contact sheets and drives targeted punch-up passes |
| **[`video-reviewer`](agents/video-reviewer.md)** | **Subagent · Review + Taste Critic** | Independent read-only critic auditing both **QA** (white halos, tofu glyphs, HUD clipping, vocal sync) & **Taste** (anti-slop, pose fatigue, likeness, comedy density) |
| **[`session-start.mjs`](hooks/session-start.mjs)** | Hook · Bootstrap | Auto-loads the entry guide on session start across Codex, Claude Code, and WorkBuddy manifests |

---

## Local CLI

Zero external runtime deps beyond **Node.js 20+**, **FFmpeg / ffprobe**, and **Chrome, Edge, or Playwright Chromium**.

| Command | Key Flags | What it does |
| :--- | :--- | :--- |
| `programmatic-video init` | `--out DIR --audio FILE --preset hd\|vertical\|classic` | Scaffolds an editable `1280×720@60fps` project (`--with-docs` optional) |
| `programmatic-video beats` | `--input AUDIO --out beats.json` | Extracts BPM, strong beat onsets & vocal/energy `phrases` |
| `programmatic-video slice` | `--input SHEET --grid 4x2 --names ... --matte --trim` | Slices sprite sheets, edge-flood mattes, trims & audits border halos in one shot |
| `programmatic-video matte` | `--dir RAW --out POSES --trim --force` | Batch edge-flood cutout + defringe while preserving white eyes/highlights |
| `programmatic-video sfx` | `--out assets/sfx` | Synthesizes 13 procedural arcade/comic WAV sound effects |
| `programmatic-video preview` | `--project DIR` | 60fps live Director Studio + Web Audio BGM/SFX (`Space`, `←/→`, `L`, `S`, `M` notes) |
| `programmatic-video render` | `--project DIR --master --no-stills` | Zero-copy RGBA → H.264 pipe + multi-track SFX mix + `-12 LUFS` loudness mastering |
| `programmatic-video frames` | `--project DIR --input output/video.mp4` | Exports QA contact sheets for the Review & Taste subagent |
| `programmatic-video validate` | `--project DIR --input output/video.mp4 --audit` | Verifies full H.264 decode, audio sync, **missing font glyphs (tofu)** & **white halos** |

---

## Quick Start

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin && npm install --global .
programmatic-video doctor
```

Load the plugin in Codex or Claude Code ([setup guide](docs/getting-started.md)), invoke `using-programmatic-video`, and direct:

> Make a 45s pixel-art rap MV for this clip. Extract beats, align a one-page lyrics-to-gag shot sheet, verify the hero look and a 5s sample, then run the Review + Taste subagent before rendering the mastered 60fps cut.

<details>
<summary><b>Hybrid HD Runtime Primitives (`src/drawing.js`) &amp; Presets</b></summary>

- **`juice.mjs`**: `shockwaveRing`, `pixelSparkles`, `confettiBurst`, `drawTrailArc`, `speedLines`, `hitStopTime`, `knockbackTransform`, `squashStretch`, `shakeOffset`, `popScale`, `beatPulse`
- **`comic-hud.mjs`**: `createTheme`, `drawSpeechBubble` (with in-place flips), `drawTag`, `drawHpBar`, `drawRhythmMeter`, `drawViewfinder`, floating pill captions
- **`staging.mjs` & `animation.mjs`**: `drawCrispSprite`, `drawBackdrop`, `stagePopIn`, `sceneTransition`, `createPoseLibrary`, `cameraAt`
- **Presets**: `hd` (`1280×720@60fps`, default) · `vertical` (`720×1280@60fps`) · `classic` (`320×180@30fps`)

</details>

---

[Setup](docs/getting-started.md) · [Arsenal Reference](skills/using-programmatic-video/references/arsenal.md) · [MV Craft](skills/using-programmatic-video/references/mv-craft.md) · [CLI Conventions](skills/using-programmatic-video/references/toolkit.md) · [Changelog](CHANGELOG.md) · [WorkBuddy](docs/workbuddy.md) · [MIT License](LICENSE) *(bundled fonts retain their [original licenses](templates/video/assets/fonts/LICENSE.txt))*
