---
name: using-programmatic-video
description: 面向 AI Coding Agent 的可编辑视听武器库：60fps 高清混合渲染、打击感特效与漫画 HUD 原语、节拍分析、拼图切抠、多轨 SFX 混音、广播级响度母带与毒舌审美审片。
---

# Using Programmatic Video

这是一套可按需组合的视听武器库（3 个精干 Skill + 1 个独立 Review & Taste 审片官 + 零依赖本地 CLI）。根据任务直接切入——改一镜就直接改，做全片就从歌词和音频出发；把全部脑力留给创意、笑点、人物神韵和卡点节奏。

## 创作原则

1. **歌词与内容驱动一切**：色彩、灯光、场景空间、人物神韵与喜剧/情绪尺度全部从当前歌词和曲风推导，通过 `project.theme` 自由设定。参考视频只借节奏与镜头语法，从不锁死风格。
2. **先对齐最易返工的决策**：批量生图前，先用一页纸《歌词→视觉玩梗与景别表》跟用户对齐（改字只需十秒）；先验核心角色造型与 5 秒动态小样，再铺全片。
3. **高清混合渲染 + 因果打击感**：默认 `1280×720@60fps`（竖屏 `--preset vertical` 得 `720×1280@60fps`，复古放大用 `--preset classic`）。像素贴图通过 `drawCrispSprite` 保持锐利，字幕（浮动胶囊）、漫画气泡、HUD、冲击波与粒子在原生高清层绘制。

## 3 个核心 Skill 与审片官

| 模块 | 何时加载 |
| --- | --- |
| **本技能** (`using-programmatic-video`) | 创意方向、一页纸歌词分镜表、查询 [视听武器库](references/arsenal.md) 与 [MV 导演手册](references/mv-craft.md) |
| **[producing-video](../producing-video/SKILL.md)** | 切图抠图（`slice` / `matte`）、鼓点分析（`beats`）、60fps 编排、多轨 SFX、`preview` 与 `render --master` 最终导出 |
| **[reviewing-video](../reviewing-video/SKILL.md)** | 联合 [Review & Taste Critic](../../agents/video-reviewer.md) 做技术零容忍质检 + 网感喜剧品味审判 |

完整 CLI 约定见 [toolkit.md](references/toolkit.md)；未全局安装时运行 `node "<plugin-root>/cli/programmatic-video.mjs"`（插件根目录为本文件上两级）。

```sh
programmatic-video init --out "./projects/my-mv" --audio "/path/song.wav"     # 自动提取 beats.json（含 phrases）
programmatic-video slice --input sheet.png --grid 4x2 --names a,b,... --out assets/poses --matte --trim --force
programmatic-video matte --dir raw/ --out assets/poses/ --trim --force        # 批量泛洪抠图 + 去白边 + 白边质检
programmatic-video sfx --out "./projects/my-mv/assets/sfx"                    # 合成 13 种街机/漫画音效 WAV
programmatic-video preview --project "./projects/my-mv"                       # 60fps 带声看片台（Space/←→/L/S/M）
programmatic-video render --project "./projects/my-mv" --master --no-stills   # 60fps 混音 + 响度母带一次出片
programmatic-video validate --project "./projects/my-mv" --input output/video.mp4 --audit  # 解码 + 缺字豆腐块 + 白边全检
```

历史记忆仅供参考，当前用户要求与本首歌词始终优先。
