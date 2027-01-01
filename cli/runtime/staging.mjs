// Shot staging, hybrid HD crisp-sprite drawing, transitions, and beat-synced motion.
import { beatPulse, popScale } from './juice.mjs';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function drawBackdrop(
  ctx,
  image,
  width,
  height,
  { zoom = 1, offsetX = 0, offsetY = 0, pixelArt = true, tint = null, vignette = 0 } = {},
) {
  if (!image || !(image.width > 0 && image.height > 0)) return;
  const scale = Math.max(width / image.width, height / image.height) * zoom;
  const dw = image.width * scale;
  const dh = image.height * scale;
  const dx = (width - dw) / 2 + offsetX;
  const dy = (height - dh) / 2 + offsetY;
  ctx.save();
  ctx.imageSmoothingEnabled = !pixelArt;
  ctx.drawImage(image, dx, dy, dw, dh);
  if (tint) {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, width, height);
  }
  if (vignette > 0) {
    const grad = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.3,
      width / 2,
      height / 2,
      Math.hypot(width, height) * 0.55,
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${clamp(vignette)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

export function drawCrispSprite(
  ctx,
  image,
  {
    x,
    y,
    height,
    width,
    anchor = 'bottom-center',
    flip = false,
    rotation = 0,
    scaleX = 1,
    scaleY = 1,
    alpha = 1,
    pixelArt = true,
    shadow = false,
  } = {},
) {
  if (!image || !(image.width > 0 && image.height > 0)) return null;
  const baseScale = height ? height / image.height : width ? width / image.width : 1;
  const dw = image.width * baseScale;
  const dh = image.height * baseScale;
  const [ax, ay] = Array.isArray(anchor)
    ? anchor
    : anchor === 'center'
      ? [0.5, 0.5]
      : anchor === 'top-center'
        ? [0.5, 0]
        : [0.5, 1];
  const a = clamp(alpha);
  ctx.save();
  ctx.globalAlpha *= a;
  if (shadow && a > 0) {
    const shadowY = y + (1 - ay) * dh * Math.abs(scaleY);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(
      x,
      shadowY,
      dw * 0.34 * Math.abs(scaleX),
      Math.max(6, dh * 0.05),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale((flip ? -1 : 1) * scaleX, scaleY);
  ctx.imageSmoothingEnabled = !pixelArt;
  ctx.drawImage(image, -dw * ax, -dh * ay, dw, dh);
  ctx.restore();
  return { x, y, width: dw * Math.abs(scaleX), height: dh * Math.abs(scaleY) };
}

export function stagePopIn(
  age,
  { from = 'bottom', distance = 220, duration = 0.24, overshoot = 1.12 } = {},
) {
  const hiddenOffset = {
    offsetX: from === 'left' ? -distance : from === 'right' ? distance : 0,
    offsetY: from === 'bottom' ? distance : from === 'top' ? -distance : 0,
  };
  if (!Number.isFinite(age) || age < 0) return { ...hiddenOffset, scale: 0, visible: false };
  const s = popScale(age, { duration, from: 0.65, overshoot });
  const p = clamp(age / Math.max(1e-6, duration));
  const remain = (1 - (1 - (1 - p) ** 3)) * distance;
  return {
    offsetX: from === 'left' ? -remain : from === 'right' ? remain : 0,
    offsetY: from === 'bottom' ? remain : from === 'top' ? -remain : 0,
    scale: s,
    visible: true,
  };
}

export function beatScale(
  time,
  beats = [],
  { amount = 0.04, bobY = 5, decay = 0.16, fallbackBpm = 0 } = {},
) {
  let pulse = beatPulse(time, beats, { decay });
  if (!beats?.length && fallbackBpm > 0 && Number.isFinite(time)) {
    const period = 60 / fallbackBpm;
    const phase = ((time % period) + period) % period;
    pulse = phase < decay ? (1 - phase / decay) ** 2 : 0;
  }
  return {
    scaleX: 1 + pulse * amount,
    scaleY: 1 + pulse * amount * 0.85,
    offsetY: -pulse * bobY,
    pulse,
  };
}

export function sceneTransition(
  ctx,
  width,
  height,
  progress,
  type = 'wipe-left',
  { color = '#111111', blinds = 8 } = {},
) {
  if (!Number.isFinite(progress)) return;
  const p = clamp(progress);
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.fillStyle = color;
  if (type === 'wipe-left') {
    const edge = width * (1 - p);
    ctx.fillRect(0, 0, edge, height);
  } else if (type === 'wipe-right') {
    const edge = width * p;
    ctx.fillRect(edge, 0, width - edge, height);
  } else if (type === 'flash') {
    ctx.globalAlpha *= 1 - p;
    ctx.fillRect(0, 0, width, height);
  } else if (type === 'blinds') {
    const band = height / Math.max(1, blinds);
    for (let i = 0; i < blinds; i++) {
      ctx.fillRect(0, i * band, width, band * (1 - p));
    }
  } else if (type === 'iris') {
    const maxR = Math.hypot(width / 2, height / 2);
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.arc(width / 2, height / 2, maxR * p, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
  }
  ctx.restore();
}
