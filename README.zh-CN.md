<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.zh-CN.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/hero-light.zh-CN.svg">
  <img alt="programmatic-video — 面向 AI Coding Agent 的可编辑视听武器库" src="docs/images/hero-light.zh-CN.svg" width="760">
</picture>

<br/>

[![v0.2.0 武器库](https://img.shields.io/badge/v0.2.0-%E6%AD%A6%E5%99%A8%E5%BA%93%20V2-B45309?style=flat-square&labelColor=27272A)](CHANGELOG.md)
[![1280x720 60fps](https://img.shields.io/badge/Canvas-1280×720%20@%2060fps-047857?style=flat-square&labelColor=27272A)](#武器库)
[![Node 20+](https://img.shields.io/badge/Node-%3E%3D20-6D28D9?style=flat-square&labelColor=27272A)](package.json)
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

**做武器库，不做流程牢笼。** 色彩、光影、人物神韵和笑点完全跟歌词与内容走；抠图、提鼓点、打击特效、60fps 看片台和 FFmpeg 混音导出由零依赖工具一键搞定。

---

## 武器库

| 层次 | 模块 / 命令 | 解决什么问题 |
| :--- | :--- | :--- |
| **本地媒体 CLI** | `beats` · `matte` · `sfx` · `frames` | 提取 BPM/重拍、边缘泛洪抠图（保留白眼珠）、合成 13 种街机音效、QA 抽帧拼图 |
| **高清混合运行时** | `juice.mjs` · `comic-hud.mjs` · `staging.mjs` | 锐利像素立绘（`drawCrispSprite`）+ 高清冲击波、顿帧、反转气泡、血条/连击 HUD |
| **看片台与导出** | `preview` · `render` · `audio-mix` · `validate` | 60fps 带声预览 + `M` 键标点、RGBA 直推 H.264、多轨 SFX 自动混音、全帧校验 |

![Programmatic Video 视听武器库 v2 架构图](docs/images/arsenal-architecture.zh-CN.svg)

---

## 快速开始

准备 **Node.js 20+**、**FFmpeg / ffprobe**，以及 **Chrome、Edge 或 Playwright Chromium**。

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin && npm install --global .
programmatic-video doctor
```

按[安装指南](docs/getting-started.md)加载到 Codex 或 Claude Code，启用 `using-programmatic-video` 即可开拍：

> 给这首歌的 45 秒高潮做一条像素说唱 MV。先提鼓点、对齐一页纸的歌词玩梗分镜表，验完主角造型和 5 秒小样，再铺全片 60fps 导出。

<details>
<summary><b>预设参数与工程目录</b></summary>

- **画幅预设（`init --preset`）**：`hd`（`1280×720@60fps`，默认）· `vertical`（`720×1280@60fps`）· `classic`（`320×180@30fps`）· 需要流程文档再加 `--with-docs`。
- **看片台快捷键（`preview`）**：`Space` 播停 · `←/→` 逐帧 · `L` 循环 · `S` 0.5×/1× · `M` 记时间点反馈。
- **工程结构**：`project.json`（分镜/音效/主题）· `captions.json` · `src/{scenes,drawing,player}.js` · `assets/` · `tools/` · `output/video.mp4`。

</details>

---

[安装指南](docs/getting-started.md) · [视听武器库](skills/using-programmatic-video/references/arsenal.md) · [MV 导演手册](skills/using-programmatic-video/references/mv-craft.md) · [CLI 约定](skills/using-programmatic-video/references/toolkit.md) · [更新日志](CHANGELOG.md) · [WorkBuddy 说明](docs/workbuddy.md) · [MIT 协议](LICENSE) *（附带字体保留[原有许可证](templates/video/assets/fonts/LICENSE.txt)）*
