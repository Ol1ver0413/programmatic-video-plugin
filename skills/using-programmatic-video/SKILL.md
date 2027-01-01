---
name: using-programmatic-video
description: 面向 AI Coding Agent 的可编辑视听武器库：60fps 高清混合渲染、打击感特效与漫画 HUD 原语、节拍分析、干净抠图、多轨 SFX 混音与实时看片台。
---

# Using Programmatic Video

这是一套可按需组合的视听制作工具与视觉原语库。根据任务直接切入——改一镜就直接改，做全片就从歌词和音频出发；把精力集中在创意、节奏、视觉冲击力和代码质量上。

## 创作原则

1. **歌词与内容驱动一切**：色彩、灯光、场景空间与喜剧/情绪尺度全部从当前歌词和曲风推导，通过 `project.theme` 或参数自由设定。参考视频仅用于借鉴节奏与镜头语法，参考程度始终服从当前歌词。
2. **先对齐最易返工的决策**：批量生图前，先用一页纸《歌词→视觉构想与景别表》跟用户对齐（改字只需十秒）；先验核心角色风格图与 1～2 镜动态小样，再铺全片。
3. **高清混合渲染 + 因果打击感**：默认 `1280×720@60fps`（竖屏用 `--preset vertical` 得 `720×1280@60fps`，复古放大用 `--preset classic`）。像素贴图通过 `drawCrispSprite` 保持锐利，字幕（浮动胶囊）、漫画气泡、HUD、冲击波与粒子在原生高清层绘制；配合景别跳切、反应镜头、因果特效与多轨 SFX，让精简素材也具备 60fps 精良观感。

## 核心文档与命令

- **[视听武器库速查](references/arsenal.md)**：`juice`、`comic-hud`、`staging`、`beats`、`matte`、`sfx` 与 `project.theme`。
- **[音乐与像素 MV 导演手册](references/mv-craft.md)**：双轨精简资产策略、跨题材视觉隐喻、景别反差与高效低返工节奏。
- **[CLI 与工程约定](references/toolkit.md)**：完整 CLI 参数与独立工程规范；未全局安装时运行 `node "<plugin-root>/cli/programmatic-video.mjs"`（插件根目录为本文件上两级）。

| 任务 | 按需查阅 |
| --- | --- |
| 对齐歌词情绪、氛围与画幅 | [brainstorming](../brainstorming/SKILL.md) |
| 写一页纸分镜梗表与资产清单 | [writing-plans](../writing-plans/SKILL.md) |
| 出图抠图、60fps 编排、SFX 与实时看片 | [producing-video](../producing-video/SKILL.md) |
| 观感自检、抽帧定位与规格校验 | [reviewing-video](../reviewing-video/SKILL.md) |
| 最终导出 MP4 与按需保存经验 | [finishing-video](../finishing-video/SKILL.md) |

```sh
programmatic-video init --out "./projects/my-mv" --audio "/path/song.wav"    # 自动提取 beats.json；竖屏加 --preset vertical
programmatic-video matte --dir raw/ --out assets/poses/ --trim --force       # 批量边缘泛洪抠图 + 去白边 + 保留内部高光
programmatic-video sfx --out "./projects/my-mv/assets/sfx"                   # 合成粗剪/街机占位 WAV 音效包（可替换为真实 Foley）
programmatic-video preview --project "./projects/my-mv"                      # 60fps 带原曲+SFX 看片台（Space/←→/L循环/S变速/M记反馈）
programmatic-video render --project "./projects/my-mv" --scene intro --profile draft
programmatic-video render --project "./projects/my-mv" --no-stills
```

历史记忆仅供参考，当前用户要求与本首歌词始终优先。
