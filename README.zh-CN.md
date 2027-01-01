<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.zh-CN.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/hero-light.zh-CN.svg">
  <img alt="programmatic-video — 面向 AI Coding Agent 的可编辑视听武器库" src="docs/images/hero-light.zh-CN.svg" width="760">
</picture>

<br/>

[![v0.2.1 武器库](https://img.shields.io/badge/v0.2.1-%E6%AD%A6%E5%99%A8%E5%BA%93-B45309?style=flat-square&labelColor=27272A)](CHANGELOG.md)
[![1280x720 60fps](https://img.shields.io/badge/Canvas-1280×720%20@%2060fps-047857?style=flat-square&labelColor=27272A)](#本地-cli)
[![3 Skills + 1 Subagent](https://img.shields.io/badge/Plugin-3%20Skills%20%2B%201%20Subagent-6D28D9?style=flat-square&labelColor=27272A)](#skills-与-subagent)
[![抖音 47421190572](https://img.shields.io/badge/%E6%8A%96%E9%9F%B3-47421190572-FE2C55?style=flat-square&labelColor=27272A)](https://www.douyin.com/search/47421190572?type=user)

<p>
  <a href="#skills-与-subagent"><b>Skills 与 Subagent</b></a> &nbsp;·&nbsp;
  <a href="#本地-cli"><b>CLI 工具</b></a> &nbsp;·&nbsp;
  <a href="#快速开始"><b>快速开始</b></a> &nbsp;·&nbsp;
  <a href="docs/getting-started.md"><b>安装指南</b></a> &nbsp;·&nbsp;
  <a href="README.md"><b>English</b></a>
</p>

</div>

---

![使用 Programmatic Video 实拍导出的 60fps 高清成片抽帧](docs/images/showcase.jpg)

**做武器库，不做流程牢笼。** 一个面向 Codex / Claude Code 的视频创作插件，由 **3 个精干 Skill + 1 个独立 Review & Taste 审美子代理（Subagent）+ 零依赖本地 CLI** 组成。色彩、光影、人物神韵和笑点完全跟歌词走；拼图切抠、鼓点乐句、60fps 看片台、`-12 LUFS` 母带和防缺字/防白边体检全由 CLI 一键包圆。

![Programmatic Video 视听武器库架构图](docs/images/arsenal-architecture.zh-CN.svg)

---

## Skills 与 Subagent

| 组件 | 定位 | 负责什么 |
| :--- | :--- | :--- |
| **[`using-programmatic-video`](skills/using-programmatic-video/SKILL.md)** | Skill · 总入口与武器库 | 对齐一页纸歌词玩梗分镜表；提供[视听原语手册](skills/using-programmatic-video/references/arsenal.md)与[MV 导演手册](skills/using-programmatic-video/references/mv-craft.md) |
| **[`producing-video`](skills/producing-video/SKILL.md)** | Skill · 制作与出片 | 调用 `slice`/`matte`/`beats`/`sfx` 备料，在 `src/scenes.js` 编排 60fps 镜头并导出母带 |
| **[`reviewing-video`](skills/reviewing-video/SKILL.md)** | Skill · 审片与精修 | 跑 `validate --audit` + `frames` 抽帧拼图，组织定向返修把节奏和笑点拉满 |
| **[`video-reviewer`](agents/video-reviewer.md)** | **Subagent · Review + Taste 毒舌审美官** | 独立只读子代理，双重视角把关：**技术眼**（白边、缺字豆腐块、HUD 裁切、真·人声卡点）+ **审美眼**（反复读动作、反单一平移、反敷衍替身、喜剧密度） |
| **[`session-start.mjs`](hooks/session-start.mjs)** | Hook · 自动引导 | 会话启动时自动挂载入口指引，统一支持 Codex / Claude Code / WorkBuddy 清单 |

---

## 本地 CLI

零外部运行时依赖，只需 **Node.js 20+**、**FFmpeg / ffprobe** 及 **Chrome、Edge 或 Playwright Chromium**。

| 命令 | 常用参数 | 作用 |
| :--- | :--- | :--- |
| `programmatic-video init` | `--out DIR --audio FILE --preset hd\|vertical\|classic` | 初始化 `1280×720@60fps` 可编辑工程（默认零多余文档，按需 `--with-docs`） |
| `programmatic-video beats` | `--input AUDIO --out beats.json` | 提取原曲 BPM、强重拍与人声/能量 `phrases` 分段 |
| `programmatic-video slice` | `--input SHEET --grid 4x2 --names ... --matte --trim` | 一步完成拼图切片 + 边缘泛洪抠图 + 裁边 + 白边残余检测 |
| `programmatic-video matte` | `--dir RAW --out POSES --trim --force` | 批量边缘泛洪抠图去白边，精准保留人物内部白眼珠与高光 |
| `programmatic-video sfx` | `--out assets/sfx` | 程序化一键合成 13 种街机/漫画打击音效 WAV |
| `programmatic-video preview` | `--project DIR` | 60fps 带 Web Audio 原曲+音效看片台（`Space` 播停 / `←→` 逐帧 / `L` 循环 / `S` 变速 / `M` 记反馈） |
| `programmatic-video render` | `--project DIR --master --no-stills` | 零拷贝 RGBA 直推 H.264 + 多轨 SFX 自动混音 + `-12 LUFS` 响度母带 |
| `programmatic-video frames` | `--project DIR --input output/video.mp4` | 导出全片 QA 抽帧拼图，供 Review & Taste 子代理逐帧审片 |
| `programmatic-video validate` | `--project DIR --input output/video.mp4 --audit` | 全帧解码、音画同步校验 + **纯 JS 扫字体缺字豆腐块**与**贴图白边检测** |

---

## 快速开始

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin && npm install --global .
programmatic-video doctor
```

按[安装指南](docs/getting-started.md)加载到 Codex 或 Claude Code，启用 `using-programmatic-video` 即可开拍：

> 给这首歌的 45 秒高潮做一条像素说唱 MV。先提鼓点、对齐一页纸的歌词玩梗分镜表，验完主角造型和 5 秒小样，再派 Review + Taste 子代理审片打磨并导出 60fps 响度母带。

<details>
<summary><b>高清混合渲染原语（`src/drawing.js`）与画幅预设</b></summary>

- **`juice.mjs`**：`shockwaveRing`、`pixelSparkles`、`confettiBurst`、`drawTrailArc`、`speedLines`、`hitStopTime`、`knockbackTransform`、`squashStretch`、`shakeOffset`、`popScale`、`beatPulse`
- **`comic-hud.mjs`**：`createTheme`、`drawSpeechBubble`（支持原位反转文案）、`drawTag`、`drawHpBar`、`drawRhythmMeter`、`drawViewfinder`、悬浮胶囊字幕
- **`staging.mjs` & `animation.mjs`**：`drawCrispSprite`、`drawBackdrop`、`stagePopIn`、`sceneTransition`、`createPoseLibrary`、`cameraAt`
- **画幅预设**：`hd`（`1280×720@60fps`，默认）· `vertical`（`720×1280@60fps`）· `classic`（`320×180@30fps`）

</details>

---

[安装指南](docs/getting-started.md) · [视听武器库](skills/using-programmatic-video/references/arsenal.md) · [MV 导演手册](skills/using-programmatic-video/references/mv-craft.md) · [CLI 约定](skills/using-programmatic-video/references/toolkit.md) · [更新日志](CHANGELOG.md) · [WorkBuddy 说明](docs/workbuddy.md) · [MIT 协议](LICENSE) *（附带字体保留[原有许可证](templates/video/assets/fonts/LICENSE.txt)）*
