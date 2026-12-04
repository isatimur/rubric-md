// Read a rubric from Markdown with YAML front matter, and check it.
// Zero dependencies. schema/rubric-md.schema.json describes the front matter,
// and test/engine.test.mjs keeps the schema and this file in step.
//
//   ---
//   title: Persuasive essay
//   theme: academic
//   ---
//   The task, in a few lines.
//
//   ## Levels
//   - Excellent | 4
//   - Good | 3
//
//   ## Criteria
//   ### Thesis (30%)
//   - Excellent: A clear, arguable claim.
//   - Good: A clear claim.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, ORIENTATIONS } from './papers.mjs';
import { parseYaml } from './yaml.mjs';
import { LABEL_KEYS, SECTION_NAMES } from './i18n.mjs';
import { charCount, slug } from './text.mjs';

export const MODES = ['analytic', 'single-point'];
export const FIELDS = ['$schema', 'title', 'subtitle', 'course', 'teacher', 'date', 'lang', 'theme', 'paper', 'orientation', 'mode', 'scores', 'labels'];
export const REQUIRED = ['title'];
export const LIMITS = { title: 120, subtitle: 160, course: 80, teacher: 80, date: 40, intro: 1200, criterionTitle: 80, descriptor: 400, levelName: 30, blurb: 80 };
export const MAX_LEVELS = 6;
export const MAX_CRITERIA = 12;
const TEXT_FIELDS = ['$schema', 'subtitle', 'course', 'teacher', 'date', 'lang', 'scores'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const NUM = '(\\d+(?:[.,]\\d+)?)';
const RANGE = new RegExp(`^${NUM}(?:\\s*[-–—]\\s*${NUM})?(?:\\s*(?:pts?|points?|punkte|pontos|puntos))?$`, 'i');

const toNumber = (s) => Number(String(s).replace(',', '.'));

/** The text of a score range: "4" or "3–4". */
export function rangeText(level) {
  return level.lo === level.hi ? String(level.lo) : `${level.lo}–${level.hi}`;
}

/** Split "---\nfront matter\n---\nbody". Returns { front, body, frontLines }. */
function splitFront(text) {
  const src = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = src.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (!m) return { front: '', body: src, frontLines: 0 };
  return { front: m[1], body: src.slice(m[0].length), frontLines: m[0].split('\n').length - 1 };
}

const sectionKind = (title) => {
  const t = title.trim().toLowerCase();
  return Object.keys(SECTION_NAMES).find((k) => SECTION_NAMES[k].includes(t)) || null;
};

/** Strip a trailing weight "(30%)" and a trailing {id} from a criterion heading, in either order. */
function headingParts(raw) {
  let title = raw.trim();
  let weight;
  let id;
  for (let i = 0; i < 2; i++) {
    const w = title.match(/\s*\((\d+(?:[.,]\d+)?)\s*%\)\s*$/);
    if (w) {
      weight = toNumber(w[1]);
      title = title.slice(0, w.index).trim();
    }
    const k = title.match(/\s*\{([^{}\s]+)\}\s*$/);
    if (k) {
      id = k[1];
      title = title.slice(0, k.index).trim();
    }
  }
  return { title, weight, id };
}

/**
 * Parse and check a rubric. Returns { doc, errors, warnings }.
 * doc is null only when the text cannot be read at all.
 */
export function parseRubric(text) {
  const errors = [];
  const warnings = [];
  const { front, body } = splitFront(String(text ?? ''));
  let meta = {};
  if (front.trim()) {
    try {
      meta = parseYaml(front);
    } catch (e) {
      return { doc: null, errors: [`the front matter is not valid YAML: ${e.message}`], warnings };
    }
    if (!meta || typeof meta !== 'object' || Array.isArray(meta)) {
      return { doc: null, errors: ['the front matter must be a list of "key: value" lines'], warnings };
    }
  }
  for (const key of Object.keys(meta)) {
    if (!FIELDS.includes(key)) errors.push(`unknown front matter field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  for (const key of TEXT_FIELDS) {
    if (meta[key] !== undefined && meta[key] !== null && typeof meta[key] !== 'string') errors.push(`"${key}" must be text`);
  }

  // Walk the body line by line.
  const introLines = [];
  const noteLines = [];
  const levelLines = [];
  const criteria = [];
  let h1 = '';
  let section = 'intro';
  let current = null;
  let lastBullet = null;
  for (const raw of body.split('\n')) {
    const line = raw.replace(/\s+$/, '');
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      const depth = h[1].length;
      lastBullet = null;
      if (depth === 1) {
        h1 ||= h[2].trim();
        continue;
      }
      if (depth === 2) {
        section = sectionKind(h[2]) || `unknown:${h[2].trim()}`;
        current = null;
        if (section.startsWith('unknown:')) {
          errors.push(`unknown section "## ${h[2].trim()}"; use "## Levels", "## Criteria" or "## Notes"`);
        }
        continue;
      }
      if (section === 'criteria') {
        const parts = headingParts(h[2]);
        current = { ...parts, lines: [] };
        criteria.push(current);
        continue;
      }
    }
    if (section === 'intro') introLines.push(line);
    else if (section === 'notes') noteLines.push(line);
    else if (section === 'levels') {
      if (line.trim()) levelLines.push(line.trim());
    } else if (section === 'criteria') {
      if (!current) {
        if (line.trim()) errors.push(`text under "## Criteria" must sit under a "### Criterion name" heading: "${line.trim().slice(0, 40)}"`);
        continue;
      }
      if (!line.trim()) {
        lastBullet = null;
        current.lines.push({ kind: 'blank' });
      } else if (/^[-*•]\s+/.test(line)) {
        lastBullet = { kind: 'bullet', text: line.replace(/^[-*•]\s+/, '').trim() };
        current.lines.push(lastBullet);
      } else if (lastBullet && /^\s/.test(raw)) {
        lastBullet.text += ` ${line.trim()}`;
      } else {
        lastBullet = null;
        current.lines.push({ kind: 'text', text: line.trim() });
      }
    }
  }

  // Levels.
  const levels = [];
  for (const l of levelLines) {
    const m = l.match(/^[-*•]\s+(.*)$/);
    if (!m) {
      errors.push(`level line "${l.slice(0, 40)}" must start with "- " and look like "- Name | 3-4"`);
      continue;
    }
    const [name, range, ...blurb] = m[1].split('|').map((s) => s.trim());
    const r = (range || '').match(RANGE);
    if (!name || !r) {
      errors.push(`level "${m[1].slice(0, 40)}" needs a name and a point range, like "- Excellent | 4" or "- Developing | 1-2"`);
      continue;
    }
    const lo = toNumber(r[1]);
    const hi = r[2] === undefined ? lo : toNumber(r[2]);
    if (hi < lo) errors.push(`level "${name}": the range ${r[1]}-${r[2]} runs backwards`);
    levels.push({ name, lo: Math.min(lo, hi), hi: Math.max(lo, hi), blurb: blurb.join(' | '), index: levels.length });
  }
  if (!levels.length && !errors.some((e) => e.includes('level'))) errors.push('add a "## Levels" section with at least two levels, such as "- Excellent | 4"');
  else if (levels.length < 2 && levels.length > 0) errors.push('a rubric needs at least two levels');
  if (levels.length > MAX_LEVELS) errors.push(`${levels.length} levels; the most a page holds is ${MAX_LEVELS}`);
  const seen = new Set();
  for (const l of levels) {
    if (charCount(l.name) > LIMITS.levelName) errors.push(`level "${l.name.slice(0, 20)}…" has ${charCount(l.name)} characters; the limit is ${LIMITS.levelName}`);
    if (charCount(l.blurb) > LIMITS.blurb) errors.push(`the note on level "${l.name}" has ${charCount(l.blurb)} characters; the limit is ${LIMITS.blurb}`);
    const key = l.name.toLowerCase();
    if (seen.has(key)) errors.push(`two levels are called "${l.name}"`);
    seen.add(key);
  }
  const sorted = [...levels].sort((a, b) => a.lo - b.lo);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].lo <= sorted[i - 1].hi) {
      errors.push(`levels "${sorted[i - 1].name}" (${rangeText(sorted[i - 1])}) and "${sorted[i].name}" (${rangeText(sorted[i])}) overlap`);
    } else if (sorted[i].lo - sorted[i - 1].hi > 1) {
      warnings.push(`no level covers ${sorted[i - 1].hi} to ${sorted[i].lo}: a score in that gap will be rejected`);
    }
  }
  // rank 0 is the top level, whatever order the user lists them in; themes colour by rank.
  [...levels].sort((a, b) => b.hi - a.hi).forEach((l, r) => {
    l.rank = r;
  });
  const scaleMax = levels.length ? Math.max(...levels.map((l) => l.hi)) : 0;
  if (levels.length && scaleMax <= 0) errors.push('the top level must be worth more than 0 points');

  // Mode and criteria.
  const mode = meta.mode ?? 'analytic';
  if (typeof mode !== 'string' || !MODES.includes(mode)) errors.push(`"mode" is "${mode}"; use one of: ${MODES.join(', ')}`);
  const single = mode === 'single-point';
  const levelByName = (s) => {
    const clean = s.replace(/^\*\*(.+?)\*\*/, '$1');
    let best = null;
    for (const l of levels) {
      const m = clean.match(new RegExp(`^${l.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:\\s*(.*)$`, 'i'));
      if (m && (!best || l.name.length > best.level.name.length)) best = { level: l, text: m[1].trim() };
    }
    return best;
  };

  const made = [];
  const ids = new Set();
  for (const c of criteria) {
    if (!c.title) {
      errors.push('a criterion heading has no name');
      continue;
    }
    let id = c.id || slug(c.title) || `c${made.length + 1}`;
    if (ids.has(id)) {
      errors.push(`two criteria share the id "${id}"; add {short-id} to one heading`);
      id = `${id}-${made.length + 1}`;
    }
    ids.add(id);
    const crit = { id, title: c.title, weight: c.weight, description: '', descriptors: levels.map(() => null), standard: [] };
    const free = [];
    for (const ln of c.lines) {
      if (ln.kind === 'blank') continue;
      if (single) {
        crit.standard.push(ln.text);
      } else if (ln.kind === 'text') {
        free.push(ln.text);
      } else {
        const hit = levelByName(ln.text);
        if (!hit) {
          errors.push(`criterion "${c.title}": "${ln.text.slice(0, 40)}" does not start with a level name and a colon (levels: ${levels.map((l) => l.name).join(', ')})`);
        } else {
          if (crit.descriptors[hit.level.index] !== null) errors.push(`criterion "${c.title}": level "${hit.level.name}" is described twice`);
          crit.descriptors[hit.level.index] = hit.text;
        }
      }
    }
    crit.description = free.join(' ');
    if (charCount(c.title) > LIMITS.criterionTitle) errors.push(`criterion "${c.title.slice(0, 30)}…" has ${charCount(c.title)} characters; the limit is ${LIMITS.criterionTitle}`);
    for (const t of [...crit.descriptors, ...crit.standard]) {
      if (t && charCount(t) > LIMITS.descriptor) errors.push(`criterion "${c.title}": a descriptor has ${charCount(t)} characters; the limit is ${LIMITS.descriptor}`);
    }
    if (single) {
      if (!crit.standard.length) errors.push(`criterion "${c.title}" needs the standard in one or two lines under its heading`);
    } else if (levels.length) {
      const missing = levels.filter((l) => crit.descriptors[l.index] === null).map((l) => l.name);
      if (missing.length) errors.push(`criterion "${c.title}" has no descriptor for: ${missing.join(', ')}`);
    }
    made.push(crit);
  }
  if (!made.length) errors.push('add a "## Criteria" section with at least one "### Criterion name" heading');
  if (made.length > MAX_CRITERIA) errors.push(`${made.length} criteria; the most a page holds is ${MAX_CRITERIA}`);

  // Weights: all or none; together 100.
  const withWeight = made.filter((c) => c.weight !== undefined);
  const weighted = withWeight.length > 0;
  if (weighted && withWeight.length !== made.length) {
    errors.push(`only ${withWeight.length} of ${made.length} criteria have a weight; give every criterion one, like "### Thesis (30%)", or none`);
  } else if (weighted) {
    for (const c of made) if (!(c.weight > 0)) errors.push(`criterion "${c.title}": the weight must be above 0`);
    const sum = Math.round(made.reduce((t, c) => t + c.weight, 0) * 1000) / 1000;
    if (Math.abs(sum - 100) > 0.001) {
      errors.push(`the weights add up to ${sum}, not 100 (${made.map((c) => `${c.title} ${c.weight}`).join(', ')})`);
    }
  }
  for (const c of made) c.w = weighted ? c.weight : 100 / made.length;

  // Front matter values.
  if (typeof meta.theme === 'string' && !THEME_IDS.includes(meta.theme)) errors.push(`"theme" is "${meta.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (meta.theme !== undefined && typeof meta.theme !== 'string') errors.push('"theme" must be text');
  if (meta.paper !== undefined && !PAPER_IDS.includes(meta.paper)) errors.push(`"paper" is "${meta.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (meta.orientation !== undefined && !ORIENTATIONS.includes(meta.orientation)) errors.push(`"orientation" is "${meta.orientation}"; use one of: ${ORIENTATIONS.join(', ')}`);
  if (typeof meta.lang === 'string' && !LANG.test(meta.lang)) errors.push(`"lang" is "${meta.lang}"; use a language tag such as "en", "fr" or "ar"`);
  let labels = {};
  if (meta.labels !== undefined && meta.labels !== null) {
    if (typeof meta.labels !== 'object' || Array.isArray(meta.labels)) errors.push('"labels" must be a map such as "labels:\\n  name: Nom"');
    else {
      for (const [k, v] of Object.entries(meta.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`unknown label "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || charCount(v) > 60) errors.push(`label "${k}" must be text of at most 60 characters`);
        else labels[k] = v;
      }
    }
  }

  const title = String(meta.title ?? '').trim() || h1;
  if (!title) errors.push('"title" is required: add "title: ..." to the front matter or a "# Title" line');
  const intro = introLines.join('\n').trim();
  const notes = noteLines.join('\n').trim();
  const limited = { title, subtitle: meta.subtitle, course: meta.course, teacher: meta.teacher, date: meta.date, intro };
  for (const [k, v] of Object.entries(limited)) {
    if (typeof v === 'string' && charCount(v) > LIMITS[k]) errors.push(`"${k}" has ${charCount(v)} characters; the limit is ${LIMITS[k]}`);
  }

  const doc = {
    title,
    subtitle: meta.subtitle || '',
    course: meta.course || '',
    teacher: meta.teacher || '',
    date: meta.date || '',
    lang: meta.lang || 'en',
    theme: meta.theme,
    paper: meta.paper,
    orientation: meta.orientation,
    mode: MODES.includes(mode) ? mode : 'analytic',
    scores: meta.scores || '',
    labels,
    intro,
    notes,
    levels,
    criteria: made,
    scaleMax,
    weighted,
  };
  return { doc, errors, warnings };
}
