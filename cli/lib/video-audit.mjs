import { spawnSync } from 'node:child_process';

export function analyzeGreyscaleFrames(rawBuffer, width, height, fps = 60) {
  const frameSize = width * height;
  if (!frameSize || rawBuffer.length < frameSize) {
    throw new Error('No decoded frames available for motion/luma audit');
  }
  const frameCount = Math.floor(rawBuffer.length / frameSize);
  let totalLuma = 0;
  let darkFrames = 0;
  let harshFlashFrames = 0;
  let prevLuma = null;
  const stalledRuns = [];
  let runStart = null;
  const holdCutoff = Math.max(1, frameCount - Math.round(fps * 0.5));

  for (let f = 0; f < frameCount; f++) {
    const base = f * frameSize;
    let sum = 0;
    let diffSum = 0;
    for (let i = 0; i < frameSize; i++) {
      const px = rawBuffer[base + i];
      sum += px;
      if (f > 0) diffSum += Math.abs(px - rawBuffer[base - frameSize + i]);
    }
    const mean = sum / frameSize;
    totalLuma += mean;
    if (mean < 8) darkFrames++;
    if (prevLuma !== null) {
      const mad = diffSum / frameSize;
      // Detect harsh full-frame invert/negative strobe spikes (sudden >85 luma jump and >90 MAD).
      if (Math.abs(mean - prevLuma) >= 75 && mad >= 85) {
        harshFlashFrames++;
      }
      if (f < holdCutoff) {
        if (mad < 0.25) {
          if (runStart === null) runStart = f - 1;
        } else if (runStart !== null) {
          const len = f - runStart;
          if (len >= Math.max(6, Math.round(fps * 0.4))) {
            stalledRuns.push({
              start_frame: runStart,
              end_frame: f - 1,
              start_seconds: Number((runStart / fps).toFixed(3)),
              duration_seconds: Number((len / fps).toFixed(3)),
            });
          }
          runStart = null;
        }
      }
    }
    prevLuma = mean;
  }
  if (runStart !== null) {
    const len = holdCutoff - runStart;
    if (len >= Math.max(6, Math.round(fps * 0.4))) {
      stalledRuns.push({
        start_frame: runStart,
        end_frame: holdCutoff - 1,
        start_seconds: Number((runStart / fps).toFixed(3)),
        duration_seconds: Number((len / fps).toFixed(3)),
      });
    }
  }

  return {
    frames_checked: frameCount,
    mean_luma: Number((totalLuma / frameCount).toFixed(2)),
    dark_frames: darkFrames,
    harsh_flash_frames: harshFlashFrames,
    stalled_runs: stalledRuns,
  };
}

export function auditVideoMotion(videoPath, { fps = 60, width = 160, height = 90 } = {}) {
  const decoded = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-v',
      'error',
      '-i',
      videoPath,
      '-vf',
      `scale=${width}:${height}:flags=area`,
      '-an',
      '-pix_fmt',
      'gray',
      '-f',
      'rawvideo',
      'pipe:1',
    ],
    { windowsHide: true, timeout: 60000, maxBuffer: 256 * 1024 * 1024 },
  );
  if (decoded.error) throw decoded.error;
  if (decoded.status !== 0) {
    throw new Error(decoded.stderr.toString() || 'Failed to decode video for motion audit');
  }
  const metrics = analyzeGreyscaleFrames(decoded.stdout, width, height, fps);
  const warnings = [];
  if (metrics.dark_frames > 0) {
    warnings.push(`Detected ${metrics.dark_frames} near-black frame(s) (mean luma < 8)`);
  }
  if (metrics.harsh_flash_frames >= 6) {
    warnings.push(
      `Detected ${metrics.harsh_flash_frames} harsh full-frame flash/invert spike(s) — avoid difference-mode freeze strobes`,
    );
  }
  if (metrics.stalled_runs.length > 0) {
    warnings.push(
      `Detected ${metrics.stalled_runs.length} stalled/frozen run(s) >= 0.4s before ending hold`,
    );
  }
  if (metrics.mean_luma < 36) {
    warnings.push(
      `Overall video is quite dark (mean luma ${metrics.mean_luma}/255) — consider lowering backdrop shade for brighter punch`,
    );
  }
  return { ...metrics, warnings };
}
