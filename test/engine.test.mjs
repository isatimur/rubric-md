// Engine tests: YAML and CSV readers, rubric parsing and checks, scores, grading,
// rendering, direction, themes, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseYaml } from '../skills/rubric-md/scripts/lib/yaml.mjs';
import { parseCsv } from '../skills/rubric-md/scripts/lib/csv.mjs';
import { parseRubric, LIMITS, REQUIRED, FIELDS } from '../skills/rubric-md/scripts/lib/rubric.mjs';
import { parseScores, grade, summarize } from '../skills/rubric-md/scripts/lib/scores.mjs';
import { loadRubric } from '../skills/rubric-md/scripts/lib/load.mjs';
import { renderRubric, renderPreview } from '../skills/rubric-md/scripts/lib/render.mjs';
import { inline, textDir, langDir, esc, slug } from '../skills/rubric-md/scripts/lib/text.mjs';
import { PAPER_IDS, ORIENTATIONS, pageSize } from '../skills/rubric-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/rubric-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.md'));

export const MINI = `---
title: Mini
---
Task text.

## Levels
- High | 4
- Mid | 2-3
- Low | 0-1

## Criteria
### Ideas (60%) {ideas}
- High: Bold.
- Mid: Fine.
- Low: Thin.

### Craft (40%) {craft}
- High: Neat.
- Mid: Tidy enough.
- Low: Rough.
`;

const parse = (text) => parseRubric(text);
const must = (text) => {
  const r = parse(text);
  assert.deepEqual(r.errors, []);
  return r.doc;
};

test('there are five examples and each one is valid with its scores', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) {
    const r = loadRubric(path.join(root, 'examples', f));
    assert.deepEqual(r.errors, [], f);
    assert.ok(r.students.length > 0, `${f} has scores`);
  }
});

test('yaml: maps, lists, flow, quotes, comments, block text', () => {
  assert.deepEqual(parseYaml('a: 1\nb: "x: y"\nc: [1, two, "3"]\nd: {k: v, n: 2.5}\n# c\ne: true # tail'), { a: 1, b: 'x: y', c: [1, 'two', '3'], d: { k: 'v', n: 2.5 }, e: true });
  assert.deepEqual(parseYaml('- a: 1\n  b: 2\n- a: 3\n  nested:\n    z: 9'), [{ a: 1, b: 2 }, { a: 3, nested: { z: 9 } }]);
  assert.deepEqual(parseYaml('t: |\n  one\n  two\nu: x'), { t: 'one\ntwo', u: 'x' });
  assert.throws(() => parseYaml('a:\n\tb: 1'), /tabs/);
  assert.throws(() => parseYaml('a: {b: 1'), /unclosed/);
  assert.equal(parseYaml(''), null);
});

test('csv: quotes, commas in quotes, semicolons, BOM, blank lines', () => {
  const t = parseCsv('\ufeffname,note\r\n"Smith, A","said ""hi"""\r\n\r\nB,\r\n');
  assert.deepEqual(t.header, ['name', 'note']);
  assert.deepEqual(t.rows, [['Smith, A', 'said "hi"'], ['B', '']]);
  assert.equal(parseCsv('a;b\n1,5;2').delimiter, ';');
  assert.throws(() => parseCsv('a,b\n"open'), /not closed/);
});

test('rubric: levels, criteria, weights, ids', () => {
  const doc = must(MINI);
  assert.equal(doc.title, 'Mini');
  assert.equal(doc.intro, 'Task text.');
  assert.deepEqual(doc.levels.map((l) => [l.name, l.lo, l.hi, l.rank]), [['High', 4, 4, 0], ['Mid', 2, 3, 1], ['Low', 0, 1, 2]]);
  assert.equal(doc.scaleMax, 4);
  assert.deepEqual(doc.criteria.map((c) => [c.id, c.weight]), [['ideas', 60], ['craft', 40]]);
  assert.equal(doc.criteria[0].descriptors[1], 'Fine.');
  assert.equal(doc.weighted, true);
});

test('rubric: levels listed lowest first still rank the top level first', () => {
  const doc = must(MINI.replace('- High | 4\n- Mid | 2-3\n- Low | 0-1', '- Low | 0-1\n- Mid | 2-3\n- High | 4'));
  assert.deepEqual(doc.levels.map((l) => l.rank), [2, 1, 0]);
});

test('rubric: weights must be all or none, and add up to 100', () => {
  assert.match(parse(MINI.replace('(60%)', '(70%)')).errors.join(), /add up to 110, not 100/);
  assert.match(parse(MINI.replace(' (40%)', '')).errors.join(), /only 1 of 2 criteria have a weight/);
  const equal = must(MINI.replace(' (60%)', '').replace(' (40%)', ''));
  assert.equal(equal.weighted, false);
  assert.equal(equal.criteria[0].w, 50);
});

test('rubric: every problem has a fix-it message', () => {
  assert.match(parse('---\ntitle: x\n---\n## Criteria\n### A\n- B: c').errors.join(), /Levels/);
  assert.match(parse(MINI.replace('- Low: Thin.', '')).errors.join(), /no descriptor for: Low/);
  assert.match(parse(MINI.replace('- Low: Thin.', '- Lowest: Thin.')).errors.join(), /does not start with a level name/);
  assert.match(parse(MINI.replace('0-1', '1-2')).errors.join(), /overlap/);
  assert.match(parse(MINI.replace('2-3', '3-2')).errors.join(), /overlap|backwards/);
  assert.match(parse(MINI.replace('- Low | 0-1', '- Low | many')).errors.join(), /needs a name and a point range/);
  assert.match(parse(MINI.replace('title: Mini\n', '')).errors.join(), /"title" is required/);
  assert.match(parse(MINI.replace('title: Mini', 'title: Mini\ncolour: red')).errors.join(), /unknown front matter field "colour"/);
  assert.match(parse(MINI.replace('title: Mini', 'title: Mini\ntheme: neon')).errors.join(), /"theme" is "neon"/);
  assert.match(parse(MINI.replace('title: Mini', 'title: Mini\npaper: a3')).errors.join(), /"paper" is "a3"/);
  assert.match(parse(MINI.replace('title: Mini', 'title: Mini\nmode: wide')).errors.join(), /"mode"/);
  assert.match(parse(MINI.replace('title: Mini', 'title: Mini\nlang: english!')).errors.join(), /"lang"/);
  assert.match(parse(MINI.replace('title: Mini', `title: ${'x'.repeat(121)}`)).errors.join(), /121 characters; the limit is 120/);
  assert.match(parse(MINI + '\n## Extras\nx').errors.join(), /unknown section/);
  assert.match(parse('---\ntitle: [\n---\n').errors.join(), /not valid YAML/);
  assert.match(parse(MINI.replace('title: Mini', 'title: Mini\nlabels:\n  nope: x')).errors.join(), /unknown label "nope"/);
});

test('rubric: a gap between levels warns', () => {
  assert.match(parse(MINI.replace('0-1', '0')).warnings.join(), /no level covers 0 to 2/);
});

test('rubric: single-point mode takes the standard text', () => {
  const doc = must(`---\ntitle: S\nmode: single-point\n---\n## Levels\n- Not yet | 0-1\n- Meets | 2\n- Exceeds | 3\n## Criteria\n### Clear voice\n- Speaks slowly.\n- Looks up.\n`);
  assert.deepEqual(doc.criteria[0].standard, ['Speaks slowly.', 'Looks up.']);
  assert.match(parse(`---\ntitle: S\nmode: single-point\n---\n## Levels\n- A | 1\n- B | 2\n## Criteria\n### C\n`).errors.join(), /needs the standard/);
});

test('rubric: section names and level names work in French', () => {
  const doc = must(`---\ntitle: T\nlang: fr\n---\n## Niveaux\n- Très bien | 5\n- Fragile | 0-4\n## Critères\n### Aisance {a}\n- Très bien : Fluide.\n- Fragile: Hachée.\n`);
  assert.equal(doc.criteria[0].descriptors[0], 'Fluide.');
});

function scores(csv, doc = must(MINI)) {
  return parseScores(csv, 'csv', doc);
}

test('scores: csv columns match ids or titles; totals and weighted percent', () => {
  const doc = must(MINI);
  const r = scores('student,ideas,Craft,comment\nAda,4,3,"Good, clear"\nBo,2,1,\n', doc);
  assert.deepEqual(r.errors, []);
  assert.equal(r.students[0].comment, 'Good, clear');
  const g = grade(doc, r.students[0]);
  assert.equal(g.total, 7);
  assert.equal(g.max, 8);
  // ideas 4/4 of 60 + craft 3/4 of 40 = 60 + 30
  assert.equal(g.percent, 90);
  assert.equal(g.rows[1].level.name, 'Mid');
  const s = summarize(doc, r.students);
  assert.equal(s.perCriterion[0].mean, 3);
  assert.deepEqual(s.perCriterion[0].counts, [1, 1, 0]);
  assert.equal(s.percent.mean, (90 + (2 / 4) * 60 + (1 / 4) * 40) / 2);
});

test('scores: a score outside every level is an error that lists the allowed scores', () => {
  const r = scores('student,ideas,craft\nAda,9,3\nBo,2.5,1\nCy,1.5,0\n');
  assert.equal(r.errors.length, 2);
  assert.match(r.errors[0], /row 2 \(Ada\): "ideas" is 9, which fits no level \(allowed scores: 4, 2–3, 0–1\)/);
  assert.match(r.errors[1], /Cy/);
});

test('scores: unknown columns, bad numbers, missing names and blanks', () => {
  assert.match(scores('student,idea,craft\nAda,1,1').errors.join(), /column "idea" matches no criterion/);
  assert.match(scores('student,ideas,craft\nAda,abc,1').errors.join(), /not a number/);
  assert.match(scores('ideas,craft\n1,1').errors.join(), /needs a "student" column/);
  const r = scores('student,ideas,craft\nAda,4,\n');
  assert.deepEqual(r.errors, []);
  assert.match(r.warnings.join(), /no score for craft/);
  const doc = must(MINI);
  assert.equal(grade(doc, r.students[0]).total, null);
  assert.equal(grade(doc, r.students[0]).percent, null);
});

test('scores: semicolon files with decimal commas, and yaml and json', () => {
  const doc = must(MINI.replace('0-1', '0-1.5'));
  const csv = scores('student;ideas;craft\nAda;1,5;4\n', doc);
  assert.deepEqual(csv.errors, []);
  assert.equal(csv.students[0].scores.ideas, 1.5);
  const y = parseScores('- student: Ada\n  scores: {ideas: 4, craft: 2}\n  comment: Fine\n- student: Bo\n  ideas: 2\n  craft: 3', 'yaml', doc);
  assert.deepEqual(y.errors, []);
  assert.equal(y.students[1].scores.craft, 3);
  const j = parseScores(JSON.stringify({ students: [{ student: 'Ada', scores: { ideas: 4, craft: 4 } }] }), 'json', doc);
  assert.deepEqual(j.errors, []);
  assert.match(parseScores('- student: A\n  scores: {zzz: 1}', 'yaml', doc).errors.join(), /matches no criterion/);
});

test('render: one sheet per page, sized for the paper and orientation', () => {
  const r = loadRubric(path.join(root, 'examples', 'persuasive-essay.md'));
  for (const paper of PAPER_IDS) {
    for (const orientation of ORIENTATIONS) {
      const html = renderRubric(r.doc, { students: r.students, paper, orientation, theme: 'lab' });
      const { w, h } = pageSize(paper, orientation);
      assert.match(html, new RegExp(`@page\\{size:${w}mm ${h}mm;margin:0\\}`));
      // rubric + student + one per student + summary + distribution
      assert.equal((html.match(/<section class="sheet /g) || []).length, 2 + r.students.length + 2);
      assert.match(html, /data-fit="pending"/);
    }
  }
});

test('render: views pick the pages; sheets need scores', () => {
  const r = loadRubric(path.join(root, 'examples', 'persuasive-essay.md'));
  const count = (view, students = r.students) => (renderRubric(r.doc, { students, view }).match(/<section class="sheet /g) || []).length;
  assert.equal(count('rubric'), 1);
  assert.equal(count('student'), 1);
  assert.equal(count('sheets'), r.students.length);
  assert.equal(count('all', []), 2);
  assert.throws(() => renderRubric(r.doc, { view: 'sheets' }), /needs scores/);
  assert.throws(() => renderRubric(r.doc, { view: 'poster' }), /unknown view/);
});

test('render: the student version has a tick box in every cell; the teacher version has none', () => {
  const doc = must(MINI);
  const html = renderRubric(doc, { view: 'student', webfonts: false });
  assert.equal((html.match(/<i class="box"/g) || []).length, 6);
  assert.doesNotMatch(renderRubric(doc, { view: 'rubric' }), /class="box"/);
  const portrait = renderRubric(doc, { view: 'student', orientation: 'portrait' });
  assert.equal((portrait.match(/<i class="box"/g) || []).length, 6);
  assert.match(portrait, /class="blocks"/);
});

test('render: options override the document; unknown values throw', () => {
  const doc = must(MINI.replace('title: Mini', 'title: Mini\ntheme: lab'));
  assert.match(renderRubric(doc), /theme-lab/);
  assert.match(renderRubric(doc, { theme: 'bright' }), /class="sheet sheet-rubric theme-bright/);
  assert.throws(() => renderRubric(doc, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderRubric(doc, { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderRubric(doc, { orientation: 'tilted' }), /unknown orientation/);
  assert.doesNotMatch(renderRubric(doc, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderRubric(doc), /fonts\.googleapis/);
});

test('preview: one rubric per theme, with labels', () => {
  const doc = must(MINI);
  const html = renderPreview(doc);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, 3);
  assert.equal((renderPreview(doc, { themes: THEME_IDS }).match(/<figure/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(renderPreview(doc, { themes: [id] }), new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
});

test('labels follow lang and can be overridden', () => {
  const doc = must(MINI.replace('title: Mini', 'title: Mini\nlang: fr\nlabels:\n  criterion: Compétence'));
  const html = renderRubric(doc, { view: 'rubric' });
  assert.match(html, /Compétence/);
  assert.match(html, /<html lang="fr" dir="ltr"/);
  assert.match(renderRubric(must(MINI), { view: 'rubric' }), />Criterion</);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = must(MINI.replace('title: Mini', 'title: تقييم المقال\nlang: ar').replace('Ideas', 'الأفكار').replace('Bold.', 'جريئة.'));
  const html = renderRubric(doc, { view: 'rubric' });
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="sh-title" dir="auto">تقييم المقال<\/h1>/);
  assert.match(html, /جريئة\./);
  const cjk = must(MINI.replace('Ideas', '論点').replace('Bold.', '大胆な主張。'));
  assert.match(renderRubric(cjk, { view: 'rubric' }), /論点/);
  assert.equal(slug('Éléments clés'), 'elements-cles');
  assert.equal(slug('論点'), '論点');
});

test('inline markdown: bold, italic, code; text stays escaped', () => {
  assert.equal(inline('a **b** *c* `d`'), 'a <strong>b</strong> <em>c</em> <code>d</code>');
  assert.equal(inline('<i>x</i> **<b>**'), '&lt;i&gt;x&lt;/i&gt; <strong>&lt;b&gt;</strong>');
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/rubric-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/rubric-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/rubric-md.schema.json to skills/rubric-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.orientation.enum, ORIENTATIONS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.deepEqual(Object.keys(schema.properties), FIELDS);
  for (const k of ['title', 'subtitle', 'course', 'teacher', 'date']) assert.equal(schema.properties[k].maxLength, LIMITS[k], k);
});
