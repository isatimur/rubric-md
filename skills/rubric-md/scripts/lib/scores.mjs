// Read student scores (CSV, YAML or JSON), check them against the rubric,
// and compute totals, weighted percentages and a class summary.

import { parseCsv } from './csv.mjs';
import { parseYaml } from './yaml.mjs';
import { rangeText } from './rubric.mjs';
import { slug } from './text.mjs';
import { labelsFor } from './i18n.mjs';

const NAME_KEYS = ['student', 'name', 'nom', 'eleve', 'etudiant', 'alumno', 'aluno', 'schuler', 'schulerin', 'schuler-in', 'nome'];
const COMMENT_KEYS = ['comment', 'comments', 'commentaire', 'commentaires', 'comentario', 'comentarios', 'comentario', 'kommentar', 'anmerkung', 'anmerkungen'];
const ID_KEYS = ['id', 'student-id', 'studentid'];
const CLASS_KEYS = ['class', 'classe', 'clase', 'turma', 'klasse', 'group', 'groupe', 'grupo', 'gruppe'];
const IGNORED_KEYS = ['date', 'scores'];

/** The level whose range holds the score, or undefined. */
export function levelFor(doc, score) {
  return doc.levels.find((l) => score >= l.lo && score <= l.hi);
}

/** The criterion a column or key names: by id, by title, or by 1-based position. */
function findCriterion(doc, key) {
  const k = slug(key);
  return doc.criteria.find((c) => c.id === k || slug(c.id) === k || slug(c.title) === k);
}

const allowedText = (doc) => doc.levels.map((l) => rangeText(l)).join(', ');

function readScore(doc, who, crit, raw, errors) {
  if (raw === null || raw === undefined || String(raw).trim() === '') return null;
  const n = typeof raw === 'number' ? raw : Number(String(raw).trim().replace(',', '.'));
  if (!Number.isFinite(n)) {
    errors.push(`${who}: "${crit.id}" is "${raw}", which is not a number`);
    return null;
  }
  if (!levelFor(doc, n)) {
    errors.push(`${who}: "${crit.id}" is ${n}, which fits no level (allowed scores: ${allowedText(doc)})`);
    return n;
  }
  return n;
}

/**
 * Parse scores text. kind is "csv", "yaml" or "json".
 * Returns { students, errors, warnings }. Each student is
 * { name, id, cls, comment, scores: { [criterionId]: number | null }, row }.
 */
export function parseScores(text, kind, doc) {
  const errors = [];
  const warnings = [];
  const students = [];
  const seenCrit = new Set();
  // The rubric's own labels (for example "Élève") count as column names too.
  const L = labelsFor(doc.lang, doc.labels);
  const nameKeys = [...NAME_KEYS, slug(L.student)];
  const commentKeys = [...COMMENT_KEYS, slug(L.comment)];

  if (kind === 'csv') {
    let table;
    try {
      table = parseCsv(text);
    } catch (e) {
      return { students, errors: [`the scores file is not valid CSV: ${e.message}`], warnings };
    }
    if (!table.header.length) return { students, errors: ['the scores file is empty; the first row must name the columns'], warnings };
    const cols = table.header.map((h) => {
      const k = slug(h);
      if (nameKeys.includes(k)) return { type: 'name' };
      if (commentKeys.includes(k)) return { type: 'comment' };
      if (ID_KEYS.includes(k)) return { type: 'id' };
      if (CLASS_KEYS.includes(k)) return { type: 'class' };
      if (IGNORED_KEYS.includes(k)) return { type: 'skip' };
      const c = findCriterion(doc, h);
      if (c) {
        seenCrit.add(c.id);
        return { type: 'score', crit: c };
      }
      errors.push(`column "${h}" matches no criterion (criteria: ${doc.criteria.map((c) => c.id).join(', ')}). Rename the column or remove it.`);
      return { type: 'skip' };
    });
    if (!cols.some((c) => c.type === 'name')) errors.push('the scores file needs a "student" column with each student\'s name');
    table.rows.forEach((cells, r) => {
      const row = r + 2;
      const s = { name: '', id: '', cls: '', comment: '', scores: {}, row };
      cols.forEach((col, i) => {
        const v = (cells[i] ?? '').trim();
        if (col.type === 'name') s.name = v;
        else if (col.type === 'id') s.id = v;
        else if (col.type === 'class') s.cls = v;
        else if (col.type === 'comment') s.comment = v;
        else if (col.type === 'score') s.scores[col.crit.id] = readScore(doc, `row ${row} (${s.name || 'no name'})`, col.crit, v, errors);
      });
      if (!s.name) errors.push(`row ${row}: the student has no name`);
      students.push(s);
    });
  } else {
    let data;
    try {
      data = kind === 'json' ? JSON.parse(text) : parseYaml(text);
    } catch (e) {
      return { students, errors: [`the scores file is not valid ${kind.toUpperCase()}: ${e.message}`], warnings };
    }
    if (data && !Array.isArray(data) && Array.isArray(data.students)) data = data.students;
    if (!Array.isArray(data)) return { students, errors: ['the scores file must be a list of students, each with a "student" name and "scores"'], warnings };
    data.forEach((item, r) => {
      const row = r + 1;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(`student ${row}: must be a map with "student" and "scores"`);
        return;
      }
      const s = { name: '', id: '', cls: '', comment: '', scores: {}, row };
      const raw = { ...item, ...(item.scores && typeof item.scores === 'object' ? item.scores : {}) };
      for (const [key, v] of Object.entries(raw)) {
        const k = slug(key);
        if (key === 'scores' && typeof v === 'object') continue;
        if (nameKeys.includes(k)) s.name = String(v ?? '').trim();
        else if (commentKeys.includes(k)) s.comment = String(v ?? '').trim();
        else if (ID_KEYS.includes(k)) s.id = String(v ?? '').trim();
        else if (CLASS_KEYS.includes(k)) s.cls = String(v ?? '').trim();
        else if (IGNORED_KEYS.includes(k)) continue;
        else {
          const c = findCriterion(doc, key);
          if (!c) errors.push(`student ${row}: "${key}" matches no criterion (criteria: ${doc.criteria.map((x) => x.id).join(', ')})`);
          else {
            seenCrit.add(c.id);
            s.scores[c.id] = readScore(doc, `student ${row} (${s.name || item.student || 'no name'})`, c, v, errors);
          }
        }
      }
      if (!s.name) errors.push(`student ${row}: no "student" name`);
      students.push(s);
    });
  }

  if (!students.length && !errors.length) errors.push('the scores file has a header but no students');
  for (const c of doc.criteria) {
    if (!seenCrit.has(c.id) && students.length) warnings.push(`no scores for criterion "${c.id}"; every student will show it as not graded`);
  }
  const names = new Map();
  for (const s of students) names.set(s.name, (names.get(s.name) || 0) + 1);
  for (const [n, count] of names) if (n && count > 1) warnings.push(`${count} students are called "${n}"; add an id or a surname`);
  for (const s of students) {
    const missing = doc.criteria.filter((c) => s.scores[c.id] === null || s.scores[c.id] === undefined);
    if (missing.length && missing.length < doc.criteria.length) warnings.push(`${s.name || `row ${s.row}`} has no score for ${missing.map((c) => c.id).join(', ')}; the total stays blank`);
  }
  return { students, errors, warnings };
}

/** The scores file kind from its name. */
export function scoresKind(file) {
  const ext = String(file).toLowerCase().match(/\.([a-z]+)$/)?.[1];
  if (ext === 'csv' || ext === 'tsv') return 'csv';
  if (ext === 'yaml' || ext === 'yml') return 'yaml';
  if (ext === 'json') return 'json';
  return null;
}

/** Total, weighted percentage and per-criterion results for one student. */
export function grade(doc, student) {
  const rows = doc.criteria.map((c) => {
    const score = student.scores[c.id];
    const graded = typeof score === 'number' && levelFor(doc, score) !== undefined;
    return {
      crit: c,
      score: graded ? score : null,
      level: graded ? levelFor(doc, score) : null,
      points: graded ? (c.w * score) / doc.scaleMax : null,
    };
  });
  const complete = rows.every((r) => r.score !== null);
  return {
    rows,
    complete,
    total: complete ? rows.reduce((t, r) => t + r.score, 0) : null,
    max: doc.criteria.length * doc.scaleMax,
    percent: complete ? rows.reduce((t, r) => t + r.points, 0) : null,
  };
}

/** Class figures: per-criterion mean, lowest, highest and level counts; mean of the totals. */
export function summarize(doc, students) {
  const graded = students.map((s) => ({ student: s, result: grade(doc, s) }));
  const perCriterion = doc.criteria.map((c, i) => {
    const scores = graded.map((g) => g.result.rows[i].score).filter((v) => v !== null);
    const counts = doc.levels.map((l) => scores.filter((v) => v >= l.lo && v <= l.hi).length);
    return {
      crit: c,
      n: scores.length,
      mean: scores.length ? scores.reduce((t, v) => t + v, 0) / scores.length : null,
      lo: scores.length ? Math.min(...scores) : null,
      hi: scores.length ? Math.max(...scores) : null,
      counts,
    };
  });
  const done = graded.filter((g) => g.result.complete);
  const stat = (pick) => {
    const v = done.map((g) => pick(g.result));
    return v.length ? { mean: v.reduce((t, x) => t + x, 0) / v.length, lo: Math.min(...v), hi: Math.max(...v) } : null;
  };
  return { graded, perCriterion, total: stat((r) => r.total), percent: stat((r) => r.percent), complete: done.length };
}
