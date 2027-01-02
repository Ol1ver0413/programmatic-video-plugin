import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, rm, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  analyzeBeats,
  detectBeatsFromPcm,
  detectBandOnsetsFromPcm,
  matteImage,
  matteRgbaPixels,
  auditHaloPixels,
  sliceSheet,
  sliceRgbaGrid,
  parseGrid,
  parseFontCodepoints,
  auditProjectQuality,
  analyzeGreyscaleFrames,
  generateSfxPack,
  escapeLavfiExpr,
  SFX_RECIPES,
  activeSfx,
  buildAudioMixArgs,
  validateMedia,
  springValue,
  popScale,
  squashStretch,
  beatPulse,
  hitStopTime,
  shakeOffset,
  knockbackTransform,
  shockwaveRing,
  pixelSparkles,
  drawTrailArc,
  confettiBurst,
  speedLines,
  flashOverlay,
  beatBounce,
  drawEyeGlow,
  drawSplitPanels,
  createTheme,
  wrapLines,
  drawSpeechBubble,
  drawTag,
  drawHpBar,
  drawRhythmMeter,
  drawViewfinder,
  drawFloatingCaption,
  drawBackdrop,
  drawCrispSprite,
  stagePopIn,
  beatScale,
  sceneTransition,
  backOut,
  bounceOut,
  nearestBeat,
} from '../cli/api.mjs';
import { encodePng } from '../cli/lib/png.mjs';
import { renderSpec } from '../cli/runtime/render-spec.mjs';
import { validateProject, probe, run } from '../cli/runtime/project.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = path.join(root, 'cli/programmatic-video.mjs');
const hasFfmpeg = ['ffmpeg', 'ffprobe'].every(
  (exe) => spawnSync(exe, ['-version'], { windowsHide: true }).status === 0,
);

function mockCtx() {
  const calls = [];
  const noop =
    (name) =>
    (...args) =>
      calls.push([name, ...args]);
  return {
    calls,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    globalAlpha: 1,
    font: '16px sans-serif',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    imageSmoothingEnabled: true,
    save: noop('save'),
    restore: noop('restore'),
    translate: noop('translate'),
    rotate: noop('rotate'),
    scale: noop('scale'),
    beginPath: noop('beginPath'),
    closePath: noop('closePath'),
    moveTo: noop('moveTo'),
    lineTo: noop('lineTo'),
    quadraticCurveTo: noop('quadraticCurveTo'),
    arc: noop('arc'),
    ellipse: noop('ellipse'),
    rect: noop('rect'),
    roundRect: noop('roundRect'),
    clip: noop('clip'),
    fill: noop('fill'),
    stroke: noop('stroke'),
    fillRect: noop('fillRect'),
    strokeRect: noop('strokeRect'),
    fillText: noop('fillText'),
    strokeText: noop('strokeText'),
    drawImage: noop('drawImage'),
    measureText: (text) => ({ width: String(text).length * 14 }),
    createRadialGradient: () => ({ addColorStop: noop('addColorStop') }),
  };
}

test('juice, comic-hud, staging and easing primitives handle edge cases, themes and alpha cleanly', () => {
  assert.equal(springValue(0), 0);
  assert.ok(springValue(0.15) > 0.7);
  assert.ok(springValue(0.4, { stiffness: 100, damping: 40 }) > 0.5); // overdamped
  assert.equal(popScale(-0.1), 0);
  assert.ok(popScale(0.14, { duration: 0.24, overshoot: 1.2 }) > 1);
  assert.equal(popScale(1), 1);
  assert.deepEqual(squashStretch(-1), { scaleX: 1, scaleY: 1 });
  assert.notEqual(squashStretch(0.05).scaleX, 1);
  assert.ok(beatPulse(1.02, [{ time: 1.0, strength: 1 }]) > 0.5);
  assert.equal(beatPulse(2.0, [{ time: 1.0, strength: 1 }]), 0);
  assert.equal(hitStopTime(0.52, 0.5, 0.06), 0.5);
  assert.ok(Math.abs(hitStopTime(0.7, 0.5, 0.06) - 0.64) < 1e-9);
  assert.deepEqual(shakeOffset(0.05, { seed: 4 }), shakeOffset(0.05, { seed: 4 }));
  assert.equal(knockbackTransform(NaN, { from: [10, 20] }).x, 10);
  const kb = knockbackTransform(0.325, { duration: 0.65, from: [0, 0], to: [200, 0], arcHeight: 100 });
  assert.ok(kb.y < -80 && kb.scale < 1 && kb.rotation > 0);
  assert.ok(backOut(0.7) > 1);
  assert.equal(bounceOut(1), 1);
  assert.equal(nearestBeat(1.05, [0.5, 1.0, 1.5]).time, 1.0);
  assert.equal(createTheme({ accent: '#ff7a45' }).accent, '#ff7a45');

  const ctx = mockCtx();
  ctx.globalAlpha = 0.5;
  shockwaveRing(ctx, 100, 100, 0.12, { rings: 2, color: '#00ffaa', aspectY: 0.4 });
  pixelSparkles(ctx, 100, 100, 0.12, { count: 8, colors: ['#ff0088'] });
  assert.equal(drawTrailArc(ctx, 200, 200, -10, 0.5), null);
  assert.equal(drawTrailArc(ctx, 200, 200, 80, NaN), null);
  const tip = drawTrailArc(ctx, 200, 200, 80, 0.5, { aspectY: 0.6 });
  assert.ok(Number.isFinite(tip.x) && Number.isFinite(tip.y));
  confettiBurst(ctx, 300, 100, 0.4, { count: 12 });
  speedLines(ctx, 1280, 720, 1.2, { count: 10 });
  flashOverlay(ctx, 1280, 720, 0.04);

  // v0.2.2: beatBounce, drawEyeGlow, drawSplitPanels
  const bounceKick = beatBounce(1.02, { kicks: [1.0, 1.5], snares: [1.25, 1.75] });
  assert.ok(bounceKick.zoom > 1.02 && bounceKick.kick > 0.6 && bounceKick.bounce < -5);
  const bounceSnare0 = beatBounce(1.27, { kicks: [1.0, 1.5], snares: [1.25, 1.75] });
  const bounceSnare1 = beatBounce(1.77, { kicks: [1.0, 1.5], snares: [1.25, 1.75] });
  assert.ok(bounceSnare0.tilt > 0 && bounceSnare1.tilt < 0);
  assert.ok(beatBounce(0.02, null, { fallbackBpm: 145 }).zoom > 1.02);
  drawEyeGlow(ctx, 420, 260, { color: '#22ff88', intensity: 1.2, trailLength: 60 });
  const panelIndices = [];
  drawSplitPanels(ctx, 1280, 720, [
    (pctx, b) => {
      panelIndices.push(b.index);
      pctx.fillRect(b.x, b.y, b.width, b.height);
    },
    (pctx, b) => panelIndices.push(b.index),
    (pctx, b) => panelIndices.push(b.index),
  ]);
  assert.deepEqual(panelIndices, [0, 1, 2]);
  assert.equal(escapeLavfiExpr('between(t,0.06,0.16)'), 'between(t\\,0.06\\,0.16)');
  assert.equal(escapeLavfiExpr('between(t\\,0.06\\,0.16)'), 'between(t\\,0.06\\,0.16)');

  for (const tail of ['bottom-left', 'bottom-right', 'bottom', 'left', 'right', 'none']) {
    drawSpeechBubble(ctx, '', {
      x: 400,
      y: 200,
      time: 0.8,
      tail,
      phases: [
        { at: 0, text: 'First?' },
        { at: 0.5, text: 'Flipped!' },
      ],
    });
  }
  assert.ok(ctx.calls.some((call) => call[0] === 'fillText' && call[1] === 'Flipped!'));
  assert.deepEqual(wrapLines(ctx, 'A\n\nB', 400), ['A', '', 'B']);
  drawTag(ctx, 'TAG', { x: 500, y: 200, fill: '#ffffff', hole: true });
  drawHpBar(ctx, { x: 40, y: 40, value: 0.25, trail: 0.8, label: 'TARGET' });
  drawRhythmMeter(ctx, { x: 640, y: 300, segments: 7, filled: 4, combo: 12, pulseAge: 0.08 });
  drawViewfinder(ctx, 1280, 720, { time: 4.2, camLabel: 'CAM 02', badgeText: '0' });
  drawFloatingCaption(ctx, 'Crisp floating caption line', 1280, 720);

  const img = { width: 200, height: 100 };
  drawBackdrop(ctx, { width: 0, height: 0 }, 1280, 720);
  drawBackdrop(ctx, img, 1280, 720, { zoom: 1.1, vignette: 0.3 });
  assert.equal(drawCrispSprite(ctx, { width: 0, height: 10 }, { x: 0, y: 0 }), null);
  const spriteBox = drawCrispSprite(ctx, img, { x: 640, y: 600, height: 300, shadow: true });
  assert.equal(spriteBox.width, 600);
  assert.equal(stagePopIn(-0.1, { from: 'left', distance: 100 }).offsetX, -100);
  assert.equal(stagePopIn(0.3).offsetY, 0);
  assert.ok(beatScale(0.02, [{ time: 0, strength: 1 }]).pulse > 0.5);
  sceneTransition(ctx, 1280, 720, NaN, 'iris');
  sceneTransition(ctx, 1280, 720, 0.5, 'iris');
});

test('renderSpec downscales HD and vertical hybrid projects in draft mode while keeping retro upscaling integer', () => {
  const hd = { width: 1280, height: 720, logicalWidth: 1280, logicalHeight: 720, fps: 60, pixelArt: true };
  assert.deepEqual(renderSpec(hd, { profile: 'draft' }), {
    profile: 'draft',
    width: 640,
    height: 360,
    fps: 60,
    preset: 'veryfast',
    crf: 25,
  });
  const vertical = { width: 720, height: 1280, logicalWidth: 720, logicalHeight: 1280, fps: 60, pixelArt: true };
  assert.deepEqual(renderSpec(vertical, { profile: 'draft' }), {
    profile: 'draft',
    width: 360,
    height: 640,
    fps: 60,
    preset: 'veryfast',
    crf: 25,
  });
  const retro = { width: 1280, height: 720, logicalWidth: 320, logicalHeight: 180, fps: 30, pixelArt: true };
  assert.equal(renderSpec(retro, { profile: 'draft' }).width, 960);
});

test('matte flood-fills outer background while preserving interior white eyes and already-transparent sprites', () => {
  const w = 10,
    h = 10;
  const rgba = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const border = (x === 2 || x === 7) && y >= 2 && y <= 7;
      const borderH = (y === 2 || y === 7) && x >= 2 && x <= 7;
      if (border || borderH) {
        rgba[i] = 20;
        rgba[i + 1] = 15;
        rgba[i + 2] = 30;
        rgba[i + 3] = 255;
      } else {
        rgba[i] = 255;
        rgba[i + 1] = 255;
        rgba[i + 2] = 255;
        rgba[i + 3] = 255;
      }
    }
  }
  const res = matteRgbaPixels(rgba, w, h, { tolerance: 30, defringe: 1, trim: true, padding: 1 });
  assert.deepEqual(res.background_rgb, [255, 255, 255]);
  assert.equal(res.trimmed, true);
  assert.deepEqual(res.opaque_box, [2, 2, 6, 6]);
  assert.equal(res.width, 8);
  assert.equal(res.height, 8);
  assert.equal(res.pixels[3], 0);
  const eye = (3 * res.width + 3) * 4;
  assert.equal(res.pixels[eye + 3], 255);

  // Already-transparent sprite whose foot touches bottom-center must NOT be eaten!
  const trans = Buffer.alloc(w * h * 4);
  for (let y = 5; y < 10; y++) {
    for (let x = 4; x <= 6; x++) {
      const i = (y * w + x) * 4;
      trans[i] = 200;
      trans[i + 1] = 40;
      trans[i + 2] = 40;
      trans[i + 3] = 255;
    }
  }
  const kept = matteRgbaPixels(trans, w, h, { trim: true, padding: 0 });
  assert.equal(kept.background_rgb, null);
  assert.deepEqual(kept.opaque_box, [4, 5, 3, 5]);
});

test('beat detector finds regular pulses, estimates BPM, and rejects pure silence/steady tones', () => {
  const sampleRate = 16000;
  const duration = 4;
  const silent = Buffer.alloc(sampleRate * duration * 2);
  assert.equal(detectBeatsFromPcm(silent, { sampleRate }).beats.length, 0);

  const steady = Buffer.alloc(sampleRate * duration * 2);
  for (let i = 0; i < sampleRate * duration; i++) {
    steady.writeInt16LE(Math.round(Math.sin(i * 0.1) * 10000), i * 2);
  }
  assert.ok(detectBeatsFromPcm(steady, { sampleRate }).beats.length <= 1);

  const pcm = Buffer.alloc(sampleRate * duration * 2);
  for (let b = 0; b < 8; b++) {
    const start = Math.round((b * 0.5 + 0.1) * sampleRate);
    for (let i = 0; i < 600 && start + i < sampleRate * duration; i++) {
      const env = Math.exp(-i / 180);
      const val = Math.round(Math.sin(i * 0.15) * env * 28000);
      pcm.writeInt16LE(val, (start + i) * 2);
    }
  }
  const detected = detectBeatsFromPcm(pcm, { sampleRate });
  assert.ok(detected.beats.length >= 6, `Expected >= 6 beats, got ${detected.beats.length}`);
  assert.ok(
    detected.estimated_bpm >= 115 && detected.estimated_bpm <= 125,
    `Expected ~120 BPM, got ${detected.estimated_bpm}`,
  );
  const bandHits = detectBandOnsetsFromPcm(pcm, { sampleRate });
  assert.ok(bandHits.length >= 6, `Expected >= 6 band onsets, got ${bandHits.length}`);
});

test('analyzeGreyscaleFrames catches black frames, harsh invert strobe spikes, and stalled runs', () => {
  const w = 16;
  const h = 9;
  const frameSize = w * h;
  const fps = 10;
  const totalFrames = 20;
  const raw = Buffer.alloc(frameSize * totalFrames);
  for (let f = 0; f < totalFrames; f++) {
    let val = 120 + (f % 3) * 10;
    if (f === 0) val = 2; // dark frame
    if (f === 2) val = 240; // harsh flash spike (+110 luma)
    if (f >= 4 && f <= 10) val = 90; // 7 frozen frames = 0.7s >= 0.4s stalled run
    raw.fill(val, f * frameSize, (f + 1) * frameSize);
  }
  const report = analyzeGreyscaleFrames(raw, w, h, fps);
  assert.equal(report.frames_checked, totalFrames);
  assert.equal(report.dark_frames, 1);
  assert.ok(report.harsh_flash_frames >= 1);
  assert.equal(report.stalled_runs.length, 1);
  assert.equal(report.stalled_runs[0].start_frame, 4);
});

test(
  'CLI presets (hd/vertical/classic), beats, matte batch/--force, sfx dedupe & validateMedia work end to end',
  { skip: !hasFfmpeg },
  async (t) => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'programmatic-video-arsenal-'));
    t.after(() => rm(dir, { recursive: true, force: true }));

    const hdDir = path.join(dir, 'hd-proj');
    const verticalDir = path.join(dir, 'vertical-proj');
    const classicDir = path.join(dir, 'classic-proj');
    for (const args of [
      ['init', '--out', hdDir, '--duration', '2'],
      ['init', '--out', verticalDir, '--duration', '2', '--preset', 'vertical'],
      ['init', '--out', classicDir, '--duration', '2', '--preset', 'classic'],
    ]) {
      assert.equal(spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' }).status, 0);
    }
    const hdProject = JSON.parse(await readFile(path.join(hdDir, 'project.json'), 'utf8'));
    const verticalProject = JSON.parse(await readFile(path.join(verticalDir, 'project.json'), 'utf8'));
    const classicProject = JSON.parse(await readFile(path.join(classicDir, 'project.json'), 'utf8'));
    assert.deepEqual([hdProject.width, hdProject.height, hdProject.fps, hdProject.captionStyle], [1280, 720, 60, 'floating']);
    assert.deepEqual([verticalProject.width, verticalProject.height, verticalProject.fps], [720, 1280, 60]);
    assert.deepEqual([classicProject.logicalWidth, classicProject.logicalHeight, classicProject.fps], [320, 180, 30]);

    // SFX synthesis (all 13 recipes including comma-escaped shutter/sparkle/coin + new comedy presets) + --force overwrite
    const sfxDir = path.join(hdDir, 'assets/sfx');
    const sfxResult = await generateSfxPack({ out: sfxDir });
    assert.equal(sfxResult.count, 13);
    assert.equal(Object.keys(SFX_RECIPES).length, 13);
    for (const expected of ['shutter', 'sparkle', 'tear', 'thump', 'spring', 'clang', 'coin']) {
      assert.ok(Object.keys(SFX_RECIPES).includes(expected));
    }
    await assert.rejects(generateSfxPack({ out: sfxDir, sounds: 'pop' }), /overwrite/);
    assert.equal((await generateSfxPack({ out: sfxDir, sounds: 'pop', force: true })).count, 1);

    // Beats extraction + --force overwrite
    const clickWav = path.join(dir, 'click.wav');
    run('ffmpeg', [
      '-hide_banner',
      '-v',
      'error',
      '-f',
      'lavfi',
      '-i',
      'aevalsrc=sin(2*PI*180*t)*lt(mod(t\\,0.5)\\,0.06):s=44100:d=3',
      clickWav,
    ]);
    const beatsFile = path.join(hdDir, 'assets/audio/beats.json');
    const beatsRes = await analyzeBeats({ input: clickWav, out: beatsFile });
    assert.ok(beatsRes.beat_count >= 4);
    await assert.rejects(analyzeBeats({ input: clickWav, out: beatsFile }), /overwrite/);
    assert.ok((await analyzeBeats({ input: clickWav, out: beatsFile, force: true })).beat_count >= 4);
    await stat(beatsFile);

    // Matte batch --dir & --force
    const rawDir = path.join(dir, 'raw-sprites');
    const cleanDir = path.join(hdDir, 'assets/poses');
    await mkdir(rawDir, { recursive: true });
    const raw = Buffer.alloc(16 * 16 * 4);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const i = (y * 16 + x) * 4;
        const inside = x >= 4 && x < 12 && y >= 4 && y < 12;
        raw[i] = inside ? 220 : 255;
        raw[i + 1] = inside ? 40 : 255;
        raw[i + 2] = inside ? 60 : 255;
        raw[i + 3] = 255;
      }
    }
    const pngBytes = encodePng(raw, 16, 16);
    await writeFile(path.join(rawDir, 'a.png'), pngBytes);
    await writeFile(path.join(rawDir, 'b.png'), pngBytes);
    const batchRes = await matteImage({ dir: rawDir, out: cleanDir, trim: true, padding: 1 });
    assert.equal(batchRes.count, 2);
    assert.deepEqual(batchRes.files[0].output_size, [10, 10]);
    const rerun = await matteImage({ dir: rawDir, out: cleanDir, trim: true, padding: 1, force: true });
    assert.equal(rerun.count, 2);

    // Multi-track SFX dedupe, expired cue filtering, alimiter level=disabled, and validateMedia on silent+SFX MP4
    hdProject.width = 64;
    hdProject.height = 64;
    hdProject.logicalWidth = 64;
    hdProject.logicalHeight = 64;
    hdProject.fps = 10;
    hdProject.captions = null;
    hdProject.beats = 'assets/audio/beats.json';
    hdProject.sfx = [
      { time: 0.1, file: 'assets/sfx/pop.wav', volume: 0.9 },
      { time: 0.9, file: 'assets/sfx/pop.wav', volume: 0.8 },
    ];
    await writeFile(path.join(hdDir, 'project.json'), JSON.stringify(hdProject, null, 2));
    assert.deepEqual((await validateProject(hdDir, { probeAudio: true })).errors, []);

    // Expired pop (0.1s + 0.14s = 0.24s) must NOT leak into partial clip [0.8, 2.0]!
    assert.equal(activeSfx(hdProject, 0.8, 2.0, hdDir).length, 1);
    const mix = buildAudioMixArgs(hdDir, hdProject, { start: 0, end: 2, duration: 2 });
    assert.equal(mix.hasAudio, true);
    // Repeated pop.wav deduplicated into 1 -i input + asplit=2!
    assert.equal(mix.inputs.filter((x) => String(x).endsWith('pop.wav')).length, 1);
    assert.ok(mix.filterArgs[1].includes('asplit=2'));
    assert.ok(mix.filterArgs[1].includes('alimiter=limit=0.95:level=disabled'));

    const outMp4 = path.join(hdDir, 'output/video.mp4');
    await mkdir(path.dirname(outMp4), { recursive: true });
    run('ffmpeg', [
      '-hide_banner',
      '-v',
      'error',
      '-f',
      'lavfi',
      '-i',
      'color=c=black:s=64x64:r=10:d=2',
      ...mix.inputs,
      ...mix.filterArgs,
      '-map',
      '0:v:0',
      ...mix.mapArgs,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-t',
      '2',
      outMp4,
    ]);
    const mixedProbe = probe(outMp4);
    assert.ok(mixedProbe.streams.some((s) => s.codec_type === 'audio'));
    const checked = await validateMedia(hdDir, { input: 'output/video.mp4', audit: true });
    assert.equal(checked.ok, true, JSON.stringify(checked.errors));
    assert.ok(checked.checks.includes('motion'));
    const savedReport = JSON.parse(await readFile(path.join(hdDir, checked.report), 'utf8'));
    assert.equal(savedReport.checks.motion.frames_checked, 20);
    assert.ok(savedReport.checks.motion.dark_frames > 0);
    assert.ok(savedReport.warnings.some((w) => w.includes('near-black')));

    // v0.2.1: sliceSheet 2x2 grid + matte + trim + halo audit
    const sheetW = 32,
      sheetH = 32;
    const sheetBuf = Buffer.alloc(sheetW * sheetH * 4);
    for (let y = 0; y < sheetH; y++) {
      for (let x = 0; x < sheetW; x++) {
        const i = (y * sheetW + x) * 4;
        const lx = x % 16,
          ly = y % 16;
        const inside = lx >= 4 && lx < 12 && ly >= 4 && ly < 12;
        sheetBuf[i] = inside ? 30 : 255;
        sheetBuf[i + 1] = inside ? 140 : 255;
        sheetBuf[i + 2] = inside ? 220 : 255;
        sheetBuf[i + 3] = 255;
      }
    }
    const sheetFile = path.join(dir, 'grid-2x2.png');
    await writeFile(sheetFile, encodePng(sheetBuf, sheetW, sheetH));
    assert.deepEqual(parseGrid('4x2'), { cols: 4, rows: 2 });
    assert.equal(sliceRgbaGrid(sheetBuf, sheetW, sheetH, { cols: 2, rows: 2 }).length, 4);
    const slicedDir = path.join(hdDir, 'assets/sliced');
    const sliced = await sliceSheet({
      input: sheetFile,
      grid: '2x2',
      names: 'p1,p2,p3,p4',
      out: slicedDir,
      matte: true,
      trim: true,
      padding: 1,
      force: true,
    });
    assert.equal(sliced.count, 4);
    assert.equal(sliced.total_halo_edge_pixels, 0);
    assert.deepEqual(sliced.files[0].output_size, [10, 10]);
    await assert.rejects(
      sliceSheet({ input: sheetFile, grid: '2x2', names: 'only_two,items', out: slicedDir }),
      /must match grid cell count/,
    );

    // v0.2.1: auditHaloPixels detects bright white border fringe
    const haloBuf = Buffer.alloc(10 * 10 * 4);
    for (let y = 2; y < 8; y++) {
      for (let x = 2; x < 8; x++) {
        const i = (y * 10 + x) * 4;
        const border = x === 2 || x === 7 || y === 2 || y === 7;
        haloBuf[i] = border ? 250 : 20;
        haloBuf[i + 1] = border ? 250 : 40;
        haloBuf[i + 2] = border ? 250 : 80;
        haloBuf[i + 3] = 255;
      }
    }
    const haloCheck = auditHaloPixels(haloBuf, 10, 10);
    assert.ok(haloCheck.halo_edge_pixels >= 16);
    assert.ok(haloCheck.halo_ratio > 0.8);

    // v0.2.1: Pure-JS WOFF2 font glyph audit catches missing emoji/glyph & passes valid CJK
    const fontPath = path.join(hdDir, hdProject.font);
    const cps = parseFontCodepoints(await readFile(fontPath));
    assert.ok(cps.size > 1000);
    const okAudit = await auditProjectQuality(hdDir, hdProject, [
      { start: 0, end: 1, text: '全员掉线！' },
    ]);
    assert.deepEqual(okAudit.errors, []);
    const badAudit = await auditProjectQuality(hdDir, hdProject, [
      { start: 0, end: 1, text: '缺字测试🔥' },
    ]);
    assert.equal(badAudit.errors.length, 1);
    assert.ok(badAudit.font.missing_chars.includes('🔥'));

    // v0.2.1: render --master audio mastering chain + beats phrase detection
    const masterMix = buildAudioMixArgs(
      hdDir,
      hdProject,
      { start: 0, end: 2, duration: 2 },
      { master: true },
    );
    assert.ok(masterMix.filterArgs[1].includes('loudnorm=I=-12:TP=-2:LRA=7'));
    assert.ok(masterMix.mapArgs.includes('256k'));
    const beatsJson = JSON.parse(await readFile(beatsFile, 'utf8'));
    assert.equal(beatsJson.schema_version, 2);
    assert.ok(Array.isArray(beatsJson.phrases));
    assert.ok(Array.isArray(beatsJson.kicks));
    assert.ok(Array.isArray(beatsJson.snares));
    assert.equal(beatsJson.kick_count, beatsJson.kicks.length);
    assert.equal(beatsJson.snare_count, beatsJson.snares.length);
    // Verify vocal-length phrase segmentation on two 0.4s bursts separated by 0.5s silence
    const phrasePcm = Buffer.alloc(16000 * 2 * 2);
    for (let i = 0; i < 16000 * 2; i++) {
      const t = i / 16000;
      const active = (t >= 0.2 && t <= 0.6) || (t >= 1.1 && t <= 1.6);
      const val = active ? Math.round(Math.sin(2 * Math.PI * 300 * t) * 20000) : 0;
      phrasePcm.writeInt16LE(val, i * 2);
    }
    const phraseDet = detectBeatsFromPcm(phrasePcm, { sampleRate: 16000 });
    assert.equal(phraseDet.phrases.length, 2);
    assert.ok(Math.abs(phraseDet.phrases[0].start - 0.2) < 0.05);
    assert.ok(Math.abs(phraseDet.phrases[1].start - 1.1) < 0.05);
  },
);
