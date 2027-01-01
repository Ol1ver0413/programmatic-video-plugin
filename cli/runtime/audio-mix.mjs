import { localFile, probe } from './project.mjs';

const durationCache = new Map();

function probeSfxDuration(file) {
  if (durationCache.has(file)) return durationCache.get(file);
  try {
    const info = probe(file);
    const d = Number(info.format?.duration);
    const value = Number.isFinite(d) && d > 0 ? d : null;
    durationCache.set(file, value);
    return value;
  } catch {
    return null;
  }
}

export function activeSfx(project, start, end, root = null) {
  const cues = Array.isArray(project.sfx) ? project.sfx : [];
  return cues
    .map((cue, index) => {
      let dur = cue.duration ?? null;
      if (dur == null && root && cue.file) {
        dur = probeSfxDuration(localFile(root, cue.file));
      }
      return {
        index,
        time: cue.time,
        file: cue.file,
        volume: cue.volume ?? 1,
        duration: dur,
      };
    })
    .filter(
      (cue) =>
        cue.time < end - 1e-6 && (cue.duration == null || cue.time + cue.duration > start + 1e-6),
    );
}

export function buildAudioMixArgs(
  root,
  project,
  range,
  { videoOnly = false, master = false } = {},
) {
  if (videoOnly) return { hasAudio: false, inputs: [], filterArgs: [], mapArgs: ['-an'] };
  const hasMain = project.audio !== null && project.audio !== undefined;
  const sfxCues = activeSfx(project, range.start, range.end, root);
  if (!hasMain && !sfxCues.length) {
    return { hasAudio: false, inputs: [], filterArgs: [], mapArgs: ['-an'] };
  }
  const masterOpts = master && typeof master === 'object' ? master : {};
  const targetLufs = Number.isFinite(masterOpts.targetLufs) ? masterOpts.targetLufs : -12;
  const truePeak = Number.isFinite(masterOpts.truePeak) ? masterOpts.truePeak : -2.0;
  const masterChain = master
    ? `,loudnorm=I=${targetLufs}:TP=${truePeak}:LRA=7,aresample=48000`
    : '';
  const bitrate = master ? '256k' : '192k';
  if (hasMain && !sfxCues.length) {
    const startArgs = range.start > 0 ? ['-ss', String(range.start)] : [];
    if (!master) {
      return {
        hasAudio: true,
        inputs: [...startArgs, '-i', localFile(root, project.audio)],
        filterArgs: [],
        mapArgs: ['-map', '1:a:0', '-c:a', 'aac', '-b:a', bitrate],
      };
    }
    return {
      hasAudio: true,
      inputs: [...startArgs, '-i', localFile(root, project.audio)],
      filterArgs: [
        '-filter_complex',
        `[1:a]asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${range.duration},asetpts=PTS-STARTPTS${masterChain}[aout]`,
      ],
      mapArgs: ['-map', '[aout]', '-c:a', 'aac', '-b:a', bitrate],
    };
  }
  const inputs = [];
  const filters = [];
  const mixLabels = [];
  let inputIndex = 1;
  if (hasMain) {
    if (range.start > 0) inputs.push('-ss', String(range.start));
    inputs.push('-i', localFile(root, project.audio));
    filters.push(
      `[${inputIndex}:a]asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${range.duration},asetpts=PTS-STARTPTS[a0]`,
    );
    mixLabels.push('[a0]');
    inputIndex++;
  } else {
    inputs.push('-f', 'lavfi', '-t', String(range.duration), '-i', 'anullsrc=r=48000:cl=stereo');
    filters.push(`[${inputIndex}:a]asetpts=PTS-STARTPTS[a0]`);
    mixLabels.push('[a0]');
    inputIndex++;
  }

  // Deduplicate repeated SFX files to avoid opening excessive FFmpeg file descriptors.
  const fileGroups = new Map();
  for (const cue of sfxCues) {
    const resolved = localFile(root, cue.file);
    if (!fileGroups.has(resolved)) fileGroups.set(resolved, []);
    fileGroups.get(resolved).push(cue);
  }

  let sfxCounter = 0;
  for (const [resolvedFile, group] of fileGroups.entries()) {
    const idx = inputIndex++;
    inputs.push('-i', resolvedFile);
    const branchLabels = [];
    if (group.length > 1) {
      for (let b = 0; b < group.length; b++) branchLabels.push(`[sf${idx}_${b}]`);
      filters.push(
        `[${idx}:a]asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,asplit=${group.length}${branchLabels.join('')}`,
      );
    } else {
      branchLabels.push(`[sf${idx}_0]`);
      filters.push(
        `[${idx}:a]asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo${branchLabels[0]}`,
      );
    }

    for (let b = 0; b < group.length; b++) {
      const cue = group[b];
      const offset = cue.time - range.start;
      const chain = [];
      if (offset < 0) {
        const trimStart = Math.max(0, -offset);
        const trimEnd = cue.duration != null ? `:end=${cue.duration}` : '';
        chain.push(`atrim=start=${trimStart}${trimEnd}`, 'asetpts=PTS-STARTPTS');
      } else if (cue.duration != null) {
        chain.push(`atrim=0:${cue.duration}`, 'asetpts=PTS-STARTPTS');
      }
      if (cue.volume !== 1) chain.push(`volume=${cue.volume}`);
      if (offset > 0) {
        const ms = Math.round(offset * 1000);
        chain.push(`adelay=${ms}|${ms}`);
      }
      const label = `[s${sfxCounter++}]`;
      filters.push(
        chain.length
          ? `${branchLabels[b]}${chain.join(',')}${label}`
          : `${branchLabels[b]}anull${label}`,
      );
      mixLabels.push(label);
    }
  }

  filters.push(
    `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95:level=disabled${masterChain}[aout]`,
  );
  return {
    hasAudio: true,
    inputs,
    filterArgs: ['-filter_complex', filters.join(';')],
    mapArgs: ['-map', '[aout]', '-c:a', 'aac', '-b:a', bitrate],
  };
}
