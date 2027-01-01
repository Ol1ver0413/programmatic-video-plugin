#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { spawn } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { run, checkAndWrite } from './runtime/project.mjs';
import { context, checkpoint, finish, remember, readMemory } from './lib/workflow.mjs';
import { readJson } from './lib/files.mjs';
import { createProject } from './lib/project-init.mjs';
import { processAudio, convertCaptions, number } from './lib/media.mjs';
import { collectFrames } from './lib/frames.mjs';
import { checkPlayback } from './lib/playback.mjs';
import { processAtlas } from './lib/atlas-batch.mjs';
import { validateMedia } from './lib/media-check.mjs';
import { inspectProject } from './lib/project-edit.mjs';
import { reviewVideo } from './lib/review.mjs';
import { renderProject } from './runtime/render-core.mjs';
import { renderIncremental } from './runtime/render-incremental.mjs';
import { manageAssets } from './lib/assets.mjs';
import { prepareVideoPreview } from './lib/preview.mjs';
import { analyzeBeats } from './lib/beats.mjs';
import { matteImage } from './lib/matte.mjs';
import { sliceSheet } from './lib/slice.mjs';
import { auditProjectQuality } from './lib/font-audit.mjs';
import { generateSfxPack } from './lib/sfx.mjs';

export { parseCaptions, clipCaptions } from './lib/media.mjs';

const pluginRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const projectRoot = (values) => path.resolve(values.project || '.');
const help = `programmatic-video — editable video projects, media tools and personal memory

  init --out DIR [--title TEXT] [--audio FILE | --demo | --duration SECONDS] [--preset hd|vertical|classic] [--with-docs]
  beats --input AUDIO --out FILE.json [--min-gap SECONDS] [--sensitivity NUMBER] [--force]
  slice --input SHEET --grid COLSxROWS --out DIR [--names a,b,...] [--matte] [--color #RRGGBB|auto] [--tolerance NUMBER] [--defringe NUMBER] [--trim] [--padding NUMBER] [--force]
  matte (--input IMAGE | --dir DIR) --out FILE_OR_DIR [--color #RRGGBB|auto] [--tolerance NUMBER] [--defringe NUMBER] [--trim] [--padding NUMBER] [--force]
  sfx --out DIR [--sounds impact,kick,pop,bell,whoosh,shutter,sparkle,riser] [--force]
  context --project DIR [--memory-dir DIR] [--summary]
  project --project DIR [--time SECONDS | --scene ID] [--set PARAMETER --value JSON | --input VIDEO --report REPORT.json]
  project --project DIR --patch EDITS.json|- [--dry-run]
  project --project DIR --files
  review --project DIR --input VIDEO [--report REPORT.json] [--scene ID | --start SECONDS --duration SECONDS] [--out output/qa/DIR]
  review --project DIR --task output/qa/DIR/review-task.json [--result output/qa/DIR/observations.json]
  checkpoint --project DIR --stage STAGE --note TEXT
  preview --project DIR [--port NUMBER] [--input VIDEO [--compare VIDEO --out PAGE.html --write-only]]
  render --project DIR [--stills | --no-stills] [--scene ID | --start SECONDS --duration SECONDS] [--out FILE.mp4] [--profile draft|final] [--master] [--cache | --incremental]
  frames --project DIR [--scene ID --samples NUMBER | --times 0.1,0.4,0.8] [--input FILE.mp4 [--map REPORT.json | --report EXPORT.json]] [--out DIR --resume] [--cache] [--width PIXELS]
  finish --project DIR --input REVIEW.json [--memory-dir DIR]
  memory [--memory-dir DIR]
  remember --key KEY --value TEXT --evidence TEXT --confirmed [--project DIR] [--memory-dir DIR]
  doctor
  audio --input FILE --out FILE.wav --start SECONDS --duration SECONDS [--fade-in SECONDS --fade-out SECONDS]
  audio --mode locate|verify --input FILE --reference FILE --out REPORT.json [--windows SECONDS,... --duration SECONDS] [--sample-rate NUMBER]
  atlas --project DIR --input IMAGE [--columns NUMBER --rows NUMBER | --layout LAYOUT.json] [--alpha-threshold NUMBER] [--out REPORT.json] [--pack IMAGE.png --padding NUMBER] [--register ASSET_ID]
  atlas --project DIR --batch ITEMS.json|- [--resume]
  assets --project DIR [--prepare REQUEST.json|- | --job ID [--import IMAGE | --adopt]]
  assets --project DIR --recover-lock
  captions --input FILE.srt|json|lrc --out FILE.json [--offset SECONDS --duration SECONDS | --map REPORT.json] [--text USER.txt]
  validate --project DIR [--playback] [--audit]
  validate --project DIR --input FILE.mp4 [--audit] [--map REPORT.json | --report EXPORT.json] [--reference-audio FILE --min-correlation NUMBER] [--captions-file FILE --reference-captions FILE] [--out REPORT.json]

Stages: brainstorming, writing-plans, producing-video, finishing-video
init without audio creates a silent starter (8 seconds unless --duration is set).
Range/custom-output/--no-stills renders use the built-in Canvas runtime, preserving project time and skipping custom project postprocessing.
Memory: --memory-dir > PROGRAMMATIC_VIDEO_MEMORY_DIR > PIXEL_VIDEO_MEMORY_DIR > project record > ~/.pixel-video/memory
The agent authors the story, animation, review and preferences; tools execute and store records.`;

function doctor() {
  const report = { node: process.versions.node };
  let ok = Number(process.versions.node.split('.')[0]) >= 20;
  for (const executable of ['ffmpeg', 'ffprobe']) {
    try {
      report[executable] = run(executable, ['-version']).split(/\r?\n/)[0];
    } catch (error) {
      report[executable] = error.message;
      ok = false;
    }
  }
  if (!ok) process.exitCode = 1;
  return {
    ...report,
    browser: 'Use Chrome/Edge via CHROME_PATH or install Chromium in the project',
    ok,
  };
}

async function preview(values) {
  const root = projectRoot(values),
    port = values.port === undefined ? 4173 : number(values.port, 'port');
  if (!Number.isInteger(port) || port < 0 || port > 65535)
    throw new Error('port must be an integer from 0 to 65535');
  if (!values.input && ['compare', 'out', 'write-only'].some((key) => values[key] !== undefined))
    throw new Error('Encoded preview options require --input VIDEO');
  const page = values.input ? await prepareVideoPreview(root, values) : null;
  if (values['write-only']) return { ...page, served: false };
  if (!page) await checkAndWrite(root);
  const { startServer } = await import(pathToFileURL(path.join(root, 'tools/server.mjs')).href);
  const { server, url } = await startServer(port);
  if (page)
    console.log(
      JSON.stringify(
        {
          ...page,
          url: url + '/' + page.file.split('/').map(encodeURIComponent).join('/'),
          pid: process.pid,
          served: true,
        },
        null,
        2,
      ),
    );
  else console.log(url);
  process.once('SIGINT', () => server.close());
  process.once('SIGTERM', () => server.close());
}

async function render(values) {
  if (values.stills && values['no-stills']) throw new Error('Choose --stills or --no-stills');
  if (values.incremental) return renderIncremental(projectRoot(values), values);
  const root = projectRoot(values),
    args = values.stills ? ['--stills'] : [];
  const hosted = [
    'scene',
    'start',
    'duration',
    'out',
    'no-stills',
    'profile',
    'cache',
    'master',
  ].some((key) => values[key] !== undefined);
  if (hosted) return renderProject(root, values);
  const renderer = path.join(root, 'tools/render.mjs');
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [renderer, ...args], {
      cwd: root,
      stdio: 'inherit',
      windowsHide: true,
    });
    child.once('error', reject);
    child.once('exit', (code, signal) =>
      code === 0 ? resolve() : reject(new Error('render stopped: ' + (signal || code))),
    );
  });
}

const commands = {
  review: {
    options: ['project', 'input', 'report', 'scene', 'start', 'duration', 'out', 'task', 'result'],
    project: true,
    run: (values) => reviewVideo(projectRoot(values), values),
  },
  project: {
    options: [
      'project',
      'time',
      'scene',
      'set',
      'value',
      'input',
      'report',
      'patch',
      'dry-run',
      'files',
    ],
    project: true,
    run: (values) => inspectProject(projectRoot(values), values),
  },
  doctor: { options: [], run: doctor },
  init: {
    options: ['out', 'audio', 'demo', 'title', 'duration', 'preset', 'with-docs'],
    run: (values) => createProject(values, path.join(pluginRoot, 'templates/video')),
  },
  beats: {
    options: ['input', 'out', 'min-gap', 'sensitivity', 'force'],
    run: analyzeBeats,
  },
  slice: {
    options: [
      'input',
      'grid',
      'names',
      'out',
      'matte',
      'color',
      'tolerance',
      'defringe',
      'trim',
      'padding',
      'force',
    ],
    run: sliceSheet,
  },
  matte: {
    options: ['input', 'dir', 'out', 'color', 'tolerance', 'defringe', 'trim', 'padding', 'force'],
    run: matteImage,
  },
  sfx: {
    options: ['out', 'sounds', 'force'],
    run: generateSfxPack,
  },
  audio: {
    options: [
      'input',
      'out',
      'start',
      'duration',
      'mode',
      'reference',
      'windows',
      'sample-rate',
      'fade-in',
      'fade-out',
    ],
    run: processAudio,
  },
  atlas: {
    options: [
      'project',
      'input',
      'columns',
      'rows',
      'layout',
      'alpha-threshold',
      'out',
      'pack',
      'padding',
      'register',
      'batch',
      'resume',
    ],
    project: true,
    run: (values) => processAtlas(projectRoot(values), values),
  },
  assets: {
    options: ['project', 'prepare', 'job', 'import', 'adopt', 'recover-lock'],
    project: true,
    run: (values) => manageAssets(projectRoot(values), values),
  },
  captions: {
    options: ['input', 'out', 'offset', 'duration', 'map', 'text'],
    run: convertCaptions,
  },
  validate: {
    options: [
      'project',
      'playback',
      'audit',
      'input',
      'map',
      'reference-audio',
      'min-correlation',
      'captions-file',
      'reference-captions',
      'out',
      'report',
    ],
    run: async (values) => {
      if (values.input) {
        if (values.playback)
          throw new Error('Choose encoded --input checks or source --playback checks');
        const result = await validateMedia(projectRoot(values), values);
        if (!result.ok) process.exitCode = 1;
        return result;
      }
      if (
        [
          'map',
          'reference-audio',
          'min-correlation',
          'captions-file',
          'reference-captions',
          'out',
          'report',
        ].some((name) => values[name] !== undefined)
      )
        throw new Error('Media check options require --input');
      if (values.playback) return checkPlayback(projectRoot(values));
      const checked = await checkAndWrite(projectRoot(values));
      const response = {
        ok: true,
        scenes: checked.project.scenes.length,
        captions: checked.cues.length,
        warnings: [...checked.warnings],
      };
      if (values.audit) {
        const audit = await auditProjectQuality(checked.root, checked.project, checked.cues);
        response.audit = { font: audit.font, sprites: audit.sprites };
        response.warnings.push(...audit.warnings);
        if (audit.errors.length) {
          response.ok = false;
          response.errors = audit.errors;
          process.exitCode = 1;
        }
      }
      return response;
    },
  },
  context: {
    options: ['project', 'memory-dir', 'summary'],
    project: true,
    run: (values) =>
      context(projectRoot(values), values['memory-dir'], { summary: values.summary }),
  },
  checkpoint: {
    options: ['project', 'stage', 'note'],
    project: true,
    run: (values) => checkpoint(projectRoot(values), values.stage, values.note),
  },
  preview: {
    options: ['project', 'port', 'input', 'compare', 'out', 'write-only'],
    project: true,
    run: preview,
  },
  render: {
    options: [
      'project',
      'stills',
      'no-stills',
      'scene',
      'start',
      'duration',
      'out',
      'profile',
      'master',
      'cache',
      'incremental',
    ],
    project: true,
    run: render,
  },
  frames: {
    options: [
      'project',
      'scene',
      'times',
      'samples',
      'input',
      'out',
      'map',
      'report',
      'resume',
      'cache',
      'width',
    ],
    project: true,
    run: (values) => collectFrames(projectRoot(values), values),
  },
  finish: {
    options: ['project', 'input', 'memory-dir'],
    project: true,
    run: async (values) => {
      if (!values.input) throw new Error('finish requires --input REVIEW.json');
      return finish(
        projectRoot(values),
        await readJson(path.resolve(values.input)),
        values['memory-dir'],
      );
    },
  },
  memory: { options: ['memory-dir'], run: (values) => readMemory(values['memory-dir']) },
  remember: {
    options: ['key', 'value', 'evidence', 'confirmed', 'project', 'memory-dir'],
    run: (values) =>
      remember({
        directory: values['memory-dir'],
        key: values.key,
        value: values.value,
        evidence: values.evidence,
        confirmed: values.confirmed,
        project: values.project,
      }),
  },
};

export async function main(argv = process.argv.slice(2)) {
  const booleans = new Set([
    'demo',
    'confirmed',
    'stills',
    'no-stills',
    'playback',
    'resume',
    'summary',
    'dry-run',
    'files',
    'cache',
    'incremental',
    'adopt',
    'write-only',
    'recover-lock',
    'trim',
    'force',
    'matte',
    'master',
    'audit',
    'with-docs',
    'help',
    'version',
  ]);
  const names = new Set([
    ...Object.values(commands).flatMap((command) => command.options),
    ...booleans,
  ]);
  const options = Object.fromEntries(
    [...names].map((name) => [name, { type: booleans.has(name) ? 'boolean' : 'string' }]),
  );
  const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options });
  if (values.version) {
    console.log((await readJson(path.join(pluginRoot, 'package.json'))).version);
    return;
  }
  if (values.help || !positionals.length) {
    console.log(help);
    return;
  }
  const name = positionals[0],
    command = Object.hasOwn(commands, name) ? commands[name] : undefined;
  if (!command || positionals.length !== 1)
    throw new Error('Unknown command: ' + positionals.join(' '));
  for (const option of Object.keys(values))
    if (!command.options.includes(option)) throw new Error(name + ' does not accept --' + option);
  if (command.project && !values.project) throw new Error(name + ' requires --project');
  const result = await command.run(values);
  if (result !== undefined)
    console.log(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
}

if (
  process.argv[1] &&
  realpathSync(path.resolve(process.argv[1])) === fileURLToPath(import.meta.url)
) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
