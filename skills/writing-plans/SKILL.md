---
name: writing-plans
description: 把歌词、配音或创意快速转化为低返工的一页纸分镜梗表与精简资产清单，在批量生图前与用户高效对齐。
---

# 一页纸分镜与资产盘点

在批量生图前用一页纸把最容易返工的创意、景别与资产对齐清楚。创作方法见 [导演手册](../using-programmatic-video/references/mv-craft.md)。

## 1. 先锁定音频与鼓点

```sh
programmatic-video audio --input song.mp3 --start 0 --duration 45 --out clip.wav
programmatic-video init --out "./projects/my-mv" --audio clip.wav   # 自动生成 beats.json；竖屏加 --preset vertical
```

## 2. 对齐一页纸《歌词→视觉构想分镜表》

| 时间 | 歌词/内容 | 视觉构想/隐喻梗 | 景别与透视 | 反应/气泡/HUD/SFX | 本段色彩氛围与复用资产 |
| --- | --- | --- | --- | --- | --- |
| 0:00–0:02 | … | 具象事件或反差笑点 | 半身特写/全景/俯拍/POV | 气泡翻转、状态条、冲击波、音效 | 由当前歌词情绪决定 |

发给用户确认前快速自查三点：
- 相邻镜头是否在景别、透视或构图上有变化？
- 关键情绪句后是否有旁人、对手或环境的可见回应？
- 哪些动作姿态与背景可以跨镜复用？整理出精简的双轨资产清单（半身大表情 + 全身动作 + 多透视背景 + 关键道具）。

对齐后直接进入 [producing-video](../producing-video/SKILL.md)。
