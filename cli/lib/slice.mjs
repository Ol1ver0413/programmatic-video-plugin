import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { encodePng } from './png.mjs';
import { decodeImageRgba, matteRgbaPixels, auditHaloPixels, parseHexColor } from './matte.mjs';
import { newFile, number } from './media.mjs';

export function parseGrid(spec) {
  const match = /^\s*(\d+)\s*[xX×]\s*(\d+)\s*$/.exec(String(spec || ''));
  if (!match) throw new Error(`Invalid --grid "${spec}". Expected COLSxROWS such as 4x2 or 3x2.`);
  const cols = Number(match[1]);
  const rows = Number(match[2]);
  if (cols < 1 || rows < 1 || cols > 32 || rows > 32) {
    throw new Error('Grid columns and rows must be between 1 and 32');
  }
  return { cols, rows };
}

export function sliceRgbaGrid(pixels, width, height, { cols, rows }) {
  if (pixels.length !== width * height * 4) throw new Error('Incomplete RGBA image');
  const cells = [];
  for (let row = 0; row < rows; row++) {
    const y0 = Math.round((row * height) / rows);
    const y1 = Math.round(((row + 1) * height) / rows);
    const cellH = y1 - y0;
    for (let col = 0; col < cols; col++) {
      const x0 = Math.round((col * width) / cols);
      const x1 = Math.round(((col + 1) * width) / cols);
      const cellW = x1 - x0;
      const cellPixels = Buffer.alloc(cellW * cellH * 4);
      for (let y = 0; y < cellH; y++) {
        pixels.copy(
          cellPixels,
          y * cellW * 4,
          ((y0 + y) * width + x0) * 4,
          ((y0 + y) * width + x1) * 4,
        );
      }
      cells.push({
        index: row * cols + col,
        col,
        row,
        x: x0,
        y: y0,
        width: cellW,
        height: cellH,
        pixels: cellPixels,
      });
    }
  }
  return cells;
}

export async function sliceSheet(values) {
  if (!values.input || !values.grid || !values.out) {
    throw new Error('slice requires --input SHEET, --grid COLSxROWS, and --out DIR');
  }
  const { cols, rows } = parseGrid(values.grid);
  const totalCells = cols * rows;
  const names = values.names
    ? String(values.names)
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean)
    : [];
  if (names.length && names.length !== totalCells) {
    throw new Error(
      `--names count (${names.length}) must match grid cell count (${totalCells} for ${cols}x${rows})`,
    );
  }
  for (const name of names) {
    if (!/^[A-Za-z0-9._-]+$/.test(name) || name === '.' || name === '..') {
      throw new Error(`Invalid output sprite name: ${name}`);
    }
  }
  const tolerance = number(values.tolerance ?? '34', 'tolerance');
  const defringe = number(values.defringe ?? '1', 'defringe');
  const padding = number(values.padding ?? '2', 'padding');
  if (tolerance < 0 || tolerance > 255) throw new Error('tolerance must be from 0 to 255');
  if (!Number.isInteger(defringe) || defringe < 0 || defringe > 5)
    throw new Error('defringe must be an integer from 0 to 5');
  if (!Number.isInteger(padding) || padding < 0 || padding > 64)
    throw new Error('padding must be an integer from 0 to 64');
  const color = values.color && values.color !== 'auto' ? parseHexColor(values.color) : null;
  const doMatte = Boolean(values.matte);
  const doTrim = Boolean(values.trim);
  const force = Boolean(values.force);

  const input = path.resolve(values.input);
  const outDir = path.resolve(values.out);
  const { pixels, width, height } = decodeImageRgba(input);
  const cells = sliceRgbaGrid(pixels, width, height, { cols, rows });
  await mkdir(outDir, { recursive: true });

  const results = [];
  for (const cell of cells) {
    const stem = names[cell.index] || `cell-${String(cell.index + 1).padStart(2, '0')}`;
    const target = path.join(outDir, stem.endsWith('.png') ? stem : `${stem}.png`);
    if (!force) newFile(target);
    let finalPixels = cell.pixels;
    let finalW = cell.width;
    let finalH = cell.height;
    let halo;
    let trimmed = false;
    if (doMatte) {
      const matted = matteRgbaPixels(cell.pixels, cell.width, cell.height, {
        color,
        tolerance,
        defringe,
        trim: doTrim,
        padding,
      });
      finalPixels = matted.pixels;
      finalW = matted.width;
      finalH = matted.height;
      trimmed = matted.trimmed;
      halo = {
        alpha_clear_fraction: matted.alpha_clear_fraction,
        edge_pixels: matted.edge_pixels,
        halo_edge_pixels: matted.halo_edge_pixels,
        halo_ratio: matted.halo_ratio,
      };
    } else {
      halo = auditHaloPixels(finalPixels, finalW, finalH);
    }
    const png = encodePng(finalPixels, finalW, finalH);
    await writeFile(target, png, { flag: force ? 'w' : 'wx' });
    results.push({
      name: path.parse(target).name,
      file: target,
      grid_cell: [cell.col, cell.row],
      output_size: [finalW, finalH],
      matted: doMatte,
      trimmed,
      ...halo,
    });
  }

  return {
    source: input,
    source_size: [width, height],
    grid: `${cols}x${rows}`,
    directory: outDir,
    count: results.length,
    total_halo_edge_pixels: results.reduce((sum, item) => sum + item.halo_edge_pixels, 0),
    files: results,
  };
}
