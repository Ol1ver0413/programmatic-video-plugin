---
name: producing-video
description: 准备干净透明素材、调用 60fps 混合渲染与视听原语库编排动画、配置多轨 SFX 混音并在本地看片台实时迭代。
---

# 制作与快速迭代

完整原语与 CLI 见 [视听武器库](../using-programmatic-video/references/arsenal.md) 与 [工具约定](../using-programmatic-video/references/toolkit.md)。

## 1. 精简出图与一键干净抠图

- **先验后铺**：先出 1 张核心角色风格图确认画风、描边与身份辨识度，再批量补齐其余资产。需要批量图集策略时按需查 [素材复用参考](references/asset-reuse.md)。
- **优先独立高清 PNG + 批量抠图**：半身大表情、关键道具与专属构图直接生单图，用 `matte` 批量边缘泛洪去底并保留内部高光/白眼珠：
  ```sh
  programmatic-video matte --dir assets/raw --out assets/poses --trim --force
  ```
- **用图集时**：用 `programmatic-video atlas` 校准区域与统一参考高度，避免姿态切换时人物忽大忽小。
- **跨视频资产复用**：通用背景、常驻配角表情与音效包可跨作品复用，只新画本歌专属主角与新道具。

## 2. 60fps 混合编排与多轨 SFX

- 新工程默认 `1280×720@60fps`（竖屏 `--preset vertical` 为 `720×1280@60fps`），通过 `project.theme` 设定当前歌曲的色板与字幕风格。
- 在 `src/scenes.js` 中直接组合 `src/drawing.js` 导出的原语：`drawBackdrop` / `drawCrispSprite` / `stagePopIn` / `beatScale` / `hitStopTime` / `shockwaveRing` / `pixelSparkles` / `drawTrailArc` / `knockbackTransform` / `speedLines` / `drawSpeechBubble` / `drawTag` / `drawHpBar` / `drawRhythmMeter` / `drawViewfinder`。
- 运行 `programmatic-video sfx --out assets/sfx` 获取基础占位音效（或放真实 Foley WAV），写入 `project.json` 的 `sfx` 数组。

## 3. 实时看片与极速小样

- 启动 60fps 带原曲+SFX 的本地看片台，支持点击场景跳转、`L` 键单镜循环、`S` 键 0.5x 慢放、`M` 键暂停记时间点并一键复制反馈：
  ```sh
  programmatic-video preview --project "<project>"
  ```
- 需要发给外部看局部 MP4 时，用 `draft` 极速导出（自动降分辨率提速）：
  ```sh
  programmatic-video render --project "<project>" --scene "<id>" --profile draft
  ```
- 迭代满意后进入 [finishing-video](../finishing-video/SKILL.md) 导出最终成片。
