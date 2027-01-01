<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.zh-CN.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/hero-light.zh-CN.svg">
  <img alt="programmatic-video — 面向 AI Coding Agent 的可编辑视听武器库" src="docs/images/hero-light.zh-CN.svg" width="760">
</picture>

<br/>

[![v0.2.1 武器库](https://img.shields.io/badge/v0.2.1-%E6%AD%A6%E5%99%A8%E5%BA%93-B45309?style=flat-square&labelColor=27272A)](CHANGELOG.md)
[![1280x720 60fps](https://img.shields.io/badge/Canvas-1280×720%20@%2060fps-047857?style=flat-square&labelColor=27272A)](#武器库)
[![3 Skills + 审美官](https://img.shields.io/badge/Plugin-3%20Skills%20%2B%20%E5%AE%A1%E7%BE%8E%E5%AE%98-6D28D9?style=flat-square&labelColor=27272A)](#武器库)
[![抖音 47421190572](https://img.shields.io/badge/%E6%8A%96%E9%9F%B3-47421190572-FE2C55?style=flat-square&labelColor=27272A)](https://www.douyin.com/search/47421190572?type=user)

<p>
  <a href="#武器库"><b>武器库</b></a> &nbsp;·&nbsp;
  <a href="#快速开始"><b>快速开始</b></a> &nbsp;·&nbsp;
  <a href="docs/getting-started.md"><b>安装指南</b></a> &nbsp;·&nbsp;
  <a href="skills/using-programmatic-video/references/arsenal.md"><b>原语手册</b></a> &nbsp;·&nbsp;
  <a href="README.md"><b>English</b></a>
</p>

</div>

---

![使用 Programmatic Video 实拍导出的 60fps 高清成片抽帧](docs/images/showcase.jpg)

**做武器库，不做流程牢笼。** 一个面向 Codex / Claude Code 的视频创作插件（**3 个精干 Skill + Session Hook + 独立 Review & Taste 毒舌审美官 + 零依赖 CLI**）。色彩、光影和笑点全跟歌词走；拼图切抠、鼓点乐句、60fps 带声看片、`-12 LUFS` 响度母带和防缺字/防白边体检由 CLI 一键包圆。

---

## 武器库

| 层次 | 模块 / 命令 | 解决什么问题 |
| :--- | :--- | :--- |
| **Plugin & 审美官** | `using-programmatic-video` · `producing-video` · `reviewing-video` · `video-reviewer` | 一页纸对齐分镜 + 毒舌 Review & Taste 审片（抓白边、缺字豆腐块、卡点延迟、动作复读与敷衍替身） |
| **本地媒体 CLI** | `slice` · `matte` · `beats` · `sfx` · `frames` | 4×2/3×2 拼图一键切抠、边缘泛洪保白眼珠、BPM+人声乐句提取、13 种街机音效、QA 抽帧拼图 |
| **高清渲染与母带** | `juice` · `comic-hud` · `staging` · `preview` · `render --master` · `validate --audit` | 锐利像素+高清粒子 HUD、60fps 带声看片台、`-12 LUFS` 响度母带导出、自动扫字形与白边 |

![Programmatic Video 视听武器库架构图](docs/images/arsenal-architecture.zh-CN.svg)

---

## 快速开始

准备 **Node.js 20+**、**FFmpeg / ffprobe**，以及 **Chrome、Edge 或 Playwright Chromium**。

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin && npm install --global .
programmatic-video doctor
```

按[安装指南](docs/getting-started.md)加载到 Codex 或 Claude Code，启用 `using-programmatic-video` 即可开拍：

> 给这首歌的 45 秒高潮做一条像素说唱 MV。先提鼓点、对齐一页纸的歌词玩梗分镜表，验完主角造型和 5 秒小样，再让 Review + Taste 审片打磨并导出 60fps 响度母带。

<details>
<summary><b>常用命令与画幅预设</b></summary>

- **画幅预设（`init --preset`）**：`hd`（`1280×720@60fps`，默认）· `vertical`（`720×1280@60fps`）· `classic`（`320×180@30fps`）· 需要流程文档再加 `--with-docs`。
- **拼图一键切抠**：`programmatic-video slice --input sheet.png --grid 4x2 --names a,b,... --out assets/poses --matte --trim --force`
- **响度母带与全量体检**：`programmatic-video render --project . --master --no-stills` 与 `programmatic-video validate --project . --input output/video.mp4 --audit`
- **看片台快捷键（`preview`）**：`Space` 播停 · `←/→` 逐帧 · `L` 循环 · `S` 0.5×/1× · `M` 记时间点反馈。

</details>

---

[安装指南](docs/getting-started.md) · [视听武器库](skills/using-programmatic-video/references/arsenal.md) · [MV 导演手册](skills/using-programmatic-video/references/mv-craft.md) · [CLI 约定](skills/using-programmatic-video/references/toolkit.md) · [更新日志](CHANGELOG.md) · [WorkBuddy 说明](docs/workbuddy.md) · [MIT 协议](LICENSE) *（附带字体保留[原有许可证](templates/video/assets/fonts/LICENSE.txt)）*
