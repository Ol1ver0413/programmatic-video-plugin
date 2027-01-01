<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/hero-light.svg">
  <img alt="programmatic-video — An editable audiovisual arsenal for AI coding agents" src="docs/images/hero-light.svg" width="760">
</picture>

<br/>

[![Version 0.2.1](https://img.shields.io/badge/v0.2.1-Arsenal-B45309?style=flat-square&labelColor=27272A)](CHANGELOG.md)
[![1280x720 60fps](https://img.shields.io/badge/Canvas-1280×720%20@%2060fps-047857?style=flat-square&labelColor=27272A)](#arsenal)
[![3 Skills + Taste Critic](https://img.shields.io/badge/Plugin-3%20Skills%20%2B%20Taste%20Critic-6D28D9?style=flat-square&labelColor=27272A)](#arsenal)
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

**An Arsenal, Not a Cage.** A Codex / Claude Code plugin (**3 focused skills + session hook + independent Review & Taste Critic + zero-dep CLI**). Lyrics and comedy drive the palette, lighting, and gags; the CLI handles sheet slicing, matting, beat/phrase timing, 60fps preview, `-12 LUFS` mastering, and font-glyph/halo QA.

---

## Arsenal

| Layer | Modules / Commands | What it gives your agent |
| :--- | :--- | :--- |
| **Plugin & Critic** | `using-programmatic-video` · `producing-video` · `reviewing-video` · `video-reviewer` | Fast shot-sheet alignment + Review & Taste Critic (audits halos, tofu glyphs, vocal sync, pose fatigue & likeness) |
| **Local Media CLI** | `slice` · `matte` · `beats` · `sfx` · `frames` | Grid sheet slice+matte, edge-flood cutout keeping white eyes, BPM + vocal phrases, 13 arcade WAVs, QA sheets |
| **Hybrid HD & Master** | `juice` · `comic-hud` · `staging` · `preview` · `render --master` · `validate --audit` | Crisp pixel sprites + HD shockwaves/HUD, 60fps Web Audio studio, `-12 LUFS` H.264 export, glyph & halo check |

![Programmatic Video Arsenal Architecture](docs/images/arsenal-architecture.svg)

---

## Quick Start

Requires **Node.js 20+**, **FFmpeg / ffprobe**, and **Chrome, Edge, or Playwright Chromium**.

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin && npm install --global .
programmatic-video doctor
```

Load the plugin in Codex or Claude Code ([setup guide](docs/getting-started.md)), invoke `using-programmatic-video`, and direct:

> Make a 45s pixel-art rap MV for this clip. Extract beats, align a one-page lyrics-to-gag shot sheet, verify the hero look and a 5s sample, then run the Review + Taste Critic before rendering the mastered 60fps cut.

<details>
<summary><b>CLI Presets &amp; Project Layout</b></summary>

- **Presets (`init --preset`)**: `hd` (`1280×720@60fps`, default) · `vertical` (`720×1280@60fps`) · `classic` (`320×180@30fps`) · add `--with-docs` only if you want planning docs.
- **One-shot sheet slice + matte**: `programmatic-video slice --input sheet.png --grid 4x2 --names a,b,... --out assets/poses --matte --trim --force`
- **Mastered export & full audit**: `programmatic-video render --project . --master --no-stills` & `programmatic-video validate --project . --input output/video.mp4 --audit`
- **Studio shortcuts (`preview`)**: `Space` play/pause · `←/→` frame step · `L` loop · `S` 0.5×/1× · `M` mark timestamp note.

</details>

---

[Setup](docs/getting-started.md) · [Arsenal Reference](skills/using-programmatic-video/references/arsenal.md) · [MV Craft](skills/using-programmatic-video/references/mv-craft.md) · [CLI Conventions](skills/using-programmatic-video/references/toolkit.md) · [Changelog](CHANGELOG.md) · [WorkBuddy](docs/workbuddy.md) · [MIT License](LICENSE) *(bundled fonts retain their [original licenses](templates/video/assets/fonts/LICENSE.txt))*
