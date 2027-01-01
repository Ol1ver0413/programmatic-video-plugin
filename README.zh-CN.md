# Programmatic Video

[![版本](https://img.shields.io/badge/version-0.2.0-ffdf48?style=flat&labelColor=131826)](CHANGELOG.md)
[![协议: MIT](https://img.shields.io/badge/license-MIT-5aeeff?style=flat&labelColor=131826)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-87fc59?style=flat&labelColor=131826)](package.json)
[![抖音号：47421190572](https://img.shields.io/badge/%E6%8A%96%E9%9F%B3-47421190572-FE2C55?style=flat&logo=tiktok&logoColor=white)](https://www.douyin.com/search/47421190572?type=user)

[English](README.md) | **简体中文**

**面向 AI Coding Agent 的可编辑视听武器库 —— 高创意自由度、60fps 高清混合渲染、零流程枷锁。**

![使用 Programmatic Video 视听武器库 v2 实拍导出的 60fps 高清成片抽帧](docs/images/showcase.jpg)

> 以上均为本插件实际驱动生成的 **1280×720 @ 60fps** 实拍成片抽帧：像素立绘边缘锐利，漫画气泡、RPG 血条、音游连击、五星通缉 HUD、多轨打击音效与悬浮字幕全由代码精确卡点驱动，任意单镜随时可热改。

---

## 设计哲学：做武器库（Arsenal），不做流程牢笼

很多早期视频 Agent 插件之所以越用越僵硬（单一背景 + 贴图左右平移），不是模型不够强，而是把强模型锁死在了冗长的文档审批流和固定模板里。

**Programmatic Video v2 彻底反转了这套设计：**

- **创意自由 100% 归导演。** 色彩搭配、光影氛围、人物神韵、视觉包袱与镜头调度完全由当前歌词和内容决定，绝不写死统一色板或模板。
- **工程脏活 100% 归武器库。** 音频鼓点提取、保留白眼珠的边缘泛洪抠图、街机音效合成、打击感特效原语、带声 60fps 导演看片台、多轨 FFmpeg 自动混音与全链路导出校验，全部做到零外部依赖、开箱即用。
- **低返工快节奏闭环。** 先用一页纸对齐歌词与笑点分镜，早验主角造型和 5 秒动态小样，确认节奏与质感后再铺全片——修改任意一拍无需重做已通过的素材。

![Programmatic Video 视听武器库 v2 架构图](docs/images/arsenal-architecture.zh-CN.svg)

---

## 武器库里有什么

### 1. 高清混合 Canvas 运行时（默认 `1280×720 @ 60fps`）

通过 `drawCrispSprite`（`imageSmoothingEnabled = false`）让像素角色保持复古锐利边缘，同时让浮动胶囊字幕、漫画对话框、血条、连击节奏条、冲击波和粒子特效享受原生高清平滑渲染。

| 模块 | 核心原语与能力 |
|---|---|
| **`juice.mjs`** | `shockwaveRing`（冲击波环）、`pixelSparkles`（十字星光）、`confettiBurst`（彩带爆发）、`drawTrailArc`（发光轨迹）、`speedLines`（速度线）、`hitStopTime`（顿帧）、`knockbackTransform`（受击抛飞）、`squashStretch`（挤压拉伸）、`shakeOffset`（震屏）、`popScale`、`beatPulse` |
| **`comic-hud.mjs`** | `createTheme`（按歌词自定义主题）、`drawSpeechBubble`（支持原位反转文案的漫画气泡）、`drawTag`、`drawHpBar`（Boss/对战血条）、`drawRhythmMeter`（音游连击进度条）、`drawViewfinder`（REC 取景框）、悬浮胶囊字幕 |
| **`staging.mjs`** | 前景探头景别、切镜转场与动态构图 |
| **`animation.mjs`** | `drawBackdrop`、`drawCrispSprite`、`cameraAt`、`createPoseLibrary`、`drawPose`、`stateAt`、`captionRowsAt`、确定性随机 `seeded` |

通过 `init --preset` 内置 3 套画幅预设：
- **`hd`**（默认）：`1280×720 @ 60fps` 横屏 MV / 番剧感成片
- **`vertical`**：`720×1280 @ 60fps` 抖音 / 视频号 / Shorts 竖屏
- **`classic`**：`320×180 @ 30fps` 复古整倍像素放大模式

### 2. 零依赖本地媒体 CLI

| 命令 | 作用 |
|---|---|
| `programmatic-video init` | 一键初始化独立可编辑视频工程（支持 `--preset hd\|vertical\|classic`，默认零多余文档，按需 `--with-docs`） |
| `programmatic-video beats` | 从原曲直接提取 BPM、节拍网格与强瞬态重拍（生成 `beats.json`） |
| `programmatic-video matte` | 边缘泛洪抠图 + 去白边溢色（支持 `--dir`、`--trim`、`--force`），精准保留角色内部白眼珠与高光 |
| `programmatic-video sfx` | 程序化一键合成 13 种街机/漫画打击音效 WAV（`impact`、`kick`、`pop`、`whoosh`、`sparkle`、`bell`、`spring`、`shutter`、`clang`、`tear`、`riser`、`thump`、`scan`） |
| `programmatic-video preview` | 启动 **导演看片台**：60fps 实时画面 + Web Audio 原曲/音效同步播放，支持鼓点刻度、分镜快跳、`Space` 播停、`←/→` 逐帧、`L` 区间循环、`S` 0.5×/1× 变速、`M` 键一键记时间点反馈 |
| `programmatic-video render` | 零拷贝 RGBA 帧直推 FFmpeg H.264 编码 + 自动多轨 BGM/SFX 混音 + 增量分镜缓存 |
| `programmatic-video frames` | 从源工程或已编码 MP4 导出 QA 抽帧拼图，方便逐帧检查白边、字幕与遮挡 |
| `programmatic-video validate` | 全帧 H.264 解码、音画同步相关度、字幕安全区与工程快照指纹校验 |
| `programmatic-video doctor` | 一键检查 Node.js、FFmpeg/ffprobe 与 Chrome/Edge/Playwright 环境 |

---

## 快速开始

### 环境依赖
- **Node.js 20+**
- **FFmpeg**（含 `ffprobe`）
- **Chrome、Microsoft Edge 或 Playwright Chromium**

### 安装 CLI

```sh
git clone https://github.com/Ol1ver0413/programmatic-video-plugin.git
cd programmatic-video-plugin
npm install --global .
programmatic-video doctor
```

然后按[安装指南](docs/getting-started.md)**将插件加载到 Codex 或 Claude Code**。*（CLI 安装与宿主插件加载为两步；本项目目前不向 npm 发布包。）*

### 一句话开拍

在 Agent 中启用 `using-programmatic-video`，直接把需求和音频丢给它：

> 给这首歌的 45 秒高潮片段做一条像素说唱 MV。先提鼓点、跟我对齐一页纸的歌词玩梗与景别分镜表，验完主角形象和 5 秒动态小样，再铺全片 60fps 混音导出并逐帧抽查。

### 独立工程目录结构

```text
my-video/
├── project.json          # 时间轴、分镜参数、素材注册、主题配色、多轨 SFX 与字幕配置
├── captions.json         # 精确到瞬态的歌词/台词时间轴
├── index.html            # 导演看片台（60fps 实时预览 + 鼓点刻度 + M 键标点）
├── src/
│   ├── scenes.js         # 分镜演出与视觉玩梗逻辑
│   ├── drawing.js        # 导出 juice / comic-hud / staging / animation 原语
│   └── player.js         # 确定性时间驱动 Canvas + Web Audio 播放器
├── assets/               # 背景、抠好透明立绘、音频、beats.json、SFX 音效、字体
├── tools/                # 拷贝内置的独立运行时（工程脱离插件也可单独运行）
└── output/               # 60fps 成品 MP4、render-report.json、QA 抽帧拼图
```

---

## 文档索引

- [安装与迁移指南](docs/getting-started.md)
- [视听武器库原语手册](skills/using-programmatic-video/references/arsenal.md)
- [像素 MV 导演与喜剧节奏指南](skills/using-programmatic-video/references/mv-craft.md)
- [CLI 与工程结构约定](skills/using-programmatic-video/references/toolkit.md)
- [实战制作复盘](docs/production-lessons.md)
- [更新日志](CHANGELOG.md) · [贡献与发布规范](docs/releasing.md)

WorkBuddy / CodeBuddy 已包含分发元数据，桌面兼容性与官方收录尚未验证，见[分发说明](docs/workbuddy.md)。

## 开源协议

[MIT](LICENSE)。附带像素字体保留各自的[原有许可证](templates/video/assets/fonts/LICENSE.txt)。
