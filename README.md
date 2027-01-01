<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/hero-light.svg">
  <img alt="programmatic-video — An editable audiovisual arsenal for AI coding agents" src="docs/images/hero-light.svg" width="760">
</picture>

<br/>

[![Version 0.2.0](https://img.shields.io/badge/v0.2.0-Arsenal%20V2-B45309?style=flat-square&labelColor=27272A)](CHANGELOG.md)
[![1280x720 60fps](https://img.shields.io/badge/Canvas-1280×720%20@%2060fps-047857?style=flat-square&labelColor=27272A)](#arsenal)
[![Node 20+](https://img.shields.io/badge/Node-%3E%3D20-6D28D9?style=flat-square&labelColor=27272A)](package.json)
[![Douyin 47421190572](https://img.shields.io/badge/Douyin-47421190572-FE2C55?style=flat-square&labelColor=27272A)](https://www.douyin.com/search/47421190572?type=user)

<p>
  <a href="#arsenal"><b>Arsenal</b></a> &nbsp;·&nbsp;
  <a href="#quick-start"><b>Quick Start</b></a> &nbsp;·&nbsp;
  <a href="docs/getting-started.md"><b>Setup</b></a> &nbsp;·&nbsp;
  <a href="skills/using-programmatic-video/references/arsenal.md"><b>Primitives</b></a> &nbsp;·&nbsp;
  <a href="README.zh-CN.md"><b>简体中文</b></a>
</p>

</div>

---

![Real 60fps hybrid HD frames rendered with Programmatic Video](docs/images/showcase.jpg)

**An Arsenal, Not a Cage.** Color, lighting, character likeness, and visual gags follow the lyrics and story. Zero-dependency tools handle the mechanical grind — matting, beat timing, impact FX, 60fps preview, and verified FFmpeg export.

---

## Arsenal

| Layer | Modules / Commands | What it gives your agent |
| :--- | :--- | :--- |
| **Media CLI** | `beats` · `matte` · `sfx` · `frames` | Onset/BPM grid, edge-flood cutout keeping white eyes, 13 arcade WAVs, QA contact sheets |
| **Hybrid HD Runtime** | `juice.mjs` · `comic-hud.mjs` · `staging.mjs` | Crisp pixel sprites (`drawCrispSprite`) + HD shockwaves, hit-stop, flipping bubbles, HP/combo HUD |
| **Studio & Export** | `preview` · `render` · `audio-mix` · `validate` | 60fps live preview + Web Audio + `M` notes, raw RGBA H.264 pipe, multi-track SFX mix, decode QA |

![Programmatic Video Arsenal v2 Architecture](docs/images/arsenal-architecture.svg)

---

## Quick Start

Requires **Node.js 20+**, **FFmpeg / ffprobe**, and **Chrome, Edge, or Playwright Chromium**.

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin && npm install --global .
programmatic-video doctor
```

Load the plugin in Codex or Claude Code ([setup guide](docs/getting-started.md)), invoke `using-programmatic-video`, and direct:

> Make a 45s pixel-art rap MV for this clip. Extract beats, align a one-page lyrics-to-gag shot sheet, verify the hero look and a 5s sample, then render the full 60fps cut.

<details>
<summary><b>CLI Presets &amp; Project Layout</b></summary>

- **Presets (`init --preset`)**: `hd` (`1280×720@60fps`, default) · `vertical` (`720×1280@60fps`) · `classic` (`320×180@30fps`) · add `--with-docs` only if you want planning docs.
- **Studio shortcuts (`preview`)**: `Space` play/pause · `←/→` frame step · `L` loop · `S` 0.5×/1× · `M` mark timestamp note.
- **Project files**: `project.json` (timeline, scenes, SFX, theme) · `captions.json` · `src/{scenes,drawing,player}.js` · `assets/` · `tools/` · `output/video.mp4`.

</details>

---

[Setup](docs/getting-started.md) · [Arsenal Reference](skills/using-programmatic-video/references/arsenal.md) · [MV Craft](skills/using-programmatic-video/references/mv-craft.md) · [CLI Conventions](skills/using-programmatic-video/references/toolkit.md) · [Changelog](CHANGELOG.md) · [WorkBuddy](docs/workbuddy.md) · [MIT License](LICENSE) *(bundled fonts retain their [original licenses](templates/video/assets/fonts/LICENSE.txt))*
