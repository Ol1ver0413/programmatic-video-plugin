// Deterministic visual impact, motion feel, and particle primitives for Canvas 2D.
// Colors, sizes and timings are always caller-configurable to match the lyrics and mood.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function springValue(age, { stiffness = 260, damping = 18 } = {}) {
  if (!Number.isFinite(age) || age <= 0) return 0;
  const k = Math.max(1, Number.isFinite(stiffness) ? stiffness : 260);
  const c = Math.max(0.01, Number.isFinite(damping) ? damping : 18);
  const omega = Math.sqrt(k);
  const zeta = c / (2 * omega);
  if (zeta < 1) {
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    return (
      1 -
      Math.exp(-zeta * omega * age) *
        (Math.cos(wd * age) + ((zeta * omega) / wd) * Math.sin(wd * age))
    );
  }
  if (zeta > 1) {
    const root = Math.sqrt(zeta * zeta - 1);
    const r1 = -omega * (zeta - root);
    const r2 = -omega * (zeta + root);
    return 1 - (r2 * Math.exp(r1 * age) - r1 * Math.exp(r2 * age)) / (r2 - r1);
  }
  return 1 - Math.exp(-omega * age) * (1 + omega * age);
}

export function popScale(age, { duration = 0.24, from = 0.4, overshoot = 1.18 } = {}) {
  if (!Number.isFinite(age) || age < 0) return 0;
  if (!Number.isFinite(duration) || duration <= 0 || age >= duration) return 1;
  const p = clamp(age / duration);
  if (p < 0.65) {
    const k = p / 0.65;
    return from + (overshoot - from) * (1 - (1 - k) ** 3);
  }
  const k = (p - 0.65) / 0.35;
  return overshoot + (1 - overshoot) * (k * k * (3 - 2 * k));
}

export function squashStretch(age, { duration = 0.22, amount = 0.22 } = {}) {
  if (
    !Number.isFinite(age) ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    age < 0 ||
    age >= duration
  )
    return { scaleX: 1, scaleY: 1 };
  const p = clamp(age / duration);
  const wave = Math.sin(p * Math.PI * 1.5) * (1 - p);
  return { scaleX: 1 + wave * amount, scaleY: 1 - wave * amount };
}

export function beatPulse(time, beats = [], { decay = 0.16, strength = 1 } = {}) {
  if (
    !Number.isFinite(time) ||
    !Array.isArray(beats) ||
    !beats.length ||
    !Number.isFinite(decay) ||
    decay <= 0
  )
    return 0;
  let peak = 0;
  for (const beat of beats) {
    const at = typeof beat === 'number' ? beat : beat?.time;
    const weight = typeof beat === 'number' ? 1 : (beat?.strength ?? 1);
    if (!Number.isFinite(at)) continue;
    const age = time - at;
    if (age >= 0 && age < decay) {
      const value = (1 - age / decay) ** 2 * weight * strength;
      if (value > peak) peak = value;
    }
  }
  return clamp(peak, 0, 2);
}

export function hitStopTime(local, impactAt, freezeDuration = 0.06) {
  if (
    !Number.isFinite(local) ||
    !Number.isFinite(impactAt) ||
    freezeDuration <= 0 ||
    local < impactAt
  )
    return local;
  if (local < impactAt + freezeDuration) return impactAt;
  return local - freezeDuration;
}

export function shakeOffset(
  age,
  { duration = 0.25, amplitude = 12, frequency = 48, seed = 1 } = {},
) {
  if (
    !Number.isFinite(age) ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    age < 0 ||
    age >= duration
  )
    return { x: 0, y: 0 };
  const decay = (1 - age / duration) ** 2;
  const step = Math.floor(age * frequency);
  return {
    x: (hash(seed * 31 + step * 7.3) * 2 - 1) * amplitude * decay,
    y: (hash(seed * 53 + step * 11.7) * 2 - 1) * amplitude * decay,
  };
}

export function knockbackTransform(
  age,
  {
    duration = 0.65,
    from = [0, 0],
    to = [240, -20],
    arcHeight = 120,
    spin = 4.5,
    startScale = 1,
    endScale = 0.2,
    fadeOut = false,
  } = {},
) {
  if (!Number.isFinite(age) || age <= 0) {
    return { x: from[0], y: from[1], scale: startScale, rotation: 0, alpha: 1, progress: 0 };
  }
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 1e-6;
  const p = clamp(age / safeDuration);
  const easeOut = 1 - (1 - p) ** 2;
  return {
    x: from[0] + (to[0] - from[0]) * easeOut,
    y: from[1] + (to[1] - from[1]) * easeOut - Math.sin(p * Math.PI) * arcHeight,
    scale: startScale + (endScale - startScale) * easeOut,
    rotation: spin * p,
    alpha: fadeOut ? clamp(1 - Math.max(0, (p - 0.6) / 0.4)) : 1,
    progress: p,
  };
}

export function shockwaveRing(
  ctx,
  x,
  y,
  age,
  {
    duration = 0.38,
    minRadius = 18,
    maxRadius = 190,
    rings = 2,
    color = '#ffffff',
    lineWidth = 4,
    alpha = 0.85,
    aspectY = 1,
  } = {},
) {
  if (
    !Number.isFinite(age) ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    age < 0 ||
    age > duration
  )
    return;
  const baseAlpha = ctx.globalAlpha;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, Math.max(0.05, aspectY));
  for (let i = 0; i < rings; i++) {
    const delay = i * duration * 0.14;
    const localAge = age - delay;
    const span = duration - delay;
    if (localAge < 0 || span <= 0) continue;
    const p = clamp(localAge / span);
    const radius = Math.max(0.5, minRadius + (maxRadius - minRadius) * (1 - (1 - p) ** 3));
    ctx.globalAlpha = baseAlpha * alpha * (1 - p) * (i === 0 ? 1 : 0.65);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, lineWidth * (1 - p * 0.6));
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function pixelSparkles(
  ctx,
  x,
  y,
  age,
  {
    duration = 0.5,
    count = 14,
    spread = 150,
    size = 8,
    colors = ['#ffffff', '#e6e6e6'],
    seed = 7,
    gravity = 90,
  } = {},
) {
  if (
    !Number.isFinite(age) ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    age < 0 ||
    age > duration
  )
    return;
  const p = clamp(age / duration);
  const baseAlpha = ctx.globalAlpha;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const angle = hash(seed + i * 3.1) * Math.PI * 2;
    const dist = spread * (0.35 + hash(seed + i * 7.7) * 0.65) * (1 - (1 - p) ** 2.5);
    const px = Math.floor(x + Math.cos(angle) * dist);
    const py = Math.floor(y + Math.sin(angle) * dist + gravity * p * p);
    const s = Math.max(2, Math.floor(size * (0.5 + hash(seed + i * 13.3) * 0.7) * (1 - p * 0.65)));
    ctx.globalAlpha = baseAlpha * clamp((1 - p) * 1.25);
    ctx.fillStyle = colors[i % colors.length];
    if (i % 2 === 0) {
      const arm = Math.max(1, Math.floor(s / 3));
      const halfArm = Math.floor(arm / 2);
      ctx.fillRect(px - s, py - halfArm, s * 2, arm);
      ctx.fillRect(px - halfArm, py - s, arm, s * 2);
    } else {
      const half = Math.floor(s / 2);
      ctx.fillRect(px - half, py - half, s, s);
    }
  }
  ctx.restore();
}

export function drawTrailArc(
  ctx,
  x,
  y,
  radius,
  progress,
  {
    startAngle = -Math.PI / 2,
    sweep = Math.PI * 2,
    color = '#ffffff',
    glowColor = '#ffffff',
    lineWidth = 8,
    glowWidth = 18,
    alpha = 1,
    aspectY = 1,
  } = {},
) {
  if (!Number.isFinite(progress) || !Number.isFinite(radius) || radius <= 0) return null;
  const p = clamp(progress);
  if (p <= 0) return null;
  const endAngle = startAngle + sweep * p;
  const baseAlpha = ctx.globalAlpha;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, Math.max(0.05, aspectY));
  ctx.lineCap = 'round';
  ctx.globalAlpha = baseAlpha * alpha * 0.35;
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = glowWidth;
  ctx.beginPath();
  ctx.arc(0, 0, radius, startAngle, endAngle, sweep < 0);
  ctx.stroke();
  ctx.globalAlpha = baseAlpha * alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(0, 0, radius, startAngle, endAngle, sweep < 0);
  ctx.stroke();
  ctx.restore();
  return {
    x: x + Math.cos(endAngle) * radius,
    y: y + Math.sin(endAngle) * radius * aspectY,
    angle: endAngle,
  };
}

export function confettiBurst(
  ctx,
  x,
  y,
  age,
  {
    duration = 2.4,
    count = 42,
    spreadX = 520,
    spreadY = 260,
    gravity = 320,
    colors = ['#ff5a79', '#ffd166', '#4cc9f0', '#80ed99', '#ffffff'],
    size = 10,
    seed = 19,
  } = {},
) {
  if (
    !Number.isFinite(age) ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    age < 0 ||
    age > duration
  )
    return;
  const p = clamp(age / duration);
  const baseAlpha = ctx.globalAlpha;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const vx = (hash(seed + i * 5.3) * 2 - 1) * spreadX;
    const vy = -(0.4 + hash(seed + i * 9.7) * 0.9) * spreadY;
    const px = x + vx * age * (1 - p * 0.25);
    const py = y + vy * age + 0.5 * gravity * age * age;
    const spin = (hash(seed + i * 17.1) * 10 - 5) * age;
    const w = size * (0.7 + hash(seed + i * 2.9) * 0.6);
    const h = w * (0.4 + 0.5 * Math.abs(Math.cos(spin * 2)));
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(spin);
    ctx.globalAlpha = baseAlpha * clamp((1 - Math.max(0, (p - 0.72) / 0.28)) * 0.95);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.restore();
}

export function speedLines(
  ctx,
  width,
  height,
  time,
  {
    count = 28,
    innerRadius = 0.36,
    color = '#ffffff',
    alpha = 0.28,
    maxSpreadAngle = 0.028,
    fps = 12,
    seed = 3,
  } = {},
) {
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.hypot(cx, cy) * 1.08;
  const inner = Math.min(width, height) * innerRadius;
  const tick = Math.floor(Math.max(0, Number.isFinite(time) ? time : 0) * fps);
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha *= clamp(alpha);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (hash(seed + tick * 13 + i) - 0.5) * 0.08;
    const start = inner * (0.8 + hash(seed + tick * 7 + i * 3) * 0.44);
    const halfSpread = maxSpreadAngle * (0.45 + hash(seed + tick * 19 + i * 5) * 0.7);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * start, cy + Math.sin(a) * start);
    ctx.lineTo(cx + Math.cos(a - halfSpread) * outer, cy + Math.sin(a - halfSpread) * outer);
    ctx.lineTo(cx + Math.cos(a + halfSpread) * outer, cy + Math.sin(a + halfSpread) * outer);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function flashOverlay(
  ctx,
  width,
  height,
  age,
  { duration = 0.14, color = '#ffffff', maxAlpha = 0.7 } = {},
) {
  if (
    !Number.isFinite(age) ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    age < 0 ||
    age >= duration
  )
    return;
  ctx.save();
  ctx.globalAlpha *= maxAlpha * (1 - clamp(age / duration));
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function latestHitInfo(time, list) {
  if (!Array.isArray(list) || !list.length) return { index: -1, age: Infinity, weight: 1 };
  let index = -1;
  let latest = -Infinity;
  let weight = 1;
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const at = typeof item === 'number' ? item : item?.time;
    if (!Number.isFinite(at) || at > time) continue;
    if (at >= latest) {
      latest = at;
      index = i;
      weight = typeof item === 'number' ? 1 : (item?.strength ?? 1);
    }
  }
  return { index, age: index >= 0 ? time - latest : Infinity, weight };
}

// One-line head-nod groove physics driven by beats.json (band-split kicks + snares, or beats fallback).
export function beatBounce(
  time,
  beatsData = null,
  {
    kickDecay = 0.14,
    snareDecay = 0.16,
    zoomAmount = 0.048,
    tiltAngle = 0.032,
    bouncePx = 10,
    fallbackBpm = 0,
  } = {},
) {
  if (!Number.isFinite(time) || time < 0) {
    return { zoom: 1, kick: 0, snare: 0, tilt: 0, bounce: 0, step: -1 };
  }
  const kicks = Array.isArray(beatsData)
    ? beatsData
    : Array.isArray(beatsData?.kicks) && beatsData.kicks.length
      ? beatsData.kicks
      : Array.isArray(beatsData?.beats)
        ? beatsData.beats
        : [];
  const snares =
    !Array.isArray(beatsData) && Array.isArray(beatsData?.snares) && beatsData.snares.length
      ? beatsData.snares
      : kicks.filter((_, idx) => idx % 2 === 1);

  let kick = 0;
  let snare = 0;
  let step = -1;

  if (kicks.length) {
    const kInfo = latestHitInfo(time, kicks);
    if (kInfo.age >= 0 && kInfo.age < kickDecay && kickDecay > 0) {
      kick = clamp((1 - kInfo.age / kickDecay) ** 2 * kInfo.weight, 0, 1.5);
    }
    const sInfo = latestHitInfo(time, snares);
    step = sInfo.index;
    if (sInfo.age >= 0 && sInfo.age < snareDecay && snareDecay > 0) {
      snare = clamp((1 - sInfo.age / snareDecay) ** 2 * sInfo.weight, 0, 1.5);
    }
  } else if (Number.isFinite(fallbackBpm) && fallbackBpm > 0) {
    const period = 60 / fallbackBpm;
    const beatIndex = Math.floor(time / period);
    const beatAge = time - beatIndex * period;
    if (beatAge < kickDecay && kickDecay > 0) kick = (1 - beatAge / kickDecay) ** 2;
    if (beatIndex % 2 === 1 && beatAge < snareDecay && snareDecay > 0) {
      snare = (1 - beatAge / snareDecay) ** 2;
    }
    step = Math.floor(beatIndex / 2);
  }

  const sign = step % 2 === 0 ? 1 : -1;
  return {
    zoom: 1 + kick * zoomAmount,
    kick,
    snare,
    tilt: sign * snare * tiltAngle,
    bounce: -kick * bouncePx,
    step,
  };
}

// Anime/comic glowing eye flare with sweeping light trail.
export function drawEyeGlow(
  ctx,
  x,
  y,
  {
    color = '#22ff88',
    coreColor = '#ffffff',
    radius = 18,
    intensity = 1,
    angle = -0.18,
    trailLength = 54,
    alpha = 1,
  } = {},
) {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(radius) ||
    radius <= 0 ||
    !Number.isFinite(intensity) ||
    intensity <= 0
  ) {
    return;
  }
  const power = clamp(intensity, 0, 2);
  const baseAlpha = ctx.globalAlpha * clamp(alpha);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Number.isFinite(angle) ? angle : 0);

  if (trailLength > 0) {
    ctx.globalAlpha = baseAlpha * 0.42 * clamp(power);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.34);
    ctx.lineTo(trailLength * power, 0);
    ctx.lineTo(0, radius * 0.34);
    ctx.closePath();
    ctx.fill();
  }

  const haloRadius = radius * (1.35 + power * 0.45);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, haloRadius);
  grad.addColorStop(0, coreColor);
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = baseAlpha * 0.85 * clamp(power);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  const armX = radius * 1.9 * power;
  const armY = radius * 0.95 * power;
  const thickness = Math.max(2, radius * 0.22);
  ctx.globalAlpha = baseAlpha * clamp(power);
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.moveTo(-armX, 0);
  ctx.lineTo(0, -thickness);
  ctx.lineTo(armX, 0);
  ctx.lineTo(0, thickness);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -armY);
  ctx.lineTo(thickness * 0.8, 0);
  ctx.lineTo(0, armY);
  ctx.lineTo(-thickness * 0.8, 0);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2, radius * 0.32), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Slanted 2-panel or 3-panel comic split-screen layout with crisp ink + accent gutters.
export function drawSplitPanels(
  ctx,
  width,
  height,
  panels = [],
  {
    slant = 48,
    borderColor = '#111111',
    accentColor = '#ffe600',
    borderWidth = 8,
    accentWidth = 3,
    padding = 0,
  } = {},
) {
  if (!Array.isArray(panels) || !panels.length || width <= 0 || height <= 0) return;
  const count = panels.length;
  const left = padding;
  const top = padding;
  const right = width - padding;
  const bottom = height - padding;
  const innerW = Math.max(1, right - left);
  const innerH = Math.max(1, bottom - top);
  const halfSlant = Number.isFinite(slant) ? slant / 2 : 0;

  const dividers = [];
  for (let i = 1; i < count; i++) {
    const midX = left + (innerW * i) / count;
    dividers.push({ topX: midX + halfSlant, botX: midX - halfSlant });
  }

  for (let i = 0; i < count; i++) {
    const x0Top = i === 0 ? left : dividers[i - 1].topX;
    const x0Bot = i === 0 ? left : dividers[i - 1].botX;
    const x1Top = i === count - 1 ? right : dividers[i].topX;
    const x1Bot = i === count - 1 ? right : dividers[i].botX;
    const minX = Math.min(x0Top, x0Bot);
    const maxX = Math.max(x1Top, x1Bot);
    const bounds = {
      index: i,
      x: minX,
      y: top,
      width: maxX - minX,
      height: innerH,
      centerX: (x0Top + x0Bot + x1Top + x1Bot) / 4,
      centerY: top + innerH / 2,
    };
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x0Top, top);
    ctx.lineTo(x1Top, top);
    ctx.lineTo(x1Bot, bottom);
    ctx.lineTo(x0Bot, bottom);
    ctx.closePath();
    if (typeof ctx.clip === 'function') ctx.clip();
    if (typeof panels[i] === 'function') panels[i](ctx, bounds);
    ctx.restore();
  }

  if (dividers.length && borderWidth > 0) {
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    for (const div of dividers) {
      ctx.beginPath();
      ctx.moveTo(div.topX, top - borderWidth);
      ctx.lineTo(div.botX, bottom + borderWidth);
      ctx.stroke();
    }
    if (accentColor && accentWidth > 0) {
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = accentWidth;
      for (const div of dividers) {
        ctx.beginPath();
        ctx.moveTo(div.topX, top - borderWidth);
        ctx.lineTo(div.botX, bottom + borderWidth);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
