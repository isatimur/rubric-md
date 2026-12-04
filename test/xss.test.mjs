// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field of the rubric and the scores, in every theme;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRubric } from '../skills/rubric-md/scripts/lib/rubric.mjs';
import { parseScores } from '../skills/rubric-md/scripts/lib/scores.mjs';
import { renderRubric, renderPreview } from '../skills/rubric-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/rubric-md/scripts/themes/index.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** The only <script> in a page is the fit script; no tag carries an on* handler or a javascript: URL. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe|object|embed|link\s+rel="import")\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

const q = (s) => JSON.stringify(s); // a YAML double-quoted string
const csv = (s) => `"${String(s).replace(/"/g, '""')}"`;

/** A full rubric with `x` in every text field. */
function hostile(x) {
  const md = `---
title: ${q(x)}
subtitle: ${q(x)}
course: ${q(x)}
teacher: ${q(x)}
date: Autumn
labels:
  criterion: ${q(x)}
  total: ${q(x)}
---
${x}

- ${x}

## Levels
- High | 4
- Low | 0-3

## Criteria
### ${x} (100%) {c1}
Note ${x}
- High: ${x}
- Low: ${x}

## Notes
${x}
`;
  const { doc, errors } = parseRubric(md);
  assert.deepEqual(errors, [], `the hostile rubric parses: ${md}`);
  // Level names have a short limit, so set the hostile name after parsing.
  Object.assign(doc.levels[0], { name: x, blurb: x });
  doc.date = x;
  const scoresText = `student,class,id,c1,comment\n${csv(x)},${csv(x)},${csv(x)},4,${csv(x)}\n${csv(x + '2')},,,1,\n`;
  const r = parseScores(scoresText, 'csv', doc);
  assert.deepEqual(r.errors, []);
  return { doc, students: r.students };
}

test('attack strings in every field, theme, orientation and view are escaped', () => {
  for (const attack of ATTACKS) {
    let h;
    try {
      h = hostile(attack);
    } catch (e) {
      e.message += `\n(attack ${attack})`;
      throw e;
    }
    for (const theme of THEME_IDS) {
      for (const orientation of ['landscape', 'portrait']) {
        assertSafe(renderRubric(h.doc, { students: h.students, theme, orientation }), `${theme}/${orientation}: ${attack}`);
      }
    }
    assertSafe(renderPreview(h.doc, { themes: THEME_IDS }), `preview: ${attack}`);
    const single = { ...h.doc, mode: 'single-point', criteria: h.doc.criteria.map((c) => ({ ...c, standard: [attack] })) };
    assertSafe(renderRubric(single, { students: h.students }), `single-point: ${attack}`);
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const { doc } = parseRubric('---\ntitle: T\n---\n## Levels\n- A | 2\n- B | 0-1\n## Criteria\n### C\n- A: a\n- B: b\n');
  doc.lang = 'en" onload="alert(1)';
  const html = renderRubric(doc);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '**', '*', '`', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261204;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  const { doc: base } = parseRubric('---\ntitle: T\n---\n## Levels\n- A | 2\n- B | 0-1\n## Criteria\n### C {c}\n- A: a\n- B: b\n');
  for (let i = 0; i < CASES; i++) {
    const doc = structuredClone(base);
    Object.assign(doc, { title: text(10), subtitle: text(10), course: text(8), teacher: text(8), date: text(5), intro: text(30), notes: text(20) });
    doc.labels = { criterion: text(5), name: text(5) };
    doc.levels.forEach((l) => Object.assign(l, { name: text(6), blurb: text(6) }));
    doc.criteria.forEach((c) => Object.assign(c, { title: text(8), description: text(12), descriptors: [text(12), text(12)], standard: [text(10)] }));
    const students = [{ name: text(8), id: text(4), cls: text(4), comment: text(20), scores: { c: i % 2 ? 2 : 1 }, row: 1 }];
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderRubric(doc, { students, theme, orientation: i % 3 ? 'landscape' : 'portrait' }), `case ${i}`);
      doc.mode = 'single-point';
      assertSafe(renderRubric(doc, { students, theme }), `case ${i} single`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i})`;
      throw e;
    }
  }
});
