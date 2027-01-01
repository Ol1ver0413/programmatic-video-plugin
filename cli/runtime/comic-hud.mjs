// Crisp comic bubbles, game HUD elements, tags, and floating captions for Canvas 2D.
// Defaults are neutral high-contrast; pass per-song theme tokens driven by the lyrics and mood.
import { popScale } from './juice.mjs';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const SANS = '"PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif';

export function createTheme(overrides = {}) {
  return {
    bg: '#141418',
    surface: '#ffffff',
    ink: '#111111',
    accent: '#ffffff',
    accentText: '#111111',
    danger: '#e63946',
    captionBg: 'rgba(14, 14, 18, 0.82)',
    captionText: '#f8f8f5',
    font: SANS,
    ...overrides,
  };
}

function parseFontSize(font, fallback = 28) {
  const match = /(\d+(?:\.\d+)?)px/i.exec(font);
  return match ? Number(match[1]) : fallback;
}

export function drawRoundedBox(ctx, x, y, w, h, radius = 10) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of String(text).split('\n')) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }
    let row = '';
    for (const token of paragraph.split(/(\s+)/).filter(Boolean)) {
      if (!row && /^\s+$/.test(token)) continue;
      if (ctx.measureText(row + token).width <= maxWidth) {
        row += token;
        continue;
      }
      if (row.trim()) {
        lines.push(row.trim());
        row = '';
      }
      if (/^\s+$/.test(token)) continue;
      if (ctx.measureText(token).width <= maxWidth) {
        row = token;
        continue;
      }
      for (const ch of token) {
        if (ctx.measureText(row + ch).width > maxWidth && row) {
          lines.push(row);
          row = '';
        }
        row += ch;
      }
    }
    if (row.trim()) lines.push(row.trim());
  }
  return lines.length ? lines : [''];
}

export function drawSpeechBubble(
  ctx,
  text,
  {
    x,
    y,
    age = 1,
    font = `800 28px ${SANS}`,
    fill = '#ffffff',
    stroke = '#111111',
    textColor = '#111111',
    borderWidth = 4,
    shadowOffset = 5,
    shadowColor = 'rgba(0, 0, 0, 0.35)',
    paddingX = 20,
    paddingY = 12,
    radius = 10,
    tail = 'bottom-left',
    tailSize = 14,
    maxWidth = 360,
    phases,
    time,
  } = {},
) {
  let activeText = text;
  let activeAge = age;
  let activeFill = fill;
  let activeTextColor = textColor;
  if (Array.isArray(phases) && phases.length && Number.isFinite(time)) {
    const matched = phases.findLast((item) => time >= item.at);
    if (!matched) return;
    activeText = matched.text ?? text;
    activeAge = time - matched.at;
    activeFill = matched.fill ?? fill;
    activeTextColor = matched.textColor ?? textColor;
  }
  const scale = popScale(activeAge, { duration: 0.2, from: 0.35, overshoot: 1.14 });
  if (scale <= 0) return;

  ctx.save();
  ctx.font = font;
  const lines = wrapLines(ctx, activeText, maxWidth);
  const lineHeight = Math.round(parseFontSize(font, 28) * 1.25);
  const textWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
  const w = Math.ceil(textWidth + paddingX * 2);
  const h = Math.ceil(lines.length * lineHeight + paddingY * 2);

  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bx = -w / 2;
  const by = -h / 2;

  if (shadowOffset > 0) {
    ctx.fillStyle = shadowColor;
    drawRoundedBox(ctx, bx + shadowOffset, by + shadowOffset, w, h, radius);
    ctx.fill();
  }

  ctx.fillStyle = activeFill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = borderWidth;
  ctx.lineJoin = 'round';
  drawRoundedBox(ctx, bx, by, w, h, radius);
  ctx.fill();
  ctx.stroke();

  if (tail && tail !== 'none') {
    const inset = borderWidth * 0.65;
    let p1, tip, p2;
    if (tail === 'bottom-left') {
      const a = bx + Math.min(26, w * 0.26);
      const b = bx + Math.min(46, w * 0.44);
      p1 = [a, by + h - inset];
      tip = [bx + Math.min(14, w * 0.16), by + h + tailSize];
      p2 = [b, by + h - inset];
    } else if (tail === 'bottom-right') {
      const a = bx + w - Math.min(46, w * 0.44);
      const b = bx + w - Math.min(26, w * 0.26);
      p1 = [a, by + h - inset];
      tip = [bx + w - Math.min(14, w * 0.16), by + h + tailSize];
      p2 = [b, by + h - inset];
    } else if (tail === 'bottom') {
      p1 = [-tailSize * 0.6, by + h - inset];
      tip = [0, by + h + tailSize];
      p2 = [tailSize * 0.6, by + h - inset];
    } else if (tail === 'left') {
      p1 = [bx + inset, -tailSize * 0.55];
      tip = [bx - tailSize, 0];
      p2 = [bx + inset, tailSize * 0.55];
    } else if (tail === 'right') {
      p1 = [bx + w - inset, -tailSize * 0.55];
      tip = [bx + w + tailSize, 0];
      p2 = [bx + w - inset, tailSize * 0.55];
    }
    if (p1 && tip && p2) {
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(tip[0], tip[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.closePath();
      ctx.fillStyle = activeFill;
      ctx.fill();
      // Stroke only the two outer legs so the mouth stays seamlessly open.
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(tip[0], tip[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = borderWidth;
      ctx.stroke();
    }
  }

  ctx.fillStyle = activeTextColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = -((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, i) => ctx.fillText(line, 0, startY + i * lineHeight));
  ctx.restore();
}

export function drawTag(
  ctx,
  text,
  {
    x,
    y,
    age = 1,
    font = `900 44px ${SANS}`,
    color = '#ffffff',
    stroke = '#111111',
    strokeWidth = 7,
    fill = null,
    borderColor = '#111111',
    borderWidth = 4,
    shadowOffset = 4,
    shadowColor = 'rgba(0, 0, 0, 0.35)',
    paddingX = 22,
    paddingY = 12,
    radius = 8,
    rotation = 0,
    hole = false,
  } = {},
) {
  const scale = popScale(age, { duration: 0.22, from: 0.3, overshoot: 1.2 });
  if (scale <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.font = font;
  const metrics = ctx.measureText(String(text));
  const fontSize = parseFontSize(font, 44);
  if (fill) {
    const w = Math.ceil(metrics.width + paddingX * 2 + (hole ? 24 : 0));
    const h = Math.ceil(fontSize * 1.25 + paddingY * 2);
    if (shadowOffset > 0) {
      drawRoundedBox(ctx, -w / 2 + shadowOffset, -h / 2 + shadowOffset, w, h, radius);
      ctx.fillStyle = shadowColor;
      ctx.fill();
    }
    drawRoundedBox(ctx, -w / 2, -h / 2, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = borderWidth;
    ctx.strokeStyle = borderColor;
    ctx.stroke();
    if (hole) {
      const hx = -w / 2 + 18;
      ctx.beginPath();
      ctx.arc(hx, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = borderColor;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx, 0, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const offsetX = fill && hole ? 10 : 0;
  if (stroke && strokeWidth > 0) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    ctx.strokeText(String(text), offsetX, 0);
  }
  ctx.fillStyle = color;
  ctx.fillText(String(text), offsetX, 0);
  ctx.restore();
}

export function drawHpBar(
  ctx,
  {
    x,
    y,
    width = 280,
    height = 24,
    value = 1,
    trail = value,
    fill = '#4cd964',
    lowFill = '#ff3b5c',
    lowThreshold = 0.35,
    trailFill = '#ffd166',
    backFill = '#1a1a22',
    border = '#111111',
    borderWidth = 4,
    label = '',
    labelFont = `800 18px ${SANS}`,
    labelColor = '#ffffff',
  } = {},
) {
  const v = clamp(value);
  const tr = clamp(Math.max(v, trail));
  ctx.save();
  ctx.fillStyle = backFill;
  ctx.fillRect(x, y, width, height);
  if (tr > v) {
    ctx.fillStyle = trailFill;
    ctx.fillRect(x, y, width * tr, height);
  }
  ctx.fillStyle = v <= lowThreshold ? lowFill : fill;
  ctx.fillRect(x, y, width * v, height);
  ctx.strokeStyle = border;
  ctx.lineWidth = borderWidth;
  ctx.strokeRect(x, y, width, height);
  if (label) {
    ctx.font = labelFont;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = border;
    ctx.strokeText(label, x, y - 6);
    ctx.fillStyle = labelColor;
    ctx.fillText(label, x, y - 6);
  }
  ctx.restore();
}

export function drawRhythmMeter(
  ctx,
  {
    x,
    y,
    segments = 7,
    filled = 1,
    combo = filled,
    pulseAge = 1,
    activeColor = '#ffffff',
    inactiveColor = 'rgba(20, 20, 28, 0.72)',
    accentColor = '#ffffff',
    border = '#111111',
    segmentWidth = 22,
    segmentHeight = 20,
    gap = 6,
  } = {},
) {
  const segs = Math.max(1, Math.floor(segments));
  const totalWidth = segs * segmentWidth + (segs - 1) * gap;
  const startX = x - totalWidth / 2;
  ctx.save();
  for (let i = 0; i < segs; i++) {
    const sx = startX + i * (segmentWidth + gap);
    ctx.fillStyle = i < filled ? activeColor : inactiveColor;
    ctx.fillRect(sx, y, segmentWidth, segmentHeight);
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.strokeRect(sx, y, segmentWidth, segmentHeight);
  }
  if (combo > 0) {
    const label = `×${combo}`;
    const comboFont = `900 54px ${SANS}`;
    ctx.font = comboFont;
    const comboW = ctx.measureText(label).width;
    drawTag(ctx, label, {
      x: startX + totalWidth + 24 + comboW / 2,
      y: y + segmentHeight / 2 - 4,
      age: pulseAge,
      font: comboFont,
      color: activeColor,
      stroke: border,
      strokeWidth: 8,
    });
  }
  const orbScale = popScale(pulseAge, { duration: 0.18, from: 0.7, overshoot: 1.35 });
  ctx.beginPath();
  ctx.arc(startX - 34, y + segmentHeight / 2, 20 * Math.max(0.7, orbScale), 0, Math.PI * 2);
  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function formatTimecode(seconds, fps = 60) {
  const s = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  const frames = Math.floor((s - Math.floor(s)) * fps);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

export function drawViewfinder(
  ctx,
  width,
  height,
  {
    time = 0,
    fps = 60,
    camLabel = 'CAM 01',
    rec = true,
    crosshair = true,
    showTimecode = true,
    badgeText = '',
    color = '#ffffff',
    outline = 'rgba(0, 0, 0, 0.7)',
    recColor = '#ff3b5c',
    margin = 44,
    bracketSize = 36,
  } = {},
) {
  ctx.save();
  ctx.globalAlpha *= 0.9;
  const corners = [
    [margin, margin, 1, 1],
    [width - margin, margin, -1, 1],
    [margin, height - margin, 1, -1],
    [width - margin, height - margin, -1, -1],
  ];
  const strokePath = (drawFn) => {
    ctx.beginPath();
    drawFn();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  };
  strokePath(() => {
    for (const [cx, cy, dx, dy] of corners) {
      ctx.moveTo(cx + dx * bracketSize, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * bracketSize);
    }
    if (crosshair) {
      const cx = width / 2;
      const cy = height / 2;
      ctx.moveTo(cx - 26, cy);
      ctx.lineTo(cx + 26, cy);
      ctx.moveTo(cx, cy - 26);
      ctx.lineTo(cx, cy + 26);
    }
  });

  ctx.font = '700 20px Consolas, "SF Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const drawHudText = (str, tx, ty, align = 'left') => {
    ctx.textAlign = align;
    ctx.lineWidth = 5;
    ctx.strokeStyle = outline;
    ctx.strokeText(str, tx, ty);
    ctx.fillStyle = color;
    ctx.fillText(str, tx, ty);
  };
  if (rec) {
    const blink = Math.floor(time * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = recColor;
      ctx.beginPath();
      ctx.arc(margin + 24, margin + 28, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    drawHudText('REC', margin + 40, margin + 29, 'left');
  }
  if (camLabel) drawHudText(camLabel, width - margin - 18, margin + 29, 'right');
  if (showTimecode)
    drawHudText(formatTimecode(time, fps), width - margin - 18, height - margin - 26, 'right');
  if (badgeText) {
    drawTag(ctx, badgeText, {
      x: width / 2,
      y: height * 0.22,
      age: 1,
      font: `800 26px ${SANS}`,
      color: '#111111',
      stroke: null,
      strokeWidth: 0,
      fill: '#ffffff',
      borderColor: '#111111',
      borderWidth: 4,
      paddingX: 18,
      paddingY: 10,
    });
  }
  ctx.restore();
}

export function drawFloatingCaption(
  ctx,
  text,
  width,
  height,
  {
    fontFamily = SANS,
    fontWeight = 800,
    fontSize = Math.max(16, Math.round(height * 0.05)),
    textColor = '#f8f8f5',
    pillColor = 'rgba(14, 14, 18, 0.82)',
    pillBorder = null,
    bottomMargin = Math.round(height * 0.055),
    paddingX = Math.round(height * 0.032),
    paddingY = Math.round(height * 0.016),
    radius = Math.round(height * 0.018),
    maxWidthRatio = 0.84,
  } = {},
) {
  if (!text || !String(text).trim()) return;
  ctx.save();
  let size = fontSize;
  const maxWidth = width * maxWidthRatio - paddingX * 2;
  let lines;
  do {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    lines = wrapLines(ctx, text, maxWidth);
    if (lines.length <= 2) break;
    size -= 2;
  } while (size >= 12);

  const lineHeight = Math.round(size * 1.28);
  const contentWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
  const pillW = Math.ceil(contentWidth + paddingX * 2);
  const pillH = Math.ceil(lines.length * lineHeight + paddingY * 2);
  const px = Math.round((width - pillW) / 2);
  const py = Math.round(height - bottomMargin - pillH);

  drawRoundedBox(ctx, px, py, pillW, pillH, radius);
  ctx.fillStyle = pillColor;
  ctx.fill();
  if (pillBorder) {
    ctx.strokeStyle = pillBorder;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const firstY = py + paddingY + lineHeight / 2;
  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, firstY + i * lineHeight);
  });
  ctx.restore();
}
