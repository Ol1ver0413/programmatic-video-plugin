import { readFile } from 'node:fs/promises';
import { inflateSync, brotliDecompressSync } from 'node:zlib';
import { localFile } from '../runtime/project.mjs';
import { decodeImageRgba, auditHaloPixels } from './matte.mjs';

const WOFF2_KNOWN_TAGS = [
  'cmap',
  'head',
  'hhea',
  'hmtx',
  'maxp',
  'name',
  'OS/2',
  'post',
  'cvt ',
  'fpgm',
  'glyf',
  'loca',
  'prep',
  'CFF ',
  'VORG',
  'EBDT',
  'EBLC',
  'gasp',
  'hdmx',
  'kern',
  'LTSH',
  'PCLT',
  'VDMX',
  'vhea',
  'vmtx',
  'BASE',
  'GDEF',
  'GPOS',
  'GSUB',
  'EBSC',
  'JSTF',
  'MATH',
  'CBDT',
  'CBLC',
  'COLR',
  'CPAL',
  'SVG ',
  'sbix',
  'acnt',
  'avar',
  'bdat',
  'bloc',
  'bsln',
  'cvar',
  'fdsc',
  'feat',
  'fmtx',
  'fvar',
  'gvar',
  'hsty',
  'just',
  'lcar',
  'mort',
  'morx',
  'opbd',
  'prop',
  'trak',
  'Zapf',
  'Silf',
  'Glat',
  'Gloc',
  'Feat',
  'Sill',
];

function readUIntBase128(buf, offset) {
  let accum = 0;
  for (let i = 0; i < 5; i++) {
    const byte = buf[offset + i];
    if (i === 0 && byte === 0x80) throw new Error('Invalid UIntBase128 leading zero');
    if (accum & 0xfe000000) throw new Error('UIntBase128 overflow');
    accum = (accum << 7) | (byte & 0x7f);
    if ((byte & 0x80) === 0) return { value: accum, next: offset + i + 1 };
  }
  throw new Error('UIntBase128 too long');
}

function extractCmapTable(fontBuffer) {
  const sig = fontBuffer.subarray(0, 4).toString('ascii');
  // TrueType / OpenType SFNT
  if (
    sig === 'OTTO' ||
    sig === 'true' ||
    (fontBuffer[0] === 0 && fontBuffer[1] === 1 && fontBuffer[2] === 0 && fontBuffer[3] === 0)
  ) {
    const numTables = fontBuffer.readUInt16BE(4);
    for (let i = 0; i < numTables; i++) {
      const rec = 12 + i * 16;
      const tag = fontBuffer.subarray(rec, rec + 4).toString('ascii');
      if (tag === 'cmap') {
        const offset = fontBuffer.readUInt32BE(rec + 8);
        const length = fontBuffer.readUInt32BE(rec + 12);
        return fontBuffer.subarray(offset, offset + length);
      }
    }
    return null;
  }
  // WOFF 1.0
  if (sig === 'wOFF') {
    const numTables = fontBuffer.readUInt16BE(12);
    for (let i = 0; i < numTables; i++) {
      const rec = 44 + i * 20;
      const tag = fontBuffer.subarray(rec, rec + 4).toString('ascii');
      if (tag === 'cmap') {
        const offset = fontBuffer.readUInt32BE(rec + 4);
        const compLen = fontBuffer.readUInt32BE(rec + 8);
        const origLen = fontBuffer.readUInt32BE(rec + 12);
        const slice = fontBuffer.subarray(offset, offset + compLen);
        return compLen < origLen ? inflateSync(slice) : slice;
      }
    }
    return null;
  }
  // WOFF 2.0
  if (sig === 'wOF2') {
    const numTables = fontBuffer.readUInt16BE(12);
    const totalCompressedSize = fontBuffer.readUInt32BE(20);
    let pos = 48;
    const entries = [];
    for (let i = 0; i < numTables; i++) {
      const flags = fontBuffer[pos++];
      const knownIndex = flags & 0x3f;
      const transformVersion = (flags >> 6) & 0x03;
      let tag;
      if (knownIndex === 63) {
        tag = fontBuffer.subarray(pos, pos + 4).toString('ascii');
        pos += 4;
      } else {
        tag = WOFF2_KNOWN_TAGS[knownIndex];
      }
      const orig = readUIntBase128(fontBuffer, pos);
      pos = orig.next;
      let streamLen = orig.value;
      const isTransformed =
        tag === 'glyf' || tag === 'loca' ? transformVersion !== 3 : transformVersion !== 0;
      if (isTransformed) {
        const tLen = readUIntBase128(fontBuffer, pos);
        pos = tLen.next;
        streamLen = tLen.value;
      }
      entries.push({ tag, streamLen });
    }
    const compressed = fontBuffer.subarray(pos, pos + totalCompressedSize);
    const raw = brotliDecompressSync(compressed);
    let cursor = 0;
    for (const entry of entries) {
      if (entry.tag === 'cmap') {
        return raw.subarray(cursor, cursor + entry.streamLen);
      }
      cursor += entry.streamLen;
    }
    return null;
  }
  throw new Error(`Unsupported font container signature: ${sig}`);
}

export function parseFontCodepoints(fontBuffer) {
  const cmap = extractCmapTable(fontBuffer);
  if (!cmap) throw new Error('Font has no cmap table');
  const numSubtables = cmap.readUInt16BE(2);
  const supported = new Set();
  for (let i = 0; i < numSubtables; i++) {
    const rec = 4 + i * 8;
    const platformId = cmap.readUInt16BE(rec);
    const encodingId = cmap.readUInt16BE(rec + 2);
    const subOffset = cmap.readUInt32BE(rec + 4);
    if (subOffset >= cmap.length) continue;
    const isUnicode =
      platformId === 0 || (platformId === 3 && (encodingId === 1 || encodingId === 10));
    if (!isUnicode) continue;
    const format = cmap.readUInt16BE(subOffset);
    if (format === 4) {
      const segCount = cmap.readUInt16BE(subOffset + 6) / 2;
      const endCodesOffset = subOffset + 14;
      const startCodesOffset = endCodesOffset + segCount * 2 + 2;
      const idDeltaOffset = startCodesOffset + segCount * 2;
      const idRangeOffset = idDeltaOffset + segCount * 2;
      for (let s = 0; s < segCount; s++) {
        const endCode = cmap.readUInt16BE(endCodesOffset + s * 2);
        const startCode = cmap.readUInt16BE(startCodesOffset + s * 2);
        const idDelta = cmap.readInt16BE(idDeltaOffset + s * 2);
        const rangeOff = cmap.readUInt16BE(idRangeOffset + s * 2);
        if (startCode === 0xffff && endCode === 0xffff) continue;
        for (let cp = startCode; cp <= endCode; cp++) {
          let glyphId = 0;
          if (rangeOff === 0) {
            glyphId = (cp + idDelta) & 0xffff;
          } else {
            const addr = idRangeOffset + s * 2 + rangeOff + (cp - startCode) * 2;
            if (addr + 1 < cmap.length) {
              const rawId = cmap.readUInt16BE(addr);
              glyphId = rawId === 0 ? 0 : (rawId + idDelta) & 0xffff;
            }
          }
          if (glyphId !== 0) supported.add(cp);
        }
      }
    } else if (format === 12) {
      const numGroups = cmap.readUInt32BE(subOffset + 12);
      for (let g = 0; g < numGroups; g++) {
        const base = subOffset + 16 + g * 12;
        const startCp = cmap.readUInt32BE(base);
        const endCp = cmap.readUInt32BE(base + 4);
        const startGlyph = cmap.readUInt32BE(base + 8);
        for (let cp = startCp; cp <= endCp; cp++) {
          if (startGlyph + (cp - startCp) !== 0) supported.add(cp);
        }
      }
    }
  }
  return supported;
}

export function extractVisibleCharacters(texts) {
  const chars = new Set();
  for (const text of texts) {
    if (typeof text !== 'string') continue;
    for (const ch of text) {
      if (/\s/.test(ch)) continue;
      chars.add(ch);
    }
  }
  return [...chars];
}

function extractSceneStringLiterals(source) {
  const found = [];
  const regex = /'([^'\\\n]{1,80})'|"([^"\\\n]{1,80})"/g;
  let match;
  while ((match = regex.exec(source)) !== null) {
    const str = match[1] ?? match[2] ?? '';
    // Only audit strings likely displayed on screen (containing CJK or punctuation/UI text, skipping paths/ids).
    if (/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(str)) {
      found.push(str);
    }
  }
  return found;
}

export async function auditProjectQuality(root, project, cues = []) {
  const result = {
    font: { checked: false },
    sprites: { checked: false, flagged: [] },
    warnings: [],
    errors: [],
  };

  if (project.font) {
    const fontPath = localFile(root, project.font);
    const fontBuffer = await readFile(fontPath);
    const supported = parseFontCodepoints(fontBuffer);
    const texts = cues.map((cue) => cue.text || '');
    const sceneFiles = new Set(['src/scenes.js']);
    for (const scene of project.scenes || []) {
      if (scene?.source?.file) sceneFiles.add(scene.source.file);
    }
    for (const rel of sceneFiles) {
      try {
        const src = await readFile(localFile(root, rel), 'utf8');
        texts.push(...extractSceneStringLiterals(src));
      } catch {
        // Optional scene file missing is already validated elsewhere.
      }
    }
    const used = extractVisibleCharacters(texts);
    const missing = used.filter((ch) => !supported.has(ch.codePointAt(0)));
    result.font = {
      checked: true,
      file: project.font,
      glyphs_in_font: supported.size,
      unique_chars_checked: used.length,
      missing_chars: missing,
    };
    if (missing.length) {
      result.errors.push(
        `Font ${project.font} is missing ${missing.length} glyph(s) used in captions/scenes: ${missing.join(' ')}`,
      );
    }
  }

  const assets = Object.entries(project.assets || {});
  const checkedSprites = [];
  const flaggedSprites = [];
  for (const [id, rel] of assets) {
    if (typeof rel !== 'string' || !/\.(png|webp)$/i.test(rel)) continue;
    try {
      const { pixels, width, height } = decodeImageRgba(localFile(root, rel));
      const audit = auditHaloPixels(pixels, width, height);
      if (audit.alpha_clear_fraction < 0.02) continue; // Opaque background, skip halo check.
      const entry = { id, file: rel, ...audit };
      checkedSprites.push(entry);
      if (audit.halo_edge_pixels >= 12 && audit.halo_ratio >= 0.025) {
        flaggedSprites.push(entry);
        result.warnings.push(
          `Sprite "${id}" (${rel}) has ${audit.halo_edge_pixels} bright white edge pixels (${(audit.halo_ratio * 100).toFixed(1)}% of border) — consider re-matting with higher --tolerance or --defringe`,
        );
      }
    } catch {
      // Unreadable assets are caught by project validation.
    }
  }
  result.sprites = {
    checked: true,
    transparent_sprites_checked: checkedSprites.length,
    flagged: flaggedSprites,
  };
  return result;
}
