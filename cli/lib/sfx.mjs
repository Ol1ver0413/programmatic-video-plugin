import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { run } from '../runtime/project.mjs';
import { newFile } from './media.mjs';

// Phase-integrated procedural arcade/comedy SFX recipes (replace with real Foley WAVs anytime).
export const SFX_RECIPES = {
  impact: {
    duration: 0.28,
    expr: '0.68*sin(2*PI*(45*t+140*(1-exp(-16*t))/16))*exp(-11*t)+0.22*(random(0)*2-1)*exp(-42*t)',
    filter: 'lowpass=f=2400,afade=t=out:st=0.25:d=0.03',
  },
  kick: {
    duration: 0.3,
    expr: '0.62*sin(2*PI*(52*t+210*(1-exp(-20*t))/20))*exp(-10*t)+0.24*(random(0)*2-1)*exp(-36*t)',
    filter: 'lowpass=f=3200,afade=t=out:st=0.27:d=0.03',
  },
  pop: {
    duration: 0.14,
    expr: '0.65*sin(2*PI*(340*t+460*t*t))*exp(-20*t)',
    filter: 'afade=t=out:st=0.11:d=0.03',
  },
  bell: {
    duration: 0.85,
    expr: '(0.50*sin(2*PI*1046*t)+0.26*sin(2*PI*2093*t)+0.14*sin(2*PI*3136*t))*exp(-4.2*t)',
    filter: 'afade=t=out:st=0.78:d=0.07',
  },
  whoosh: {
    duration: 0.28,
    expr: '0.55*(random(0)*2-1)*sin(PI*t/0.28)*exp(-1.8*t)',
    filter: 'bandpass=f=900:width_type=h:w=1400,afade=t=out:st=0.25:d=0.03',
  },
  shutter: {
    duration: 0.16,
    expr: '0.62*(random(0)*2-1)*(exp(-90*t)+0.72*between(t,0.06,0.16)*exp(-90*(t-0.06)))',
    filter: 'highpass=f=1200,afade=t=out:st=0.14:d=0.02',
  },
  sparkle: {
    duration: 0.45,
    expr: '(0.40*sin(2*PI*1318*t)*exp(-8*t)+0.34*between(t,0.08,0.45)*sin(2*PI*1760*(t-0.08))*exp(-7*(t-0.08))+0.30*between(t,0.16,0.45)*sin(2*PI*2093*(t-0.16))*exp(-6*(t-0.16)))',
    filter: 'afade=t=out:st=0.40:d=0.05',
  },
  riser: {
    duration: 0.6,
    expr: '0.55*sin(2*PI*(220*t+220*t*t*t))*(t/0.6)',
    filter: 'afade=t=out:st=0.56:d=0.04',
  },
  tear: {
    duration: 0.24,
    expr: '(random(3)*2-1)*(0.52*exp(-46*t)+0.30*exp(-15*t)*(0.55+0.45*cos(2*PI*(80*t-110*t*t))))',
    filter: 'highpass=f=1300,afade=t=out:st=0.20:d=0.04',
  },
  thump: {
    duration: 0.34,
    expr: '(0.72*sin(2*PI*(42*t+2.6*(1-exp(-35*t))))+0.18*(random(2)*2-1))*exp(-11*t)',
    filter: 'lowpass=f=820,afade=t=out:st=0.30:d=0.04',
  },
  spring: {
    duration: 0.42,
    expr: '0.48*sin(2*PI*(240*t-4*sin(52*t)*exp(-4*t)+480*t*t))*exp(-8*t)',
    filter: 'afade=t=out:st=0.36:d=0.06',
  },
  clang: {
    duration: 0.36,
    expr: '(0.42*sin(2*PI*620*t)+0.32*sin(2*PI*1490*t)+0.22*sin(2*PI*2830*t))*exp(-9.5*t)',
    filter: 'highpass=f=300,afade=t=out:st=0.32:d=0.04',
  },
  coin: {
    duration: 0.38,
    expr: '(0.46*between(t,0,0.09)*sin(2*PI*988*t)*exp(-7*t)+0.50*between(t,0.08,0.38)*sin(2*PI*1319*(t-0.08))*exp(-6.5*(t-0.08)))',
    filter: 'afade=t=out:st=0.34:d=0.04',
  },
};

export function escapeLavfiExpr(expr) {
  return String(expr).replace(/(?<!\\),/g, '\\,');
}

export async function generateSfxPack(values) {
  if (!values.out) throw new Error('sfx requires --out DIR');
  const directory = path.resolve(values.out);
  const requested = values.sounds
    ? String(values.sounds)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : Object.keys(SFX_RECIPES);
  if (!requested.length) throw new Error('Specify at least one sound name');
  for (const name of requested) {
    if (!Object.hasOwn(SFX_RECIPES, name)) {
      throw new Error(
        `Unknown sfx sound "${name}". Available: ${Object.keys(SFX_RECIPES).join(', ')}`,
      );
    }
  }
  const targets = requested.map((name) => ({
    name,
    recipe: SFX_RECIPES[name],
    file: path.join(directory, `${name}.wav`),
  }));
  // Validate all targets upfront before writing any files.
  if (!values.force) {
    for (const item of targets) newFile(item.file);
  }
  await mkdir(directory, { recursive: true });
  const files = [];
  for (const item of targets) {
    const escapedExpr = escapeLavfiExpr(item.recipe.expr);
    const args = [
      '-hide_banner',
      '-v',
      'error',
      ...(values.force ? ['-y'] : ['-n']),
      '-f',
      'lavfi',
      '-i',
      `aevalsrc=${escapedExpr}:s=48000:d=${item.recipe.duration}`,
      ...(item.recipe.filter ? ['-af', item.recipe.filter] : []),
      '-ac',
      '2',
      '-c:a',
      'pcm_s16le',
      item.file,
    ];
    run('ffmpeg', args);
    files.push({ name: item.name, file: item.file, duration_seconds: item.recipe.duration });
  }
  return { directory, count: files.length, sounds: files };
}
