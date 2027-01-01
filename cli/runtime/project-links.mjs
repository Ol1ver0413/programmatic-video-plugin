const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value) => typeof value === 'string' && value.trim().length > 0;
const jsonValue = (value) =>
  value === null ||
  ['string', 'boolean'].includes(typeof value) ||
  (typeof value === 'number' && Number.isFinite(value)) ||
  (Array.isArray(value) && value.every(jsonValue)) ||
  (object(value) && Object.values(value).every(jsonValue));

export function checkProjectLinks(project) {
  const errors = [],
    scenes = Array.isArray(project.scenes) ? project.scenes : [];
  const ids = new Set(scenes.map((scene) => scene?.id));
  for (const scene of scenes) {
    if (!scene) continue;
    if (
      scene.source !== undefined &&
      (!object(scene.source) ||
        !text(scene.source.file) ||
        (scene.source.symbol !== undefined && !text(scene.source.symbol)))
    )
      errors.push(`Scene ${scene.id}: source needs a file and optional symbol`);
    if (
      scene.source?.dependencies !== undefined &&
      (!Array.isArray(scene.source.dependencies) ||
        scene.source.dependencies.some((file) => !text(file)))
    )
      errors.push(`Scene ${scene.id}: source dependencies must be file paths`);
    if (
      scene.assets !== undefined &&
      (!Array.isArray(scene.assets) ||
        scene.assets.some((key) => !text(key) || !Object.hasOwn(project.assets ?? {}, key)))
    )
      errors.push(`Scene ${scene.id}: assets must name registered project assets`);
    if (scene.params !== undefined && (!object(scene.params) || !jsonValue(scene.params)))
      errors.push(`Scene ${scene.id}: params must contain finite JSON values`);
    if (
      scene.events !== undefined &&
      (!object(scene.events) ||
        Object.values(scene.events).some(
          (at) => !Number.isFinite(at) || at < 0 || at > scene.end - scene.start,
        ))
    )
      errors.push(`Scene ${scene.id}: events must use local seconds inside the scene`);
  }
  if (project.rendering?.sceneCache !== undefined && project.rendering.sceneCache !== 'isolated')
    errors.push('rendering.sceneCache must be isolated when specified');
  if (project.captionStyle !== undefined && !['floating', 'bar'].includes(project.captionStyle))
    errors.push('captionStyle must be floating or bar');
  if (
    project.captionTheme !== undefined &&
    (!object(project.captionTheme) || !jsonValue(project.captionTheme))
  )
    errors.push('captionTheme must be a finite JSON object');
  if (project.theme !== undefined && (!object(project.theme) || !jsonValue(project.theme)))
    errors.push('theme must be a finite JSON object');
  if (project.beats !== undefined && project.beats !== null && !text(project.beats))
    errors.push('beats must be a project-relative file path or null');
  if (project.sfx !== undefined) {
    if (!Array.isArray(project.sfx)) errors.push('sfx must be an array');
    else
      for (const [i, cue] of project.sfx.entries()) {
        if (!object(cue) || !text(cue.file))
          errors.push(`SFX ${i + 1}: needs a project-relative file`);
        if (
          !Number.isFinite(cue?.time) ||
          cue.time < 0 ||
          (Number.isFinite(project.duration) && cue.time >= project.duration)
        )
          errors.push(`SFX ${i + 1}: time must be inside the project timeline`);
        if (
          cue?.volume !== undefined &&
          (!Number.isFinite(cue.volume) || cue.volume <= 0 || cue.volume > 4)
        )
          errors.push(`SFX ${i + 1}: volume must be between 0 and 4`);
        if (cue?.duration !== undefined && (!Number.isFinite(cue.duration) || cue.duration <= 0))
          errors.push(`SFX ${i + 1}: duration must be positive`);
      }
  }
  if (project.review !== undefined && !object(project.review))
    errors.push('review must be an object');
  const requirements = project.review?.requirements;
  if (requirements !== undefined) {
    if (!Array.isArray(requirements)) errors.push('review.requirements must be an array');
    else {
      const seen = new Set();
      for (const item of requirements) {
        if (!object(item) || !text(item.id) || seen.has(item.id) || !text(item.text))
          errors.push('Each review requirement needs a unique id and nonempty text');
        if (
          item?.scenes !== undefined &&
          (!Array.isArray(item.scenes) || item.scenes.some((id) => !ids.has(id)))
        )
          errors.push(`Review requirement ${item?.id}: unknown scene`);
        for (const name of ['source', 'reference'])
          if (item?.[name] !== undefined && !text(item[name]))
            errors.push(`Review requirement ${item?.id}: ${name} must be nonempty text`);
        seen.add(item?.id);
      }
    }
  }
  return errors;
}

export function locateScenes(project, { time, scene } = {}) {
  if (time !== undefined && scene !== undefined) throw new Error('Choose --time or --scene');
  if (
    time !== undefined &&
    (!Number.isFinite(Number(time)) || Number(time) < 0 || Number(time) >= project.duration)
  )
    throw new Error('Time must be inside the project timeline');
  const selected = project.scenes.filter((item) =>
    scene !== undefined
      ? item.id === scene
      : time !== undefined
        ? Number(time) >= item.start && Number(time) < item.end
        : true,
  );
  if (!selected.length) throw new Error(`Unknown scene: ${scene}`);
  return selected.map((item) => ({
    ...item,
    source: item.source ?? null,
    params: item.params ?? {},
    assets: (item.assets ?? []).map((key) => ({ id: key, file: project.assets[key] })),
    requirements: (project.review?.requirements ?? []).filter(
      (check) => !check.scenes?.length || check.scenes.includes(item.id),
    ),
  }));
}
