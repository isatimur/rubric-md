// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/rubric-md/scripts/rubric-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'rubric-md.mjs');
const ENGINE = path.join(root, 'skills', 'rubric-md', 'scripts', 'rubric-md.mjs');
const example = path.join(root, 'examples', 'persuasive-essay.md');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rubric-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, text) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, text);
  return p;
};
const MD = '---\ntitle: T\n---\n## Levels\n- A | 2\n- B | 0-1\n## Criteria\n### Idea (100%) {idea}\n- A: Good.\n- B: Thin.\n';

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0 and counts what it found', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid \(5 criteria, 4 levels, 8 students\)/);
});

test('validate: a bad rubric exits 1 and lists every problem', () => {
  const bad = run(['validate', write('bad.md', MD.replace('(100%)', '(90%)').replace('A | 2', 'A | 0-1').replace('title: T', 'title: T\ntheme: neon'))]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  assert.match(bad.stderr, /weights add up to 90/);
  assert.match(run(['validate', 'missing.md']).stderr, /no such file/);
});

test('validate: a score that fits no level exits 1 and names the row', () => {
  write('s.csv', 'student,idea\nAda,5\n');
  const r = run(['validate', write('s.md', MD.replace('title: T', 'title: T\nscores: s.csv'))]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /s\.csv: row 2 \(Ada\): "idea" is 5/);
  write('ok.csv', 'student,idea\nAda,2\n');
  assert.equal(run(['validate', write('ok.md', MD), '--scores', 'ok.csv']).status, 0);
  assert.match(run(['validate', write('nf.md', MD), '--scores', 'nope.csv']).stderr, /no such file/);
});

test('render writes the HTML file; theme, paper, orientation and view flags apply', () => {
  const out = path.join(tmp, 'out', 'essay.html');
  const r = run(['render', example, '--theme', 'forensics', '--paper', 'letter', '--orientation', 'portrait', '--view', 'sheets', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme forensics, US Letter portrait, 8 pages/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /theme-forensics/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.equal((html.match(/data-kind="sheet"/g) || []).length, 8);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.md', MD);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes; template prints the scores header', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'lab,bright', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
  assert.equal(run(['template', example]).stdout.trim(), 'student,thesis,evidence,organization,style,conventions,comment');
  const fr = path.join(path.dirname(example), 'oral-exam-fr.md');
  assert.equal(run(['template', fr]).stdout.trim(), 'Élève,prononciation,aisance,langue,contenu,interaction,Commentaires');
  // The French header must read back as a valid scores file.
  const frCsv = path.join(tmp, 'fr.md');
  fs.writeFileSync(frCsv, fs.readFileSync(fr, 'utf8').replace(/^scores:.*\n/m, ''));
  const hdr = path.join(tmp, 'fr-scores.csv');
  fs.writeFileSync(hdr, 'Élève,prononciation,aisance,langue,contenu,interaction,Commentaires\nAnna,3,3,3,3,3,Bien\n');
  assert.equal(run(['validate', frCsv, '--scores', hdr]).status, 0);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--orientation', 'tilted']).status, 2);
  assert.equal(run(['render', write('n.md', MD), '--view', 'sheets']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
