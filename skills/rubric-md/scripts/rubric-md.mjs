#!/usr/bin/env node
// rubric-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRubric } from './lib/load.mjs';
import { renderRubric, renderPreview, VIEWS, PREVIEW_THEMES } from './lib/render.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER, ORIENTATIONS, DEFAULT_ORIENTATION } from './lib/papers.mjs';
import { labelsFor } from './lib/i18n.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `rubric-md ${VERSION}: grading criteria in Markdown to a printed rubric and score sheets

Usage:
  rubric-md validate <rubric.md> [--scores scores.csv]
  rubric-md render   <rubric.md> [--scores scores.csv] [--view all|rubric|student|sheets|summary]
                     [--theme <id>] [--paper a4|letter] [--orientation landscape|portrait] [--out rubric.html]
  rubric-md preview  <rubric.md> [--themes a,b,c|all] [--paper ...] [--orientation ...] [--out previews.html]
  rubric-md template <rubric.md>                    (print an empty scores CSV header)
  rubric-md pdf      <rubric.html> [--out rubric.pdf]   (needs Playwright)
  rubric-md themes
  rubric-md help | --version

Themes:      ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:       ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
Orientation: ${ORIENTATIONS.join(', ')} (default ${DEFAULT_ORIENTATION})
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

const list = (file, errors) => `${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`;

/**
 * Read the rubric and its scores. Throws with every problem listed.
 * The scores file is --scores, or "scores:" in the front matter (relative to the rubric).
 */
function load(file, args) {
  if (!file) throw new UsageError('Missing the rubric Markdown file.');
  if (args.scores === true) throw new UsageError('--scores needs a file name.');
  const { doc, students, errors, warnings, scoresFile } = loadRubric(file, { scores: args.scores });
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) throw new Error(list(file, errors));
  return { doc, students, scoresFile };
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: essay.md -> essay.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.(md|markdown)$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      const { doc, students } = load(file, args);
      const bits = [doc.criteria.length === 1 ? '1 criterion' : `${doc.criteria.length} criteria`, plural(doc.levels.length, 'level')];
      if (students.length) bits.push(plural(students.length, 'student'));
      process.stdout.write(`ok: ${file} is valid (${bits.join(', ')})\n`);
      return;
    }
    case 'render': {
      const theme = option(args.theme, THEME_IDS, 'theme');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const orientation = option(args.orientation, ORIENTATIONS, 'orientation');
      const view = option(args.view, VIEWS, 'view');
      const { doc, students } = load(file, args);
      if ((view === 'sheets' || view === 'summary') && !students.length) throw new UsageError(`--view ${view} needs scores: add "scores: file.csv" to the front matter or pass --scores.`);
      const html = renderRubric(doc, { students, theme, paper, orientation, view: view || 'all', webfonts });
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      write(out, html);
      const sheets = (html.match(/<section class="sheet /g) || []).length;
      const t = theme || doc.theme || DEFAULT_THEME;
      const p = paper || doc.paper || DEFAULT_PAPER;
      const o = orientation || doc.orientation || DEFAULT_ORIENTATION;
      process.stdout.write(`wrote ${out}: theme ${t}, ${PAPERS[p].label} ${o}, ${plural(sheets, 'page')}\n`);
      return;
    }
    case 'preview': {
      const { doc } = load(file, args);
      const themes = args.themes === 'all' ? THEME_IDS : typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : PREVIEW_THEMES;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const orientation = option(args.orientation, ORIENTATIONS, 'orientation');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, paper, orientation, webfonts }));
      process.stdout.write(`wrote ${out}: ${plural(themes.length, 'theme preview')} (${themes.join(', ')})\n`);
      return;
    }
    case 'template': {
      const { doc } = load(file, { ...args, scores: undefined });
      const L = labelsFor(doc.lang, doc.labels);
      const en = labelsFor('en');
      // English keeps the short lowercase header; other languages use their own words.
      const head = [L.student === en.student ? 'student' : L.student, ...doc.criteria.map((c) => c.id), L.comment === en.comment ? 'comment' : L.comment];
      process.stdout.write(`${head.join(',')}\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${plural(pages, 'page')}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const rows = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(rows, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
