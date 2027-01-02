import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { audioDuration, newFile, number } from './media.mjs';
import { saveJson } from './files.mjs';

export function detectBandOnsetsFromPcm(
  pcmBuffer,
  { sampleRate = 16000, hopSeconds = 0.01, minGap = 0.22, thresholdRatio = 0.3 } = {},
) {
  const sampleCount = Math.floor(pcmBuffer.length / 2);
  const hopSamples = Math.max(1, Math.round(sampleRate * hopSeconds));
  const frameCount = Math.floor(sampleCount / hopSamples);
  if (frameCount < 3) return [];
  const rms = new Float64Array(frameCount);
  for (let f = 0; f < frameCount; f++) {
    let sum = 0;
    const base = f * hopSamples;
    for (let i = 0; i < hopSamples; i++) {
      const sample = pcmBuffer.readInt16LE((base + i) * 2) / 32768;
      sum += sample * sample;
    }
    rms[f] = Math.sqrt(sum / hopSamples);
  }
  const onset = new Float64Array(frameCount);
  let maxOnset = 0;
  for (let f = 1; f < frameCount; f++) {
    const diff = Math.max(0, rms[f] - rms[f - 1]);
    onset[f] = diff;
    if (diff > maxOnset) maxOnset = diff;
  }
  if (maxOnset <= 0.004) return [];
  const threshold = maxOnset * thresholdRatio;
  const peaks = [];
  for (let f = 1; f < frameCount - 1; f++) {
    const val = onset[f];
    if (val < threshold || val < onset[f - 1] || val < onset[f + 1]) continue;
    const time = Number((f * hopSeconds).toFixed(3));
    const prev = peaks.at(-1);
    if (prev && time - prev.time < minGap) {
      if (val > prev.onset) peaks[peaks.length - 1] = { time, onset: val };
    } else {
      peaks.push({ time, onset: val });
    }
  }
  return peaks.map((p) => p.time);
}

export function detectBeatsFromPcm(
  pcmBuffer,
  { sampleRate = 16000, hopSeconds = 0.02, minGap = 0.22, sensitivity = 1.35 } = {},
) {
  const sampleCount = Math.floor(pcmBuffer.length / 2);
  if (!sampleCount) throw new Error('Audio contains no PCM samples');
  const hopSamples = Math.max(1, Math.round(sampleRate * hopSeconds));
  const frameCount = Math.floor(sampleCount / hopSamples);
  if (frameCount < 3) {
    return {
      duration_seconds: sampleCount / sampleRate,
      estimated_bpm: null,
      beats: [],
      strong_beats: [],
      phrases: [],
    };
  }

  const rms = new Float64Array(frameCount);
  for (let f = 0; f < frameCount; f++) {
    let sum = 0;
    const base = f * hopSamples;
    for (let i = 0; i < hopSamples; i++) {
      const sample = pcmBuffer.readInt16LE((base + i) * 2) / 32768;
      sum += sample * sample;
    }
    rms[f] = Math.sqrt(sum / hopSamples);
  }

  const onset = new Float64Array(frameCount);
  let maxOnset = 0;
  let maxRms = 0;
  for (let f = 0; f < frameCount; f++) {
    if (rms[f] > maxRms) maxRms = rms[f];
    if (f > 0) {
      const diff = Math.max(0, rms[f] - rms[f - 1]);
      onset[f] = diff;
      if (diff > maxOnset) maxOnset = diff;
    }
  }

  const windowFrames = Math.max(4, Math.round(0.4 / hopSeconds));
  const rawPeaks = [];
  const floor = Math.max(0.005, maxRms * 0.04, maxOnset * 0.08);
  for (let f = 1; f < frameCount - 1; f++) {
    const val = onset[f];
    if (val <= floor || val < onset[f - 1] || val < onset[f + 1]) continue;
    const left = Math.max(0, f - windowFrames);
    const right = Math.min(frameCount - 1, f + windowFrames);
    let mean = 0;
    for (let j = left; j <= right; j++) mean += onset[j];
    mean /= right - left + 1;
    if (val > mean * sensitivity) {
      rawPeaks.push({ time: Number((f * hopSeconds).toFixed(3)), onset: val });
    }
  }

  const beats = [];
  for (const peak of rawPeaks) {
    const prev = beats.at(-1);
    if (prev && peak.time - prev.time < minGap) {
      if (peak.onset > prev.onset) beats[beats.length - 1] = peak;
    } else {
      beats.push(peak);
    }
  }

  const peakMax = beats.reduce((acc, item) => Math.max(acc, item.onset), 1e-9);
  const normalized = beats.map((item) => ({
    time: item.time,
    strength: Number(Math.min(1, item.onset / peakMax).toFixed(3)),
  }));
  const strongBeats = normalized.filter((item) => item.strength >= 0.55).map((item) => item.time);

  // Detect contiguous vocal/musical energy phrases to help align captions to real phrasing.
  const phraseThreshold = Math.max(0.015, maxRms * 0.22);
  const rawPhrases = [];
  let inPhrase = false;
  let startIdx = 0;
  let peakVal = 0;
  for (let f = 0; f < frameCount; f++) {
    if (rms[f] >= phraseThreshold) {
      if (!inPhrase) {
        inPhrase = true;
        startIdx = f;
        peakVal = rms[f];
      } else if (rms[f] > peakVal) {
        peakVal = rms[f];
      }
    } else if (inPhrase) {
      rawPhrases.push({
        start: Number((startIdx * hopSeconds).toFixed(3)),
        end: Number((f * hopSeconds).toFixed(3)),
        peak_rms: Number(peakVal.toFixed(4)),
      });
      inPhrase = false;
    }
  }
  if (inPhrase) {
    rawPhrases.push({
      start: Number((startIdx * hopSeconds).toFixed(3)),
      end: Number((frameCount * hopSeconds).toFixed(3)),
      peak_rms: Number(peakVal.toFixed(4)),
    });
  }
  const phrases = [];
  for (const seg of rawPhrases) {
    const prev = phrases.at(-1);
    if (prev && seg.start - prev.end < 0.25) {
      prev.end = seg.end;
      prev.peak_rms = Math.max(prev.peak_rms, seg.peak_rms);
    } else if (seg.end - seg.start >= 0.12) {
      phrases.push(seg);
    }
  }

  let estimatedBpm = null;
  if (normalized.length >= 4) {
    const intervals = [];
    for (let i = 1; i < normalized.length; i++) {
      const dt = normalized[i].time - normalized[i - 1].time;
      if (dt >= 0.2 && dt <= 1.5) intervals.push(dt);
    }
    if (intervals.length >= 3) {
      intervals.sort((a, b) => a - b);
      const median = intervals[Math.floor(intervals.length / 2)];
      let bpm = 60 / median;
      while (bpm < 75) bpm *= 2;
      while (bpm > 175) bpm /= 2;
      estimatedBpm = Math.round(bpm);
    }
  }

  return {
    duration_seconds: Number((sampleCount / sampleRate).toFixed(3)),
    estimated_bpm: estimatedBpm,
    beats: normalized,
    strong_beats: strongBeats,
    phrases,
  };
}

function decodePcm(input, sampleRate, filter = null) {
  const args = ['-hide_banner', '-v', 'error', '-i', input];
  if (filter) args.push('-af', filter);
  args.push('-ac', '1', '-ar', String(sampleRate), '-f', 's16le', 'pipe:1');
  const decoded = spawnSync('ffmpeg', args, {
    windowsHide: true,
    timeout: 60000,
    maxBuffer: 128 * 1024 * 1024,
  });
  if (decoded.error) throw decoded.error;
  if (decoded.status !== 0) throw new Error(decoded.stderr.toString() || 'Audio decoding failed');
  return decoded.stdout;
}

export async function analyzeBeats(values) {
  if (!values.input || !values.out) throw new Error('beats requires --input and --out');
  const input = path.resolve(values.input);
  const out = path.resolve(values.out);
  if (!values.force) newFile(out);
  if (path.extname(out).toLowerCase() !== '.json')
    throw new Error('Beats output must be a .json file');
  const minGap = number(values['min-gap'] ?? '0.22', 'min-gap');
  const sensitivity = number(values.sensitivity ?? '1.35', 'sensitivity');
  if (minGap <= 0 || minGap > 5) throw new Error('min-gap must be between 0 and 5 seconds');
  if (sensitivity <= 0.5 || sensitivity > 10)
    throw new Error('sensitivity must be between 0.5 and 10');

  const duration = audioDuration(input);
  const sampleRate = 16000;
  const fullPcm = decodePcm(input, sampleRate);
  const detected = detectBeatsFromPcm(fullPcm, { sampleRate, minGap, sensitivity });
  const kicks = detectBandOnsetsFromPcm(decodePcm(input, sampleRate, 'lowpass=f=130'), {
    sampleRate,
    minGap,
    thresholdRatio: 0.3,
  });
  const snares = detectBandOnsetsFromPcm(
    decodePcm(input, sampleRate, 'highpass=f=1500,lowpass=f=6000'),
    { sampleRate, minGap, thresholdRatio: 0.28 },
  );
  const report = {
    schema_version: 2,
    source_file: path.basename(input),
    duration_seconds: Number(duration.toFixed(3)),
    estimated_bpm: detected.estimated_bpm,
    beat_count: detected.beats.length,
    strong_beat_count: detected.strong_beats.length,
    kick_count: kicks.length,
    snare_count: snares.length,
    phrase_count: detected.phrases.length,
    beats: detected.beats,
    strong_beats: detected.strong_beats,
    kicks,
    snares,
    phrases: detected.phrases,
    method:
      'Short-time RMS onset detection + band-split Kick (<=130 Hz) & Snare (1.5-6 kHz) transients + energy phrase segmentation.',
  };
  await mkdir(path.dirname(out), { recursive: true });
  await saveJson(out, report);
  return {
    file: out,
    duration_seconds: report.duration_seconds,
    estimated_bpm: report.estimated_bpm,
    beat_count: report.beat_count,
    strong_beat_count: report.strong_beat_count,
    kick_count: report.kick_count,
    snare_count: report.snare_count,
    phrase_count: report.phrase_count,
  };
}
