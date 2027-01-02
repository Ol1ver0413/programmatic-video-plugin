<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.zh-CN.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/hero-light.zh-CN.svg">
  <img alt="programmatic-video — 面向 AI Coding Agent 的可编辑视听武器库" src="docs/images/hero-light.zh-CN.svg" width="760">
</picture>

<br/>

[![v0.2.2](https://img.shields.io/badge/v0.2.2-%E6%AD%A6%E5%99%A8%E5%BA%93-B45309?style=flat-square&labelColor=27272A)](CHANGELOG.md)
[![60fps HD](https://img.shields.io/badge/Canvas-1280×720%20@%2060fps-047857?style=flat-square&labelColor=27272A)](#核心组成)
[![Plugin](https://img.shields.io/badge/Plugin-3%20Skills%20%2B%201%20Subagent-6D28D9?style=flat-square&labelColor=27272A)](#核心组成)
[![抖音 47421190572](https://img.shields.io/badge/%E6%8A%96%E9%9F%B3-47421190572-FE2C55?style=flat-square&labelColor=27272A)](https://www.douyin.com/search/47421190572?type=user)

<p>
  <a href="#核心组成"><b>核心组成</b></a> &nbsp;·&nbsp;
  <a href="#快速开始"><b>快速开始</b></a> &nbsp;·&nbsp;
  <a href="docs/getting-started.md"><b>安装指南</b></a> &nbsp;·&nbsp;
  <a href="README.md"><b>English</b></a>
</p>

</div>

---

![使用 Programmatic Video 实拍导出的 60fps 高清成片抽帧](docs/images/showcase.jpg)

<p align="center"><b>做武器库，不做流程牢笼。</b> 色彩、光影、人物神韵与笑点跟歌词走；零依赖工具包圆全部工程脏活。</p>

---

### 核心组成

| 层次 | 模块 | 负责什么 |
| :--- | :--- | :--- |
| **3&nbsp;个&nbsp;Skill** | [`using-programmatic-video`](skills/using-programmatic-video/SKILL.md) · [`producing-video`](skills/producing-video/SKILL.md) · [`reviewing-video`](skills/reviewing-video/SKILL.md) | 一页纸歌词分镜、60fps 高清编排与审片精修（[Session Hook](hooks/session-start.mjs) 自动引导） |
| **1&nbsp;个&nbsp;Subagent** | [`video-reviewer`](agents/video-reviewer.md) *（Review + Taste 毒舌审美官）* | 独立只读子代理，同步把关白边/缺字/卡点与动作复读、人物神韵、喜剧密度 |
| **本地&nbsp;CLI** | `init` · `beats` · `slice` · `matte` · `sfx` · `preview` · `render --master` · `frames` · `validate --audit` | 拼图切抠、Kick/Snare 分频鼓点、13 种音效、60fps 带声看片台、`-12 LUFS` 母带与缺字/亮度/卡顿体检 |

---

### 整体架构

插件通过 3 个 Skill 和 1 个毒舌审片子代理把控创意与品味，底层由零依赖媒体 CLI、高清混合运行时与母带导出引擎支撑。

![Programmatic Video 视听武器库架构图](docs/images/arsenal-architecture.zh-CN.svg)

---

### 快速开始

准备 **Node.js 20+**、**FFmpeg / ffprobe** 及 **Chrome、Edge 或 Playwright Chromium**。

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin && npm install --global .
programmatic-video doctor
```

按[安装指南](docs/getting-started.md)加载到 Codex 或 Claude Code，启用 `using-programmatic-video` 即可开拍：

> 给这首歌的 45 秒高潮做一条像素说唱 MV。先提鼓点、对齐一页纸玩梗分镜表，验完主角造型和 5 秒小样，再派 Review + Taste 子代理打磨并导出 60fps 响度母带。

<details>
<summary><b>常用 CLI 参数与 Canvas 原语</b></summary>

- **画幅预设（`init --preset`）**：`hd`（`1280×720@60fps`，默认）· `vertical`（`720×1280@60fps`）· `classic`（`320×180@30fps`）· 按需 `--with-docs`
- **拼图一键切抠**：`programmatic-video slice --input sheet.png --grid 4x2 --names ... --out assets/poses --matte --trim --force`
- **响度母带与体检**：`programmatic-video render --project . --master --no-stills` · `programmatic-video validate --project . --input output/video.mp4 --audit`
- **看片台快捷键**：`Space` 播停 · `←/→` 逐帧 · `L` 循环 · `S` 0.5×/1× · `M` 记时间点
- **高清原语（`src/drawing.js`）**：`juice.mjs`（`beatBounce` 鼓点摇头 / 眼芒 / 斜切分屏 / 冲击波 / 顿帧 / 震屏）· `comic-hud.mjs`（反转气泡/血条/连击/字幕）· `staging.mjs`（锐利像素/探头）

</details>

---

<p align="center">
  <a href="docs/getting-started.md">安装指南</a> ·
  <a href="skills/using-programmatic-video/references/arsenal.md">视听武器库</a> ·
  <a href="skills/using-programmatic-video/references/mv-craft.md">MV 导演手册</a> ·
  <a href="skills/using-programmatic-video/references/toolkit.md">CLI 文档</a> ·
  <a href="CHANGELOG.md">更新日志</a> ·
  <a href="docs/workbuddy.md">WorkBuddy</a> ·
  <a href="LICENSE">MIT 协议</a>
</p>
