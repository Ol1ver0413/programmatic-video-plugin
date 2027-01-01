import { drawScene } from './scenes.js';
import {
  clamp,
  cameraAt,
  withCamera,
  sceneClock,
  createTheme,
  wrapLines,
  drawFloatingCaption,
} from './drawing.js';

const canvas = document.querySelector('#film'),
  screen = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
const audio = document.querySelector('audio'),
  play = document.querySelector('#play'),
  scrub = document.querySelector('#scrub'),
  status = document.querySelector('#status');
const renderMode = new URLSearchParams(location.search).has('render');
const resourceUrl = (file) => file.split(/[\\/]/).map(encodeURIComponent).join('/');

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to load ${url} (${response.status})`);
  return response.json();
}

try {
  const project = await fetchJson('project.json');
  const upscaledPixelArt =
    project.pixelArt !== false &&
    project.logicalWidth < project.width &&
    project.logicalHeight < project.height;
  canvas.style.imageRendering = upscaledPixelArt ? 'pixelated' : 'auto';
  const captions = project.captions ? await fetchJson(resourceUrl(project.captions)) : [];
  const rawBeats = project.beats ? await fetchJson(resourceUrl(project.beats)) : null;
  const beats = Array.isArray(rawBeats) ? rawBeats : (rawBeats?.beats ?? []);
  const theme = createTheme(project.theme ?? {});
  const hasAudio = Boolean(project.audio);
  canvas.width = project.width;
  canvas.height = project.height;
  scrub.max = project.duration;
  if (hasAudio) audio.src = resourceUrl(project.audio);
  document.querySelector('#title').textContent = project.title;
  if (project.font) {
    const font = new FontFace('Pixel', `url("${resourceUrl(project.font)}")`);
    document.fonts.add(await font.load());
    await document.fonts.ready;
  }
  const assets = Object.fromEntries(
    await Promise.all(
      Object.entries(project.assets || {}).map(async ([key, url]) => [
        key,
        await new Promise((resolve, reject) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => reject(new Error(`Cannot load ${url}`));
          im.src = resourceUrl(url);
        }),
      ]),
    ),
  );

  // Skip redundant offscreen canvas blit when logical size matches output size.
  const direct = project.logicalWidth === project.width && project.logicalHeight === project.height;
  const world = direct ? canvas : document.createElement('canvas');
  if (!direct) {
    world.width = project.logicalWidth;
    world.height = project.logicalHeight;
  }
  const ctx = direct ? screen : world.getContext('2d', { alpha: false, willReadFrequently: true }),
    w = world.width,
    h = world.height,
    band = Math.round(h * 0.14);
  const captionStyle = project.captionStyle ?? (h >= 360 ? 'floating' : 'bar');

  // Web Audio multi-track SFX live playback in preview mode (skipped in headless render mode).
  const sfxCues = Array.isArray(project.sfx) ? project.sfx : [];
  let audioCtx = null;
  const sfxBuffers = new Map();
  let activeSfxNodes = [];
  async function ensureSfxLoaded() {
    if (renderMode || !sfxCues.length) return;
    if (!audioCtx && typeof AudioContext !== 'undefined') audioCtx = new AudioContext();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    const uniqueFiles = [...new Set(sfxCues.map((cue) => cue.file).filter(Boolean))];
    await Promise.all(
      uniqueFiles.map(async (file) => {
        if (sfxBuffers.has(file)) return;
        try {
          const res = await fetch(resourceUrl(file));
          if (!res.ok) return;
          const decoded = await audioCtx.decodeAudioData(await res.arrayBuffer());
          sfxBuffers.set(file, decoded);
        } catch {
          /* Ignore unreadable preview SFX; FFmpeg render validates separately. */
        }
      }),
    );
  }
  function stopSfx() {
    for (const node of activeSfxNodes) {
      try {
        node.stop();
      } catch {
        /* Already stopped. */
      }
    }
    activeSfxNodes = [];
  }
  function scheduleSfx(fromTime, rate = 1) {
    stopSfx();
    if (renderMode || !audioCtx || !sfxCues.length) return;
    const now = audioCtx.currentTime;
    for (const cue of sfxCues) {
      const buffer = sfxBuffers.get(cue.file);
      if (!buffer) continue;
      const cueDuration = cue.duration ?? buffer.duration;
      if (cue.time + cueDuration <= fromTime) continue;
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      const gain = audioCtx.createGain();
      gain.gain.value = cue.volume ?? 1;
      source.connect(gain).connect(audioCtx.destination);
      if (cue.time >= fromTime) {
        const delay = (cue.time - fromTime) / rate;
        if (cue.duration != null) source.start(now + delay, 0, cue.duration);
        else source.start(now + delay);
      } else {
        const offset = fromTime - cue.time;
        const remain = Math.max(0.001, cueDuration - offset);
        source.start(now, offset, remain);
      }
      activeSfxNodes.push(source);
    }
  }

  let playbackRate = 1;
  let loopSceneId = null;

  function render(seconds) {
    const t = clamp(seconds, 0, Math.max(0, project.duration - 1e-7));
    const scene = project.scenes.find((s) => t >= s.start && t < s.end);
    if (!scene) throw new Error(`No scene at ${t}`);
    ctx.save();
    ctx.imageSmoothingEnabled = !upscaledPixelArt;
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, w, h);
    const clock = sceneClock(scene, t);
    const draw = () =>
      drawScene({
        ctx,
        scene,
        time: t,
        local: clock.local,
        progress: clock.progress,
        width: w,
        height: h,
        assets,
        beats,
        theme,
      });
    if (scene.params?.camera)
      withCamera(
        ctx,
        cameraAt(clock.local, scene.params.camera, { width: w, height: h }),
        { width: w, height: h },
        draw,
      );
    else draw();
    ctx.restore();
    const cue =
      project.burnCaptions === false ? undefined : captions.find((c) => t >= c.start && t < c.end);
    if (cue) {
      if (captionStyle === 'floating') {
        drawFloatingCaption(ctx, cue.text, w, h, {
          textColor: theme.captionText,
          pillColor: theme.captionBg,
          ...(project.captionTheme ?? {}),
        });
      } else {
        ctx.fillStyle = '#080e19';
        ctx.fillRect(0, h - band, w, band);
        ctx.fillStyle = '#796b50';
        ctx.fillRect(0, h - band, w, 1);
        ctx.save();
        let lines,
          size = Math.max(8, Math.round(h / 15));
        do {
          ctx.font = `${size}px Pixel,monospace`;
          lines = wrapLines(ctx, cue.text, w - 16);
          if (lines.length <= 2) break;
          size--;
        } while (size >= 8);
        if (lines.length > 2) {
          ctx.restore();
          throw new Error(`Caption too long to fit: ${cue.text}`);
        }
        ctx.fillStyle = '#eee1bd';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const yy = h - band + (band - lines.length * size) / 2;
        lines.forEach((text, i) => ctx.fillText(text, w / 2, yy + i * size));
        ctx.restore();
      }
    }
    if (!direct) {
      screen.imageSmoothingEnabled = !upscaledPixelArt;
      screen.drawImage(world, 0, 0, canvas.width, canvas.height);
    }
    if (!renderMode) {
      scrub.value = t;
      const frameNo = Math.floor(t * project.fps);
      document.querySelector('#time').textContent =
        `${t.toFixed(2)} / ${project.duration.toFixed(2)}s · F${String(frameNo).padStart(4, '0')}`;
      window.dispatchEvent(new CustomEvent('pv:frame', { detail: { time: t, scene: scene.id } }));
    }
    return { time: t, scene: scene.id, caption: cue?.text || '' };
  }

  let position = 0,
    playing = false,
    lastTick = performance.now();

  function seekTo(seconds) {
    const next = clamp(seconds, 0, project.duration);
    position = next;
    lastTick = performance.now();
    if (hasAudio) audio.currentTime = next;
    if ((hasAudio && !audio.paused) || (!hasAudio && playing)) scheduleSfx(next, playbackRate);
    else stopSfx();
    return render(next);
  }

  function pausePlayback() {
    if (hasAudio) {
      if (!audio.paused) audio.pause();
    } else if (playing) {
      playing = false;
      play.textContent = '播放';
    }
    stopSfx();
  }

  play.onclick = async () => {
    await ensureSfxLoaded();
    if (hasAudio) {
      if (audio.paused) {
        if (audio.currentTime >= project.duration - 0.01) audio.currentTime = 0;
        audio.playbackRate = playbackRate;
        await audio.play();
        scheduleSfx(audio.currentTime, playbackRate);
      } else {
        audio.pause();
        stopSfx();
      }
    } else {
      if (position >= project.duration - 0.01) position = 0;
      playing = !playing;
      lastTick = performance.now();
      play.textContent = playing ? '暂停' : '播放';
      if (playing) scheduleSfx(position, playbackRate);
      else stopSfx();
    }
  };
  audio.onplay = () => (play.textContent = '暂停');
  audio.onpause = () => {
    play.textContent = '播放';
    stopSfx();
  };
  audio.onended = () => {
    stopSfx();
    render(project.duration);
    play.textContent = '播放';
  };
  scrub.oninput = () => seekTo(Number(scrub.value));

  function tick() {
    const now = performance.now();
    if (hasAudio && !audio.paused) {
      if (loopSceneId) {
        const active = project.scenes.find((s) => s.id === loopSceneId);
        if (active && audio.currentTime >= active.end - 0.015) {
          audio.currentTime = active.start;
          scheduleSfx(active.start, playbackRate);
        }
      }
      // An equal-length track must end naturally; pausing here suppresses `ended`.
      if (audio.currentTime >= project.duration && audio.duration > project.duration + 0.05)
        audio.pause();
      render(audio.currentTime);
    } else if (!hasAudio && playing) {
      position = Math.min(project.duration, position + ((now - lastTick) / 1000) * playbackRate);
      if (loopSceneId) {
        const active = project.scenes.find((s) => s.id === loopSceneId);
        if (active && position >= active.end - 0.015) {
          position = active.start;
          scheduleSfx(active.start, playbackRate);
        }
      }
      if (position >= project.duration) {
        playing = false;
        stopSfx();
        play.textContent = '播放';
      }
      render(position);
    }
    lastTick = now;
    requestAnimationFrame(tick);
  }

  window.__render = render;
  window.__sendRawFrame = async (seconds, uploadUrl, native = false) => {
    render(seconds);
    const targetCanvas = native && window.__frameCanvas ? window.__frameCanvas : canvas;
    const targetCtx = targetCanvas === world ? ctx : screen;
    const rgba = targetCtx.getImageData(0, 0, targetCanvas.width, targetCanvas.height).data;
    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: rgba,
    });
    if (!res.ok) throw new Error(`Frame upload failed (${res.status})`);
  };
  window.__frameCanvas = world;
  window.__project = project;
  window.__captions = captions;
  window.__beats = beats;
  window.__playback = {
    get playing() {
      return hasAudio ? !audio.paused : playing;
    },
    get time() {
      return hasAudio ? audio.currentTime : position;
    },
  };
  window.__studio = {
    seek: seekTo,
    pause: pausePlayback,
    togglePlay: () => play.click(),
    setRate: (rate) => {
      playbackRate = rate;
      if (hasAudio) audio.playbackRate = rate;
      if (window.__playback.playing) scheduleSfx(window.__playback.time, playbackRate);
    },
    getRate: () => playbackRate,
    setLoopScene: (id) => {
      loopSceneId = id;
    },
    getLoopScene: () => loopSceneId,
  };
  render(0);
  window.__ready = true;
  status.textContent = '';
  if (!renderMode) tick();
} catch (error) {
  window.__error = error.message;
  status.textContent = error.message;
  console.error(error);
}
