---
name: finishing-video
description: 导出最终高清 MP4 成片与字幕、校验编码与音画完整，并按需记录本片可复用的风格经验。
---

# 导出交付与经验沉淀

确认时间轴、画面、字幕与 SFX 音效满意后，直接导出最终成片：

```sh
programmatic-video render --project "<project>" --profile final --no-stills
programmatic-video validate --project "<project>" --input output/video.mp4
```

交付时给用户提供清晰的本地文件路径（`output/video.mp4`、如有字幕则含 `output/captions.srt`），以及简明说明（规格、时长、音轨/SFX 情况、如有待微调项直接指出）。

## 可选：沉淀本片复盘与偏好

当用户希望把本片的制作经验或明确长期习惯写入本地记忆时，保存 `output/qa/review-input.json`（含 `summary`、`deliverables`、`style`、`feedback`、`lessons`、`preferences`）并运行：

```sh
programmatic-video finish --project "<project>" --input "<project>/output/qa/review-input.json"
```

规则保持克制：只记录用户明确确认的长期偏好（`confirmed: true`）；单首歌的色彩、灯光与桥段属于本片案例，不自动写死成后续所有视频的默认约束。细节见 [工具约定](../using-programmatic-video/references/toolkit.md)。
