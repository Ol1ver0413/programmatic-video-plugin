import {
  actionAt,
  beatScale,
  clamp,
  confettiBurst,
  drawHpBar,
  drawSpeechBubble,
  drawTag,
  drawTrailArc,
  hitStopTime,
  knockbackTransform,
  pixelSparkles,
  shakeOffset,
  shockwaveRing,
  speedLines,
  squashStretch,
  stagePopIn,
} from './drawing.js';

// Responsive starter showcase (works cleanly in 16:9 HD, 9:16 vertical, and classic presets).
// Replace freely with assets, palettes, lighting and staging driven by your lyrics or story.
function drawStageFloor(ctx, w, h, topColor, bottomColor, accent) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  const horizon = h * 0.68;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(0, horizon, w, h - horizon);
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(w, horizon);
  for (let i = -4; i <= 4; i++) {
    ctx.moveTo(w / 2 + i * (w * 0.1), horizon);
    ctx.lineTo(w / 2 + i * (w * 0.24), h);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawFigure(ctx, x, y, unit, { pose = 'idle', accent = '#f4f4f6', dark = '#111111' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 0, unit * 0.42, unit * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  const tilt = pose === 'strike' ? 0.12 : pose === 'shock' ? -0.1 : 0;
  ctx.rotate(tilt);
  ctx.lineWidth = Math.max(3, unit * 0.045);
  ctx.strokeStyle = dark;
  ctx.lineJoin = 'round';

  // Torso jacket
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(-unit * 0.34, -unit * 0.72, unit * 0.68, unit * 0.56, unit * 0.1);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#f5cfa8';
  ctx.beginPath();
  ctx.arc(0, -unit * 1.02, unit * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cap / visor silhouette
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, -unit * 1.12, unit * 0.35, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-unit * 0.1, -unit * 1.18, unit * 0.52, unit * 0.08);

  // Expressive eyes
  if (pose === 'shock') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-unit * 0.12, -unit * 0.98, unit * 0.08, 0, Math.PI * 2);
    ctx.arc(unit * 0.12, -unit * 0.98, unit * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(-unit * 0.12, -unit * 0.98, unit * 0.025, 0, Math.PI * 2);
    ctx.arc(unit * 0.12, -unit * 0.98, unit * 0.025, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = dark;
    ctx.fillRect(-unit * 0.18, -unit * 1.0, unit * 0.11, unit * 0.045);
    ctx.fillRect(unit * 0.07, -unit * 1.0, unit * 0.11, unit * 0.045);
  }
  ctx.restore();
}

export function drawScene({ ctx, scene, time, local, progress, width, height, beats, theme }) {
  const unit = Math.min(width, height) * 0.28 * (scene.params?.actorScale ?? 1);
  const ox = scene.params?.offsetX ?? 0;
  const oy = scene.params?.offsetY ?? 0;
  const dur = Math.max(0.05, scene.end - scene.start);
  const vertical = height > width;

  if (scene.id === 'run') {
    drawStageFloor(ctx, width, height, '#191d2b', '#0d1018', '#ffffff');
    const pop = stagePopIn(local, {
      from: 'bottom',
      distance: height * 0.24,
      duration: Math.min(0.28, dur * 0.4),
    });
    const bounce = beatScale(time, beats, { fallbackBpm: 120, amount: 0.035, bobY: 6 });
    ctx.save();
    ctx.translate(
      width * 0.5 + ox + pop.offsetX,
      height * 0.78 + oy + pop.offsetY + bounce.offsetY,
    );
    ctx.scale(bounce.scaleX * pop.scale, bounce.scaleY * pop.scale);
    drawFigure(ctx, 0, 0, unit * 1.15, { pose: 'idle', accent: '#f4f4f6' });
    ctx.restore();
    const flipAt = dur * 0.5;
    drawSpeechBubble(ctx, '', {
      x: vertical ? width * 0.5 : width * 0.72,
      y: vertical ? height * 0.24 : height * 0.28,
      time: local,
      tail: vertical ? 'bottom' : 'bottom-left',
      phases: [
        { at: Math.min(0.18, dur * 0.15), text: 'Ready?' },
        { at: flipAt, text: 'Let it roll.', fill: theme?.accent ?? '#ffffff' },
      ],
    });
    if (local >= flipAt) {
      shockwaveRing(ctx, width * 0.5, height * 0.78, local - flipAt, {
        maxRadius: unit * 1.1,
        aspectY: 0.28,
        rings: 1,
        color: '#ffffff',
      });
    }
  } else if (scene.id === 'gate') {
    const impactAt = dur * 0.4;
    const releaseAt = Math.min(dur * 0.85, impactAt + Math.min(0.14, dur * 0.18));
    const frozen = hitStopTime(local, impactAt, Math.min(0.055, dur * 0.08));
    const hit = actionAt(frozen, { prepare: 0, contact: impactAt, release: releaseAt, end: dur });
    const shake = shakeOffset(local - impactAt, { duration: 0.24, amplitude: 12 });

    ctx.save();
    ctx.translate(shake.x, shake.y);
    drawStageFloor(ctx, width, height, '#241822', '#120d14', '#ff6b6b');
    if (hit.hit) speedLines(ctx, width, height, time, { alpha: 0.22, color: '#ffffff' });

    const sq = squashStretch(local - impactAt, { duration: 0.2, amount: 0.16 });
    ctx.save();
    ctx.translate(width * 0.32 + ox, height * 0.74 + oy);
    ctx.scale(sq.scaleX, sq.scaleY);
    drawFigure(ctx, 0, 0, unit * 0.95, { pose: hit.hit ? 'strike' : 'idle', accent: '#f4f4f6' });
    ctx.restore();

    const kb = hit.hit
      ? knockbackTransform(frozen - impactAt, {
          duration: Math.max(0.25, dur - impactAt),
          from: [width * 0.7, height * 0.74],
          to: [width * 0.86, height * 0.68],
          arcHeight: height * 0.2,
          spin: 3.8,
          startScale: 1,
          endScale: 0.35,
        })
      : { x: width * 0.7, y: height * 0.74, scale: 1, rotation: 0, alpha: 1 };

    ctx.save();
    ctx.translate(kb.x, kb.y);
    ctx.rotate(kb.rotation);
    ctx.scale(kb.scale, kb.scale);
    ctx.globalAlpha *= kb.alpha;
    drawFigure(ctx, 0, 0, unit * 0.9, { pose: hit.hit ? 'shock' : 'idle', accent: '#ff7b7b' });
    ctx.restore();

    if (hit.hit) {
      shockwaveRing(ctx, width * 0.52, height * 0.54, local - impactAt, {
        maxRadius: Math.min(width, height) * 0.32,
        rings: 2,
      });
      pixelSparkles(ctx, width * 0.52, height * 0.54, local - impactAt, {
        count: 14,
        spread: Math.min(width, height) * 0.24,
      });
    }
    const hp = hit.hit ? clamp(1 - (local - impactAt) * 1.4, 0.15, 1) : 1;
    drawHpBar(ctx, {
      x: width * 0.58,
      y: height * 0.14,
      width: Math.min(280, width * 0.34),
      value: hp,
      trail: 1,
      label: 'TARGET',
    });
    ctx.restore();
  } else if (scene.id === 'jump') {
    drawStageFloor(ctx, width, height, '#181a24', '#0e1017', '#ffffff');
    const radius = Math.min(width, height) * 0.26;
    const tip = drawTrailArc(ctx, width * 0.5, height * 0.54, radius, clamp(progress / 0.72), {
      aspectY: 0.58,
      color: '#ffffff',
      glowColor: '#c8d6ff',
    });
    if (tip) {
      drawFigure(ctx, tip.x + ox, tip.y + oy + unit * 0.2, unit * 0.52, {
        pose: 'idle',
        accent: '#f4f4f6',
      });
    }
    if (progress > 0.72) {
      const finAge = (progress - 0.72) * dur;
      confettiBurst(ctx, width * 0.5, height * 0.34, finAge, { count: 44 });
      shockwaveRing(ctx, width * 0.5, height * 0.54, finAge, {
        maxRadius: radius * 1.4,
        aspectY: 0.58,
        rings: 1,
      });
      drawTag(ctx, 'READY', {
        x: width * 0.5,
        y: height * 0.24,
        age: finAge,
        font: `900 ${Math.round(Math.min(width, height) * 0.095)}px "PingFang SC", sans-serif`,
      });
    }
  } else {
    throw new Error(`Author an action for scene: ${scene.id}`);
  }
}
