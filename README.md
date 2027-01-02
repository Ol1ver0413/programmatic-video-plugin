<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/hero-light.svg">
  <img alt="programmatic-video — An editable audiovisual arsenal for AI coding agents" src="docs/images/hero-light.svg" width="760">
</picture>

<br/>

[![v0.2.2](https://img.shields.io/badge/v0.2.2-Arsenal-B45309?style=flat-square&labelColor=27272A)](CHANGELOG.md)
[![60fps HD](https://img.shields.io/badge/Canvas-1280×720%20@%2060fps-047857?style=flat-square&labelColor=27272A)](#whats-inside)
[![Plugin](https://img.shields.io/badge/Plugin-3%20Skills%20%2B%201%20Subagent-6D28D9?style=flat-square&labelColor=27272A)](#whats-inside)
[![Douyin 47421190572](https://img.shields.io/badge/Douyin-47421190572-FE2C55?style=flat-square&labelColor=27272A)](https://www.douyin.com/search/47421190572?type=user)

<p>
  <a href="#whats-inside"><b>What's Inside</b></a> &nbsp;·&nbsp;
  <a href="#quick-start"><b>Quick Start</b></a> &nbsp;·&nbsp;
  <a href="docs/getting-started.md"><b>Setup</b></a> &nbsp;·&nbsp;
  <a href="README.zh-CN.md"><b>简体中文</b></a>
</p>

</div>

---

![Real 60fps hybrid HD frames rendered with Programmatic Video](docs/images/showcase.jpg)

<p align="center"><b>An Arsenal, Not a Cage.</b> Lyrics &amp; comedy drive color, lighting, and gags — zero-dep tools handle everything mechanical.</p>

---

### What's Inside

| Layer | Components | Purpose |
| :--- | :--- | :--- |
| **3&nbsp;Skills** | [`using-programmatic-video`](skills/using-programmatic-video/SKILL.md) · [`producing-video`](skills/producing-video/SKILL.md) · [`reviewing-video`](skills/reviewing-video/SKILL.md) | 1-page shot sheet, 60fps hybrid HD scene building & polish ([hook](hooks/session-start.mjs) auto-loads entry) |
| **1&nbsp;Subagent** | [`video-reviewer`](agents/video-reviewer.md) *(Review + Taste Critic)* | Independent critic catching halos, tofu glyphs, vocal lag, pose fatigue & weak gags |
| **Local&nbsp;CLI** | `init` · `beats` · `slice` · `matte` · `sfx` · `preview` · `render --master` · `frames` · `validate --audit` | Sheet cut+matte, Kick/Snare beats, 13 arcade WAVs, 60fps Web Audio studio, `-12 LUFS` H.264 & motion/glyph QA |

---

### Architecture

The plugin handles creative direction and taste through 3 skills and 1 critic subagent, backed by zero-dep media, Canvas, and export tools.

![Programmatic Video Arsenal Architecture](docs/images/arsenal-architecture.svg)

---

### Quick Start

Requires **Node.js 20+**, **FFmpeg / ffprobe**, and **Chrome, Edge, or Playwright Chromium**.

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin && npm install --global .
programmatic-video doctor
```

Load the plugin in Codex or Claude Code ([setup guide](docs/getting-started.md)), invoke `using-programmatic-video`, and prompt:

> Make a 45s pixel-art rap MV for this clip. Extract beats, align a 1-page gag shot sheet, verify the hero look and a 5s sample, then run the Review + Taste subagent before exporting the mastered 60fps cut.

<details>
<summary><b>CLI Flags &amp; Runtime Primitives</b></summary>

- **Presets (`init --preset`)**: `hd` (`1280×720@60fps`, default) · `vertical` (`720×1280@60fps`) · `classic` (`320×180@30fps`) · `--with-docs` optional
- **Sheet slice + matte**: `programmatic-video slice --input sheet.png --grid 4x2 --names ... --out assets/poses --matte --trim --force`
- **Master & audit**: `programmatic-video render --project . --master --no-stills` · `programmatic-video validate --project . --input output/video.mp4 --audit`
- **Preview keys**: `Space` play/pause · `←/→` frame step · `L` loop · `S` 0.5×/1× · `M` mark note
- **Canvas primitives (`src/drawing.js`)**: `juice.mjs` (`beatBounce`, `drawEyeGlow`, `drawSplitPanels`, shockwave, hit-stop, shake, knockback) · `comic-hud.mjs` (flipping bubbles, HP/combo HUD, captions) · `staging.mjs` (`drawCrispSprite`, pop-ins)

</details>

---

<p align="center">
  <a href="docs/getting-started.md">Setup</a> ·
  <a href="skills/using-programmatic-video/references/arsenal.md">Arsenal</a> ·
  <a href="skills/using-programmatic-video/references/mv-craft.md">MV Craft</a> ·
  <a href="skills/using-programmatic-video/references/toolkit.md">CLI Docs</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="docs/workbuddy.md">WorkBuddy</a> ·
  <a href="LICENSE">MIT License</a>
</p>
