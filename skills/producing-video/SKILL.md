---
name: producing-video
description: 一键切图抠图、提取鼓点与人声分段、调用 60fps 混合渲染原语编排动画、配置多轨 SFX 并在本地看片台迭代直至母带导出。
---

# 制作、迭代与最终导出

完整原语与 CLI 见 [视听武器库](../using-programmatic-video/references/arsenal.md) 与 [工具约定](../using-programmatic-video/references/toolkit.md)。

## 1. 角色神韵优先 + 一键切图抠图

- **先验后铺**：先出 1 张核心角色风格图确认画风、描边与身份辨识度（真人/角色必须神似本人，拒绝动物或符号敷衍替代），确认后再批量补齐其余动作与配角。
- **拼图一步切片 + 抠图 + 去白边 + 裁空白**：画 3×2 或 4×2 姿态拼图后，直接用 `slice` 一次搞定（自动输出每格白边残余检测 `halo_edge_pixels`）：
  ```sh
  programmatic-video slice --input sheets/moves.png --grid 4x2 \
    --names cash,tape,watch,keys,hose,stamp,shovel,shrug \
    --out assets/poses --matte --trim --force
  ```
- **独立单图批量抠图**：
  ```sh
  programmatic-video matte --dir assets/raw --out assets/poses --trim --force
  ```
- **用图集时**：用 `programmatic-video atlas` 校准区域与统一参考高度。需要跨项目资产管理时查 [asset-reuse.md](references/asset-reuse.md)。

## 2. 60fps 混合编排、人声卡点与多轨 SFX

- 运行 `programmatic-video beats --input clip.wav --out assets/audio/beats.json` 获取 `beats`、`strong_beats` 以及 `phrases`（人声/能量乐句起止窗口），字幕和砸拍切镜紧贴实际人声与重拍，避免集体晚 0.25 秒。
- 在 `src/scenes.js` 组合 `src/drawing.js` 原语：`drawBackdrop` / `drawCrispSprite` / `stagePopIn` / `beatPulse` / `hitStopTime` / `shockwaveRing` / `pixelSparkles` / `drawTrailArc` / `knockbackTransform` / `squashStretch` / `speedLines` / `drawSpeechBubble` / `drawTag` / `drawHpBar` / `drawRhythmMeter` / `drawViewfinder`。
- 运行 `programmatic-video sfx --out assets/sfx` 获取基础音效包，写入 `project.json` 的 `sfx` 数组。

## 3. 实时看片、审片打磨与母带交付

- **60fps 带声看片台**：支持点击分镜快跳、`L` 单镜循环、`S` 0.5x/1x 变速、`M` 键一键记时间点反馈：
  ```sh
  programmatic-video preview --project "<project>"
  ```
- **极速小样**：`programmatic-video render --project "<project>" --scene "<id>" --profile draft`
- **正式母带导出（含多轨 SFX 混音 + 广播级 `-12 LUFS` 响度母带）**：
  ```sh
  programmatic-video render --project "<project>" --master --no-stills
  ```
- **导出后立即进入 [reviewing-video](../reviewing-video/SKILL.md)**：跑 `validate --input output/video.mp4 --audit`（含全帧解码、字体缺字豆腐块检查、贴图白边检查）+ `frames --input output/video.mp4` 抽帧，交给 **Review + Taste Critic** 终审过关再交付。
