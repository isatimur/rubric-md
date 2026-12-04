// Load a rubric file and its scores file from disk. Shared by the CLI and the repo scripts.

import fs from 'node:fs';
import path from 'node:path';
import { parseRubric } from './rubric.mjs';
import { parseScores, scoresKind } from './scores.mjs';

/**
 * Read a rubric (.md) and its scores. The scores file is the `scores` option,
 * or "scores:" in the front matter (relative to the rubric file).
 * Returns { doc, students, errors, warnings, scoresFile }. Throws only when a file cannot be read.
 */
export function loadRubric(file, { scores } = {}) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  const { doc, errors, warnings } = parseRubric(text);
  const out = { doc, students: [], errors: [...errors], warnings: [...warnings], scoresFile: '' };
  if (!doc) return out;
  const scoresFile = scores || (doc.scores ? path.resolve(path.dirname(file), doc.scores) : '');
  out.scoresFile = scoresFile;
  if (!scoresFile || errors.length) return out;
  const kind = scoresKind(scoresFile);
  const name = path.basename(scoresFile);
  if (!kind) out.errors.push(`the scores file "${scoresFile}" must end in .csv, .yaml, .yml or .json`);
  else if (!fs.existsSync(scoresFile)) out.errors.push(`cannot read the scores file ${scoresFile}: no such file`);
  else {
    const r = parseScores(fs.readFileSync(scoresFile, 'utf8'), kind, doc);
    out.students = r.students;
    out.errors.push(...r.errors.map((e) => `${name}: ${e}`));
    out.warnings.push(...r.warnings.map((w) => `${name}: ${w}`));
  }
  return out;
}
