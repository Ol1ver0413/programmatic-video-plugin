---
name: reviewing-video
description: 快速检查动态小样或成片的节奏新鲜度、表情与字幕可读性、打击感因果、抠图干净度与音画编码规格。
---

# 看片自检与复查

围绕观众真实观感快速定位问题，优先用 60fps 带声看片台（`preview`）和定向关键帧抽样（`frames --times`）。

## 核心检查 4 项

1. **节奏与视觉变化**：有无长时间停留在同一构图、缺少表情变化或特效/气泡反馈的干晾段落？
2. **因果与可读性**：大特写表情、漫画气泡、HUD 与浮动字幕是否清晰不遮脸？接触、抛飞或反转瞬间是否同步触发了视觉反馈与 SFX？
3. **素材干净度**：贴图边缘有无白边毛刺、残余背景、裁切穿帮或比例跳变？有毛刺直接用 `programmatic-video matte --tolerance ... --force` 重抠。
4. **编码与音画规格**：交付前运行 `programmatic-video validate --project "<project>" --input output/video.mp4` 校验分辨率、帧率、音轨（含 SFX）与完整解码。

需要保存正式结构化审片记录时，可按需调用 `programmatic-video review` 与 [video-reviewer](../../agents/video-reviewer.md)。
