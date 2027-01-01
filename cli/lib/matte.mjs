import path from 'node:path';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { probe } from '../runtime/project.mjs';
import { encodePng } from './png.mjs';
import { newFile, number } from './media.mjs';

export function parseHexColor(hex) {
  const clean = String(hex).trim().replace(/^#/, '');
  if (!/^[0-9a-f]{6}$/i.test(clean)) throw new Error(`Invalid hex color: ${hex}`);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function decodeImageRgba(input) {
  const stream = probe(input).streams.find((item) => item.codec_type === 'video');
  if (!stream) throw new Error(`Input has no readable image: ${input}`);
  const decoded = spawnSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-noautorotate',
      '-i',
      input,
      '-frames:v',
      '1',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      'pipe:1',
    ],
    { windowsHide: true, timeout: 30000, maxBuffer: 256 * 1024 * 1024 },
  );
  if (decoded.error) throw decoded.error;
  if (decoded.status !== 0) throw new Error(decoded.stderr.toString() || 'Image decoding failed');
  return { pixels: decoded.stdout, width: stream.width, height: stream.height };
}

export function auditHaloPixels(pixels, width, height, { whiteThreshold = 236 } = {}) {
  if (pixels.length !== width * height * 4) throw new Error('Incomplete RGBA image');
  const total = width * height;
  let clearCount = 0;
  let edgePixels = 0;
  let haloEdgePixels = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const a = pixels[idx + 3];
      if (a <= 12) {
        clearCount++;
        continue;
      }
      const touchesTransparent =
        (x > 0 && pixels[idx - 1] <= 12) ||
        (x + 1 < width && pixels[idx + 7] <= 12) ||
        (y > 0 && pixels[idx - width * 4 + 3] <= 12) ||
        (y + 1 < height && pixels[idx + width * 4 + 3] <= 12);
      if (!touchesTransparent) continue;
      edgePixels++;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      const spread = Math.max(r, g, b) - Math.min(r, g, b);
      if (r >= whiteThreshold && g >= whiteThreshold && b >= whiteThreshold && spread <= 18) {
        haloEdgePixels++;
      }
    }
  }
  return {
    alpha_clear_fraction: Number((clearCount / total).toFixed(4)),
    edge_pixels: edgePixels,
    halo_edge_pixels: haloEdgePixels,
    halo_ratio: edgePixels ? Number((haloEdgePixels / edgePixels).toFixed(4)) : 0,
  };
}

function inferCornerColor(pixels, width, height) {
  // Sample corners and upper/side margins (avoid bottom-center where character feet often touch).
  const samples = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [Math.floor(width / 2), 0],
    [0, Math.floor(height / 2)],
    [width - 1, Math.floor(height / 2)],
  ];
  const opaque = [];
  let clearSamples = 0;
  for (const [x, y] of samples) {
    const i = (y * width + x) * 4;
    if (pixels[i + 3] <= 20) clearSamples++;
    else opaque.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
  }
  // If most perimeter points are already transparent, never fabricate a background color from the subject.
  if (clearSamples >= Math.ceil(samples.length / 2) || !opaque.length) return null;
  let best = opaque[0];
  let bestScore = Infinity;
  for (const candidate of opaque) {
    let score = 0;
    for (const other of opaque) {
      score += Math.hypot(
        candidate[0] - other[0],
        candidate[1] - other[1],
        candidate[2] - other[2],
      );
    }
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
}

export function matteRgbaPixels(
  inputPixels,
  width,
  height,
  { color = null, tolerance = 34, defringe = 1, trim = false, padding = 2 } = {},
) {
  if (inputPixels.length !== width * height * 4) throw new Error('Incomplete RGBA image');
  const pixels = Buffer.from(inputPixels);
  const bg = color ?? inferCornerColor(pixels, width, height);
  const total = width * height;
  const visited = new Uint8Array(total);
  const erased = new Uint8Array(total);
  const tolSq = tolerance * tolerance;
  const distSq = (idx) => {
    if (!bg) return Infinity;
    const dr = pixels[idx] - bg[0];
    const dg = pixels[idx + 1] - bg[1];
    const db = pixels[idx + 2] - bg[2];
    return dr * dr + dg * dg + db * db;
  };
  const isBg = (p) => {
    const idx = p * 4;
    return pixels[idx + 3] <= 12 || (bg !== null && distSq(idx) <= tolSq);
  };

  // BFS flood-fill from image edges so interior highlights/eyes stay intact.
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  const push = (x, y) => {
    const p = y * width + x;
    if (visited[p] || !isBg(p)) return;
    visited[p] = 1;
    queue[tail++] = p;
  };
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    push(0, y);
    push(width - 1, y);
  }
  const frontier = [];
  while (head < tail) {
    const p = queue[head++];
    erased[p] = 1;
    pixels[p * 4 + 3] = 0;
    const x = p % width;
    const y = (p - x) / width;
    const neighbors = [];
    if (x > 0) neighbors.push(p - 1);
    if (x + 1 < width) neighbors.push(p + 1);
    if (y > 0) neighbors.push(p - width);
    if (y + 1 < height) neighbors.push(p + width);
    for (const np of neighbors) {
      if (visited[np]) continue;
      if (isBg(np)) {
        visited[np] = 1;
        queue[tail++] = np;
      } else {
        frontier.push(np);
      }
    }
  }

  // Frontier-only halo defringe so interior cutouts stay untouched and 4K stays fast.
  if (bg && defringe > 0 && frontier.length) {
    const fringeSq = (tolerance * 1.65) ** 2;
    let current = frontier;
    for (let pass = 0; pass < defringe && current.length; pass++) {
      const nextFrontier = [];
      const seen = new Set();
      for (const p of current) {
        if (erased[p] || seen.has(p)) continue;
        seen.add(p);
        if (pixels[p * 4 + 3] === 0) continue;
        if (distSq(p * 4) <= fringeSq) {
          erased[p] = 1;
          pixels[p * 4 + 3] = 0;
          const x = p % width;
          const y = (p - x) / width;
          if (x > 0 && !erased[p - 1]) nextFrontier.push(p - 1);
          if (x + 1 < width && !erased[p + 1]) nextFrontier.push(p + 1);
          if (y > 0 && !erased[p - width]) nextFrontier.push(p - width);
          if (y + 1 < height && !erased[p + width]) nextFrontier.push(p + width);
        }
      }
      current = nextFrontier;
    }
  }

  let left = width,
    top = height,
    right = -1,
    bottom = -1,
    clearCount = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = pixels[(y * width + x) * 4 + 3];
      if (a === 0) {
        clearCount++;
      } else {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }

  let outPixels = pixels;
  let outW = width;
  let outH = height;
  const opaqueBox = right < 0 ? null : [left, top, right - left + 1, bottom - top + 1];
  if (trim && opaqueBox) {
    const [bx, by, bw, bh] = opaqueBox;
    outW = bw + padding * 2;
    outH = bh + padding * 2;
    outPixels = Buffer.alloc(outW * outH * 4);
    for (let y = 0; y < bh; y++) {
      pixels.copy(
        outPixels,
        ((y + padding) * outW + padding) * 4,
        ((by + y) * width + bx) * 4,
        ((by + y) * width + bx + bw) * 4,
      );
    }
  }

  const halo = auditHaloPixels(outPixels, outW, outH);
  return {
    pixels: outPixels,
    width: outW,
    height: outH,
    background_rgb: bg,
    opaque_box: opaqueBox,
    alpha_clear_fraction: Number((clearCount / total).toFixed(4)),
    erased_pixels: tail,
    trimmed: Boolean(trim && opaqueBox),
    edge_pixels: halo.edge_pixels,
    halo_edge_pixels: halo.halo_edge_pixels,
    halo_ratio: halo.halo_ratio,
  };
}

async function matteSingle(input, out, opts) {
  if (!opts.force) newFile(out);
  if (path.extname(out).toLowerCase() !== '.png')
    throw new Error('Matte output must be a .png file');
  const { pixels, width, height } = decodeImageRgba(input);
  const result = matteRgbaPixels(pixels, width, height, opts);
  const png = encodePng(result.pixels, result.width, result.height);
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, png, { flag: opts.force ? 'w' : 'wx' });
  return {
    file: out,
    source_size: [width, height],
    output_size: [result.width, result.height],
    background_rgb: result.background_rgb,
    alpha_clear_fraction: result.alpha_clear_fraction,
    opaque_box: result.opaque_box,
    trimmed: result.trimmed,
    edge_pixels: result.edge_pixels,
    halo_edge_pixels: result.halo_edge_pixels,
    halo_ratio: result.halo_ratio,
  };
}

export async function matteImage(values) {
  if ((!values.input && !values.dir) || !values.out)
    throw new Error('matte requires (--input FILE | --dir DIR) and --out');
  if (values.input && values.dir) throw new Error('Choose --input or --dir, not both');
  const tolerance = number(values.tolerance ?? '34', 'tolerance');
  const defringe = number(values.defringe ?? '1', 'defringe');
  const padding = number(values.padding ?? '2', 'padding');
  if (tolerance < 0 || tolerance > 255) throw new Error('tolerance must be from 0 to 255');
  if (!Number.isInteger(defringe) || defringe < 0 || defringe > 5)
    throw new Error('defringe must be an integer from 0 to 5');
  if (!Number.isInteger(padding) || padding < 0 || padding > 64)
    throw new Error('padding must be an integer from 0 to 64');
  const color = values.color && values.color !== 'auto' ? parseHexColor(values.color) : null;
  const opts = {
    color,
    tolerance,
    defringe,
    trim: Boolean(values.trim),
    padding,
    force: Boolean(values.force),
  };

  if (values.dir) {
    const srcDir = path.resolve(values.dir);
    const outDir = path.resolve(values.out);
    const entries = (await readdir(srcDir, { withFileTypes: true }))
      .filter((e) => e.isFile() && /\.(png|jpe?g|webp)$/i.test(e.name))
      .sort((a, b) => a.name.localeCompare(b.name));
    const items = [];
    for (const entry of entries) {
      const target = path.join(outDir, path.parse(entry.name).name + '.png');
      items.push(await matteSingle(path.join(srcDir, entry.name), target, opts));
    }
    return { directory: outDir, count: items.length, files: items };
  }
  return matteSingle(path.resolve(values.input), path.resolve(values.out), opts);
}
