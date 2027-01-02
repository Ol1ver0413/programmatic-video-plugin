# Changelog

## [0.2.2] - 2027-01-02

Recursive Self-Improvement (RSI) release distilling real-world MV production fixes, groove physics, and automated motion/luma QA back into the core arsenal.

- **Fixed FFmpeg `aevalsrc` Comma-Escaping & Expanded SFX Pack to 13 Sounds (`cli/lib/sfx.mjs`)**: Added `escapeLavfiExpr` so `between(t,a,b)` recipes (`shutter`, `sparkle`, `coin`) never break under FFmpeg lavfi parsing, and promoted 5 battle-tested comedy/rap Foley presets (`tear`, `thump`, `spring`, `clang`, `coin`) into the built-in pack.
- **Band-Split Kick & Snare Transient Extraction (`cli/lib/beats.mjs`, `schema_version: 2`)**: Upgraded `beats` with zero-dep FFmpeg band-split detection (`kicks` at `<=130 Hz`, `snares` at `1.5–6 kHz`) alongside `beats`, `strong_beats`, and `phrases` to lock 60fps cuts onto true Trap/rap drum grooves without BPM drift.
- **Zero-Dep Video Motion & Luma Audit (`cli/lib/video-audit.mjs`, `validate --audit`)**: Automatically scans rendered MP4s at `160×90` greyscale in pure Node.js + FFmpeg to flag near-black frames, unintended stalled/frozen runs (`>= 0.4s`), harsh full-screen invert/strobe spikes, and overly dark average luminance (`mean_luma`).
- **New Groove & Comic Canvas Primitives (`cli/runtime/juice.mjs`, `src/drawing.js`)**: Added `beatBounce` (1-line Kick zoom + alternating Snare head-nod physics), `drawEyeGlow` (anime eye flare + sweeping light trail), and `drawSplitPanels` (slanted 2/3-panel comic split-screen with ink + accent borders).
- **Codified 4 Battle-Proven Taste Rules (`agents/video-reviewer.md`, `mv-craft.md`, `arsenal.md`)**: Banned harsh full-screen `difference` freeze strobes, required escalating comedy worlds + all-star callbacks across repeated choruses, enforced bright high-saturation comedy luminance discipline, and mandated frame-1 reference-photo identity checks (hair highlights, jersey markings, shoes).

## [0.2.1] - 2027-01-01

Leaner plugin architecture (3 focused skills + Review & Taste Critic) and battle-tested CLI tools distilled from real MV production.

- **Slimmed 6 Skills → 3 Core Skills**: Removed `brainstorming`, `writing-plans`, and `finishing-video` bureaucracy; kept `using-programmatic-video`, `producing-video`, and `reviewing-video` aligned with the Arsenal philosophy.
- **Independent Review & Taste Critic (`agents/video-reviewer.md`)**: Upgraded the reviewer from a compliance-only checker into a dual-lens critic auditing both zero-tolerance technical QA (white halos, tofu font glyphs, HUD clipping, true vocal-beat sync) and creative taste (anti-slop, pose fatigue, character likeness, comedy density).
- **One-Shot Sprite Sheet Slicer (`programmatic-video slice`)**: Slices `COLSxROWS` sprite sheets (`--grid 4x2 --names ...`), optionally running edge-flood `--matte`, `--trim`, and halo edge auditing in a single command.
- **Zero-Dep Font Glyph & Sprite Halo Audit (`validate --audit`)**: Pure-JS TTF/OTF/WOFF1/WOFF2 `cmap` parser catches missing characters (tofu boxes) across `captions.json` and `src/scenes.js`, alongside transparent sprite white-halo detection.
- **Built-in Broadcast Loudness Mastering (`render --master`) & Phrase Segmentation (`beats`)**: Added `-12 LUFS / -2.0 dBTP` FFmpeg mastering directly to `audio-mix.mjs` and vocal/energy phrase windows (`phrases`) to `beats.json`.
- **Streamlined Centered READMEs & Dark-Arcade Visuals**: Centered dark/light hero wordmarks, compact scannable tables, real 60fps showcase frames, and updated dark-arcade architecture diagrams.

## [0.2.0] - 2027-01-01

Arsenal v2 overhaul: transform Programmatic Video from a rigid workflow template into an empowering, zero-dependency audiovisual arsenal for AI coding agents.

- **Hybrid HD Canvas Runtime (`1280×720@60fps` default)**: Keep pixel sprites crisp via `drawCrispSprite` while rendering floating pill captions, comic speech bubbles, HUD bars, shockwaves, and particles at native HD resolution. Added `--preset hd|vertical|classic` to `init` and made planning docs opt-in via `--with-docs`.
- **Composable Visual Primitives (`cli/runtime/`)**: Added `juice.mjs` (shockwaves, pixel sparkles, confetti, glowing trails, speed lines, hit-stop, knockback arcs, squash-and-stretch, shake, beat pulse), `comic-hud.mjs` (customizable `createTheme`, flipping speech bubbles, tags, HP bars, rhythm combo meters, viewfinders), `staging.mjs` (pop-ins and transitions), and `audio-mix.mjs` (multi-track FFmpeg BGM + SFX mixing).
- **Zero-Dependency Media CLI (`cli/lib/`)**: Added `beats` (onset/BPM extraction), `matte` (edge-flood background removal & defringe preserving interior white eyes/highlights, with `--dir`, `--trim`, `--force`), `sfx` (13 procedural arcade WAV generators), and `png.mjs` pure-JS PNG encoder/decoder.
- **Zero-Copy Streaming Render & Director Studio**: Upgraded `render-core.mjs`, `server.mjs`, and `templates/video/` with direct raw RGBA frame piping (`POST /__frame`), Web Audio API live SFX playback in `preview`, scene chips, beat ticks, `L` loop, `S` speed toggle, and `M` timestamp feedback markers.
- **Arsenal Philosophy Across All Skills & Docs**: Rewrote all six skills, hooks, `arsenal.md`, `mv-craft.md`, and bilingual READMEs with new architecture diagrams and real 60fps showcase frames.

## [0.1.1] - 2026-11-12

- Track image requests, reference roles, original outputs and explicit adoption with a reusable assets CLI/API. Reuse identical files and retain existing source records.
- Recover catalog locks left by interrupted operations after verifying the owner has exited; active operations keep their locks.
- Preserve speaker metadata and overlapping utterance times when clipping or mapping captions; share timed caption-row helpers with scene code.
- Preview encoded videos and compare versions through a stable, offline HTML page without replacing the source player.
- Reuse named pose libraries, calibrated atlas drawing and deterministic state tracks across camera cuts.
- Validate unfamiliar production methods in representative moving drafts before expanding assets; distinguish design candidates, production images and actual scene use.
- Add asset lifecycle, caption, preview and pose regressions, including browser playback and shared runtime checks.

## [0.1.0] - 2026-11-10

First public release of Programmatic Video.

- Create editable videos through six workflow skills, a session-start hook, one optional reviewer, and a local CLI.
- Prepare WorkBuddy / CodeBuddy plugin distribution alongside the existing Claude Code and Codex manifests. WorkBuddy desktop installation and official listing remain unverified.
- Reuse project editing, audio and caption timing, asset preparation, draft rendering, opt-in scene caching, and frame evidence across video projects.
- Plan asset reuse and targeted edits before generation; choose related image sheets or individual images by required detail, and repair failed items without regenerating approved assets.
- Synchronize all plugin versions, check pull requests, and publish matching Git tags and GitHub releases from tested main commits.
- Check code quality with ESLint and Prettier; run one parallel Node 22 job each on Linux, macOS and Windows for regression, extracted-package and real video-rendering checks.
- Resolve project-directory aliases before checking file containment, preserving export and review snapshots on macOS and Windows while rejecting linked inputs outside the project.
- Keep generated videos, private materials, caches, and session traces out of distribution archives.
