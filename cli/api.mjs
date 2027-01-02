export { inspectProject } from './lib/project-edit.mjs';
export {
  applyProjectPatch,
  patchProject,
  projectChanges,
  projectFiles,
} from './lib/project-operations.mjs';
export { renderProject } from './runtime/render-core.mjs';
export { renderIncremental } from './runtime/render-incremental.mjs';
export { inspectAtlas, inspectPixels } from './lib/atlas.mjs';
export { prepareAtlases } from './lib/atlas-batch.mjs';
export { packAtlasPixels } from './lib/atlas-pack.mjs';
export { processAudio, cutAudio, convertCaptions } from './lib/media.mjs';
export { parseCaptions, clipCaptions, alignCaptionText } from './lib/captions.mjs';
export { captionUtterances, captionRowsAt, shiftCaptions } from './runtime/captions.mjs';
export { collectFrames } from './lib/frames.mjs';
export { validateMedia } from './lib/media-check.mjs';
export { reviewVideo } from './lib/review.mjs';
export { prepareAsset, importAsset, adoptAsset, listAssets } from './lib/assets.mjs';
export { recoverAssetLock } from './lib/asset-catalog.mjs';
export { stateAt, createPoseLibrary, drawPose } from './runtime/sprites.mjs';
export { prepareVideoPreview } from './lib/preview.mjs';
export { analyzeBeats, detectBeatsFromPcm, detectBandOnsetsFromPcm } from './lib/beats.mjs';
export { matteImage, matteRgbaPixels, auditHaloPixels } from './lib/matte.mjs';
export { sliceSheet, sliceRgbaGrid, parseGrid } from './lib/slice.mjs';
export { parseFontCodepoints, auditProjectQuality } from './lib/font-audit.mjs';
export { analyzeGreyscaleFrames, auditVideoMotion } from './lib/video-audit.mjs';
export { generateSfxPack, escapeLavfiExpr, SFX_RECIPES } from './lib/sfx.mjs';
export { activeSfx, buildAudioMixArgs } from './runtime/audio-mix.mjs';
export {
  sceneClock,
  eventAge,
  actionAt,
  cameraAt,
  cameraMatrix,
  cameraPoint,
  withCamera,
  backOut,
  bounceOut,
  nearestBeat,
} from './runtime/animation.mjs';
export {
  springValue,
  popScale,
  squashStretch,
  beatPulse,
  hitStopTime,
  shakeOffset,
  knockbackTransform,
  shockwaveRing,
  pixelSparkles,
  drawTrailArc,
  confettiBurst,
  speedLines,
  flashOverlay,
  beatBounce,
  drawEyeGlow,
  drawSplitPanels,
} from './runtime/juice.mjs';
export {
  createTheme,
  wrapLines,
  drawRoundedBox,
  drawSpeechBubble,
  drawTag,
  drawHpBar,
  drawRhythmMeter,
  drawViewfinder,
  drawFloatingCaption,
} from './runtime/comic-hud.mjs';
export {
  drawBackdrop,
  drawCrispSprite,
  stagePopIn,
  beatScale,
  sceneTransition,
} from './runtime/staging.mjs';
