import { spawnSync } from 'node:child_process';

export function encodePng(pixels, width, height) {
  const result = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-v',
      'error',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      `${width}x${height}`,
      '-i',
      'pipe:0',
      '-frames:v',
      '1',
      '-c:v',
      'png',
      '-f',
      'image2pipe',
      'pipe:1',
    ],
    { input: pixels, windowsHide: true, timeout: 30000, maxBuffer: 256 * 1024 * 1024 },
  );
  if (result.error || result.status !== 0 || !result.stdout.length)
    throw new Error(result.error?.message || result.stderr.toString() || 'PNG encoding failed');
  return result.stdout;
}
