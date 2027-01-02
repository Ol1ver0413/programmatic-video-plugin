# 视听武器库速查（Arsenal）

零外部依赖的纯 ES 模块，随 `init` 复制到项目 `tools/` 并由 `src/drawing.js` 导出。所有默认值均为中性高对比；建议按当前歌词情绪配置 `project.theme`（`bg`、`surface`、`ink`、`accent`、`danger`、`captionBg`、`captionText`），由 `player.js` 自动注入 `drawScene({ ..., theme, beats })`。

## 1. 打击感与微动原语（`tools/juice.mjs`）

| 函数 | 用途 | 典型场景 |
| --- | --- | --- |
| `shockwaveRing(ctx, x, y, age, opts)` | 扩散冲击波环（支持 `aspectY` 透视椭圆） | 落地气浪、碰撞冲击、情绪反转高光 |
| `pixelSparkles(ctx, x, y, age, opts)` | 整数像素对齐的十字星光与方块粒子爆发 | 亮梗、切换状态、魔幻/庆典点缀 |
| `drawTrailArc(ctx, x, y, r, progress, opts)` | 发光弧线轨迹，返回笔尖坐标 `{x, y, angle}` | 手绘轨迹、光环展开、能量蓄力 |
| `knockbackTransform(age, opts)` | 抛物线击飞 + 旋转 + 缩放变换 | 喜剧夸张受击、道具抛飞 |
| `confettiBurst(ctx, x, y, age, opts)` | 带重力翻滚的彩带粒子雨 | 副歌爆发、欢呼收尾 |
| `speedLines(ctx, w, h, time, opts)` | 外宽内尖的漫画锥形放射速度线 | 狠词特写、冲刺或反转定格 |
| `hitStopTime(local, impactAt, freeze)` | 打击顿帧（默认冻结 60ms） | 给接触瞬间赋予重量感 |
| `shakeOffset(age, opts)` | 确定性衰减屏幕震动 `{x, y}` | 配合重音、落地或爆点叠加相机偏移 |
| `popScale` / `squashStretch` / `springValue` | 弹性弹出、挤压拉伸、欠/过阻尼弹簧 | 替代生硬线性插值 |
| `beatPulse(time, beats, opts)` | 按 `beats.json` 返回 `0..1` 鼓点脉冲 | 驱动灯光脉动、音箱震动、角色律动 |
| `beatBounce(time, beats, opts)` | 消费 `kicks`/`snares` 返回 `{zoom, kick, snare, tilt, bounce}` | 1 行代码实现 60fps Kick 推拉 + Snare 交替摇头律动 |
| `drawEyeGlow(ctx, x, y, opts)` | 漫感发光眼芒 + 拖尾光刃 | 狠词入场、主角开挂、喜剧反转眼神杀 |
| `drawSplitPanels(ctx, w, h, panels, opts)` | 2/3 格斜切漫画分屏（含黑墨+亮色边框） | 左右对比反差、副歌结尾全明星名场面大合集 |
| `flashOverlay(ctx, w, h, age, opts)` | 切镜或打击瞬间轻闪叠层（建议 `maxAlpha <= 0.22`） | 强化鼓点硬切冲击，避免全屏 `difference` 刺眼卡顿 |

## 2. 漫画气泡、游戏 HUD 与悬浮字幕（`tools/comic-hud.mjs`）

- `createTheme(overrides)`：构建项目配色令牌，避免每个镜头重复硬编码颜色。
- `drawSpeechBubble(ctx, text, opts)`：带漫画硬投影与无缝尾巴（`bottom-left`/`bottom-right`/`bottom`/`left`/`right`/`none`）的吐槽气泡；支持 `phases: [{ at, text, fill }]` 单镜原位反转文案。
- `drawTag(ctx, text, opts)`：大字印章、名牌、徽章或带穿孔（`hole: true`）吊牌，自带弹性入场。
- `drawHpBar(ctx, opts)`：带扣血残影（`trail`）、低血变色与描边标签的 RPG/竞技状态条。
- `drawRhythmMeter(ctx, opts)`：分段连击条 + 弹跳倍击计数（自适应多位数宽度）。
- `drawViewfinder(ctx, w, h, opts)`：带暗边防隐身、闪烁 `REC`、机位标与实时时间码的 POV 取景框。
- `drawFloatingCaption(ctx, text, w, h, opts)`：半透明圆角胶囊悬浮字幕（`1280×720` 与 `720×1280` 默认启用；使用无衬线粗体避免 12px 像素字伪粗体发糊）。

## 3. 混合高清景别与转场（`tools/staging.mjs`）

- `drawBackdrop(ctx, img, w, h, { zoom, offsetX, offsetY, pixelArt, tint, vignette })`：等比铺满背景，支持轻推镜、氛围叠色与暗角。
- `drawCrispSprite(ctx, img, { x, y, height, anchor, flip, rotation, scaleX, scaleY, alpha, pixelArt, shadow })`：直接绘制独立 PNG 贴图（像素图保持锐利，脚底阴影自动随 `anchor` 与 `alpha` 联动）。
- `stagePopIn(age, { from, distance, duration })`：从底边/顶边/左右弹性滑入前景（支持全部四个方向）。
- `beatScale(time, beats, { amount, bobY, fallbackBpm })`：让单张半身静态图随鼓点自然律动。
- `sceneTransition(ctx, w, h, progress, type)`：`wipe-left` / `wipe-right` / `flash` / `blinds` / `iris`。

## 4. 高效零依赖 CLI 工具

```sh
# 1. 自动提取鼓点、分频 Kick/Snare（<=130 Hz / 1.5–6 kHz）、估算 BPM 与人声乐句
programmatic-video beats --input song.wav --out assets/audio/beats.json --force

# 2. 单张或批量边缘泛洪抠图 + 前沿去白边 + 自动紧裁（保留人物内部白眼珠/高光）
programmatic-video matte --input raw.png --out assets/poses/action.png --trim --force
programmatic-video matte --dir assets/raw/ --out assets/poses/ --trim --force

# 3. 合成 13 种街机/喜剧 WAV 音效包（impact/kick/pop/bell/whoosh/shutter/sparkle/riser/tear/thump/spring/clang/coin）
programmatic-video sfx --out assets/sfx --force

# 4. 成片综合体检（字体缺字豆腐块 + 贴图白边 + 画面亮度/黑帧/卡顿帧/刺眼反色闪屏审计）
programmatic-video validate --project . --input output/video.mp4 --audit
```

## 5. 多轨 SFX 实时预览与自动混音

在 `project.json` 声明 `beats`、`theme` 与 `sfx`：`preview` 通过 Web Audio API 实时播多轨 SFX，`render` 通过 FFmpeg 自动去重混音并无增益限幅：

```json
{
  "beats": "assets/audio/beats.json",
  "theme": { "bg": "#1a1816", "accent": "#ff7a45", "captionText": "#fff7e8" },
  "sfx": [
    { "time": 2.45, "file": "assets/sfx/pop.wav", "volume": 0.85 },
    { "time": 5.10, "file": "assets/sfx/kick.wav", "volume": 1.0 }
  ]
}
```
