# CLI 与工程约定

## 入口与能力范围

批量编辑、全长低成本预演、增量生成、素材打包、镜头/动作API和共享证据的接口见[可复用制作工具](production-tools.md)。它们扩展现有命令，保持每项目一份活动project.json。

Node.js 20+，从源码执行 `npm install --global .` 安装 `programmatic-video`，旧的 `pixel-video` 作为命令别名保留。未全局安装时运行 `node "<plugin-root>/cli/programmatic-video.mjs"`。插件没有运行时 npm 依赖；作品工程安装 Playwright，图像、音频处理和导出使用浏览器及 FFmpeg/ffprobe。

内置运行时是 Canvas：以 `drawScene({ctx,scene,time,local,progress,width,height,assets})` 编排图片、图形、字幕和动画。外部视频混剪、透明视频、自动语音识别/强制对齐、自动循环接缝与任意比例自动重构图未内置。更名不表示这些能力已经实现；有额外需求时先验证宿主工具方案。

## 现有命令

| 命令 | 用途 |
| --- | --- |
| init | 创建独立工程，支持 --audio、--duration、--demo 或 --preset hd\|classic |
| beats | 从音轨提取鼓点重音时间戳与估算 BPM（纯 Node + FFmpeg） |
| matte | 边缘泛洪干净抠图、去白/绿边毛刺并可选 --trim 紧裁（保留内部白眼珠/高光） |
| sfx | 一键合成零依赖街机/喜剧 WAV 音效包（impact/kick/pop/bell/whoosh/shutter/sparkle/riser） |
| context | 读取需求、计划、进度、复盘、素材清单和相关记忆；--summary按需恢复 |
| project | 从项目统一的 project.json 定位时间/场景，查询代码与素材，微调已声明参数；--input 查询导出版本 |
| review | 准备通用与项目专项审片任务，记录单个 reviewer 的结构化结果及复查状态 |
| checkpoint | 保存 --stage 与 --note，重开已完成工程也用此命令 |
| audio | 按 --start、--duration 裁切音频到 --out WAV |
| audio --mode locate / verify | 估计参考片段在音源的位置，或比较编码与参考音轨；默认裁切方式保持兼容 |
| atlas | 分析/打包图集、登记素材；--batch/--resume复用批量准备 |
| assets | 准备图像请求、导入真实原图、显式采用并查询来源；中断锁可用 --recover-lock 恢复 |
| captions | SRT/JSON/LRC 按 --offset、--duration 或 --map 转为字幕 JSON |
| validate | 工程检查；--playback 检查源播放器；--input 检查编码媒体及可选音轨/字幕回归 |
| preview | 源码预览；--input/--compare 呈现编码版本，--write-only 生成离线页面 |
| render | 完整导出、镜头样帧或指定时间范围的动态小样 |
| frames | 按镜头/时刻取帧及分页总览；--map 沿用项目时间，--resume 恢复同一份证据 |
| finish | 保存交付小结、实际风格与明确偏好，最后标记完成 |
| memory / remember | 读取记录，或以 --evidence、--confirmed 更新明确长期偏好 |
| doctor | 检查 Node/FFmpeg/ffprobe，提示浏览器配置 |

```sh
programmatic-video init --out "./projects/我的视频" --title "我的视频" --duration 6
programmatic-video init --out "./projects/音乐短片" --audio "/path/clip.wav"
programmatic-video init --out "./projects/工具样例" --demo
programmatic-video context --project "./projects/我的视频"
programmatic-video checkpoint --project "./projects/我的视频" --stage producing-video --note "分镜已明确，下一步先验证主要动作"
```

init 不覆盖已有目录、不自动安装依赖。无声默认8秒，--duration 可改；已有音频使用其实际时长；--demo 生成8秒合成提示音。三镜样例需要按创作计划改写。在作品目录运行 `npm install`，缺浏览器时 `npx playwright install chromium`，或用 CHROME_PATH 指定系统浏览器。

## 先看动态小样与动作证据

需要 LRC/时间映射、图集校准接入、抽帧恢复或成片回归时，按需读 [可复用媒体工具链](reusable-tools.md)，其中有可直接执行的 CLI 与数据约定。

```sh
programmatic-video render --project "<project>" --scene gate
programmatic-video render --project "<project>" --start 1 --duration 1.5 --out output/previews/action.mp4
programmatic-video frames --project "<project>" --scene gate --samples 8
programmatic-video frames --project "<project>" --times 0.16,0.32,0.50,0.68,0.82
programmatic-video frames --project "<project>" --input output/video.mp4 --times 0.2,1.2,2.2
```

scene 与 start/duration 二选一。小样保持项目的全局时间，角色动作、烧录字幕和音频从同一位置取样；输出从0秒播放，报告同时记录原时间范围与实际帧边界。范围按项目帧网格取帧，不修改 project.json、音轨或字幕时间轴。默认写 output/previews/，不能用局部小样覆盖 output/video.mp4。

范围小样、指定 --out 的自定义输出，以及 --no-stills 导出，由插件内置的 Canvas 采样器运行现有播放器，要求工程暴露 `window.__ready`、`window.__render(time)` 和 `#film` 画布；它们不会执行工程自定义的额外后处理。没有范围、--out 与 --no-stills 参数的完整导出仍委派工程自己的 tools/render.mjs，旧工程不会因插件升级而被覆盖。

frames 默认从每个镜头取3个内部时刻；--samples 为每镜1–32个；--times 为最多256个明确时刻，不能与 scene/samples 混用。没有 --input 时采样源工程；有 --input 时从编码视频取帧，默认按该视频秒数解释。--map 转换时间；--report 同时使用绑定导出版本的场景与时间，两者互斥。

frames 输出原尺寸 PNG、分页 contact-sheet*.png 和逐步保存的 frames.json。默认在 output/qa/ 新建目录；普通 --out 要求为空，--resume 可在源、时间和映射未变时续做。报告区分 Canvas 与编码证据，不自动判断自然动作或用户满意；总览需要项目的 Playwright 和浏览器。

## 通用播放器检查

```sh
programmatic-video validate --project "<project>" --playback
```

静态验证后，使用真实浏览器检查各镜头、字幕内部边界、同一时刻重复渲染、播放/暂停/拖动及正常速度全段播放结束。需要与模板兼容的 __ready、__render、__playback、#film、#play、#scrub 接口，项目安装 Playwright；运行时间包含实际播放时长。无声、无字幕及非像素工程同样支持。

结果写 output/qa/playback.json，运行失败也保存已经检查的范围和错误。它检查源播放器，不是成片；不证明内容契合、自然动作、逐字对齐或用户满意。较长音轨在工程终点停止，等长音轨应自然触发 ended。

## 音频、字幕与输出

```sh
programmatic-video audio --input "/path/song.mp3" --start 99.94 --duration 30.56 --out "/work/clip.wav"
programmatic-video captions --input "/path/song.srt" --offset 99.94 --duration 30.56 --out "/work/captions.json"
programmatic-video render --project "<project>" --stills
programmatic-video render --project "<project>"
```

audio 输出 WAV 和带 time_mapping 的相邻 .source.json；captions 接受 SRT、LRC 或 [{start,end,text}] JSON，按选段或 --map 转换时间，均拒绝覆盖已有文件。把工程配置指向生成文件。CLI 不生成歌词或逐字语音时间戳。

audio:null 表示无声；captions:null，或它指向内容为 [] 的 JSON 文件，表示无字幕。burnCaptions:false 输出干净画面，同时保留独立 SRT。范围小样中的烧录字幕仍按全片时间取用；output/captions.srt 是全片字幕，需要单独小样 SRT 时再用 captions 裁取。

如果已有 frames 证据，不需要导出器额外保存每镜三张 PNG，可用 `render --no-stills`；它不删除旧样帧，报告以 stills_written 记录本次数量。默认行为兼容旧工程；--stills 与 --no-stills 互斥。

H.264/yuv420p MP4 导出检查尺寸、时长、帧数、音轨并完整解码。新渲染器先编码和验证临时文件，再替换输出；报告记录浏览器准备、样帧、绘制与编码、验证耗时。失败保护已存在的视频；多文件发布不是断电级事务。

## 图集与音频复用工具

```sh
programmatic-video atlas --project "<project>" --input assets/generated/poses.png --columns 3 --rows 2 --out output/qa/poses-v1.json
programmatic-video audio --mode locate --input source.m4a --reference reference.mp4 --out alignment.json
programmatic-video audio --mode verify --input output/video.mp4 --reference assets/audio/clip.wav --out output/qa/audio-v1.json
```

atlas 解码首帧 RGBA，报告透明度、区域与候选点；--layout 可提供实际矩形/多边形、命名挂点及统一参考高度。schema_version:1 输出可由新工程公共绘制器直接读取。候选点不是脚/手检测，边界提示与显式坐标均需视觉核对；详见可复用工具链。

audio 默认继续裁切；locate 与 verify 是可选分析模式，需要 Python 3 + NumPy，可通过 PROGRAMMATIC_VIDEO_PYTHON 指定已有解释器。其它 CLI 能力不依赖 Python，不自动安装依赖。locate 在参考片段的多个窗口计算归一化波形相关，默认窗口按实际参考长度选取；可用 --windows 1,8,16 与 --duration 4 显式指定。报告包含各窗口相关度、候选起点与偏移分歧，需结合试听和实际内容选择，不自动采用候选。

verify 比较零偏移下重叠部分的波形，报告相关度、覆盖率、时长差和双方 SHA256；它不搜索偏移，也不把“短片段很像”说成整条音轨通过。两种分析都不是逐字/音素对齐。无变化的信号、无效窗口及已有输出会报错；输出必须为 .json。任意相关度阈值与采样数不代表通用验收标准。

## 可编辑工程

每个项目持续维护一份 project.json，制作、定位和审片共用；[工程描述](project-description.md) 说明 scene.source/assets/params、review.requirements 和对应视频的查询。CLI 自动在导出报告内保留本版描述/指纹，不另维护平行配置。独立审片遵循 [通用加专项检查约定](../../reviewing-video/references/review-contract.md)，保持一个制作 agent 与一个 reviewer。

brief.md 保存意图与确认，plan.md 保存脚本、分镜及验证顺序；progress.md/workflow.json 保存阶段与进度；review.md 保存各版交付与反馈；assets/sources.json 登记来源与采用情况。src/ 是作品代码，tools/ 是随工程复制的工具，output/ 保存成片、小样、字幕和报告。

新工程按用途归档，不为一次尝试复制整份工程：

```text
brief.md / plan.md          意图与内容脚本、分镜
progress.md / review.md     进度与交付复盘
project.json / captions.json / workflow.json
src/                       作品专属编排
assets/                    原素材、采用资产、来源和提示词
tools/                     随工程保留的可独立运行工具
output/video.mp4            成片（字幕如有则 output/captions.srt）
output/previews/            动态小样
output/qa/                 取帧、检查报告、审片笔记和收尾输入
```

目录按实际需要建立。README 若存在只做播放/修改/交付索引，不抄一遍 brief 和 plan。保留原始提示词与实际采用版本；相同内容不另存两个“最终”副本。更改约定不自动迁移已有作品、不删除历史证据。模板工具的副本用于可独立编辑与恢复；用 CLI 能完成的通用操作无需再写本片专用脚本。

project.json 使用片内秒数，主镜头连续覆盖全片。默认工程采用 `1280×720@60fps` 高清混合画布与悬浮胶囊字幕（`captionStyle: "floating"`），像素贴图通过 `drawCrispSprite` 保持锐利，气泡/HUD/特效与字幕享受原生高清渲染；需要 `320×180@30fps` 复古整屏放大时可用 `init --preset classic` 或设 `pixelArt:true`。支持可选 `beats`（鼓点 JSON 路径）与 `sfx`（多轨音效事件数组，导出时 FFmpeg 自动混音并限幅）。切换比例仍需重新构图，不能靠拉伸。

视听武器库（`tools/juice.mjs`、`tools/comic-hud.mjs`、`tools/staging.mjs`）随 `init` 复制进项目并由 `src/drawing.js` 导出，详见 [视听武器库](arsenal.md)。语义、色彩灯光、动作设计与审美判断由 agent 按当前歌词与内容自由决定。

## 收尾与记忆兼容

finish 输入 summary、deliverables、style、feedback、lessons、preferences，详见 [finishing-video](../../finishing-video/SKILL.md)。它检查文件与记录，不代替渲染或看片。相同结果可重试；个人记忆保存失败不标记完成。本次临时反馈和实际风格不自动成为永久偏好。

新版本兼容旧的 pixel-video 命令、PIXEL_VIDEO_MEMORY_DIR、默认 ~/.pixel-video/memory/preferences.json 和既有复盘标记，不搬动私人数据。新环境变量为 PROGRAMMATIC_VIDEO_MEMORY_DIR。

项目命令读取/更新记忆的位置优先级：显式 --memory-dir > 新环境变量 > 旧环境变量 > 工程上次 finish 的 memory.file 所在目录 > 旧默认目录。独立 memory 与 SessionStart 没有当前工程，使用显式目录/环境变量/默认位置。context 和只读 memory 不创建目录。

同一项目再次交付更新该工程的风格案例，长期偏好变更保留 history。记忆当前适合单写入者，多进程同时更新共享文件仍可能丢更新；独立审片角色不写共享记忆。

## 调用与脚本规范

对外使用 `programmatic-video <command>`，选项使用小写与连字符；内部脚本由 CLI 调用，skill 不要求用户记住 Node/Python 文件路径。模板保留随作品独立运行的工具入口，用于离线修改和恢复。

工程命令用 --project；工程内输入/输出使用相对该目录的路径。独立 audio/captions 的 --input、--reference、--out 则相对当前工作目录或使用绝对路径。--out 指定产物，不用于改变源素材。检查命令输出 JSON 摘要或报告路径，失败以非零退出码及 stderr 返回；渲染可另输出进度。报告为 UTF-8 JSON，并保留来源、检查范围和解释限制。

裁切、字幕转换、图集与音频审计拒绝覆盖已有输出；frames 要求空目录；validate 更新当前检查报告，失败也记录本次结果；render 先验证临时编码再更新目标视频。遵守各命令明确的覆盖约定，不用清空工程来重跑。

## 代码模块

bin/ 提供命令启动文件，cli/programmatic-video.mjs 负责参数、路由和调用；cli/lib/ 按媒体、图集、取帧、播放检查、工程与状态分工，hooks 也复用其中的状态模块。cli/runtime/ 保存独立项目所需的校验、浏览器、预览服务、采样和渲染工具；init 将它们复制到新作品 tools/。templates/video/ 保存播放器、场景样例、配置与许可字体。skills/ 保存工作流指导，专属辅助脚本只在确有需要时留在对应 skill 中。
