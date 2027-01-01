export function renderSpec(project, { profile = 'final' } = {}) {
  if (!['draft', 'final'].includes(profile))
    throw new Error('Render profile must be draft or final');
  const maxDim = Math.max(project.width, project.height);
  const upscaledPixelArt =
    project.pixelArt !== false &&
    project.logicalWidth < project.width &&
    project.logicalHeight < project.height;

  let width = project.width;
  let height = project.height;

  if (profile === 'draft' && maxDim > 960) {
    if (upscaledPixelArt) {
      let scale = Math.max(
        1,
        Math.floor(960 / Math.max(project.logicalWidth, project.logicalHeight)),
      );
      if ((project.logicalWidth * scale) % 2 || (project.logicalHeight * scale) % 2) scale++;
      scale = Math.min(project.width / project.logicalWidth, scale);
      width = Math.round(project.logicalWidth * scale);
      height = Math.round(project.logicalHeight * scale);
    } else {
      const targetMax = 640;
      const gcd = (a, b) => (b ? gcd(b, a % b) : a);
      const divisor = gcd(project.width, project.height);
      const unitW = project.width / divisor;
      const unitH = project.height / divisor;
      let units = Math.max(1, Math.floor(targetMax / Math.max(unitW, unitH)));
      if ((unitW * units) % 2 || (unitH * units) % 2) units = Math.max(2, units - 1);
      width = Math.min(project.width, unitW * units);
      height = Math.min(project.height, unitH * units);
      if (width % 2) width = Math.max(2, width - 1);
      if (height % 2) height = Math.max(2, height - 1);
    }
  }

  return {
    profile,
    width,
    height,
    fps: project.fps,
    preset: profile === 'draft' ? 'veryfast' : 'medium',
    crf: profile === 'draft' ? 25 : 19,
  };
}
