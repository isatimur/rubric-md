// Render a rubric to one self-contained, print-ready HTML file.
// Each page is a ".sheet" of exactly the paper size. A small inline script
// shrinks the text of a sheet until it fits (data-fit="ok" on <html>).
// Every user string goes through esc() or inline() before it reaches the page.

import { esc, inline, langDir, notesToHtml, num } from './text.mjs';
import { PAPERS, DEFAULT_PAPER, DEFAULT_ORIENTATION, ORIENTATIONS, pageSize } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { labelsFor } from './i18n.mjs';
import { rangeText } from './rubric.mjs';
import { grade, summarize } from './scores.mjs';

export const VIEWS = ['all', 'rubric', 'student', 'sheets', 'summary'];
export const PREVIEW_THEMES = ['academic', 'bright', 'critique'];

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8d9d5;display:flex;flex-direction:column;align-items:center;gap:32px;padding:32px 16px;min-height:100vh}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;padding:var(--pad);
  background:var(--paper);color:var(--ink);font-family:var(--body);font-size:calc(var(--fs) * var(--scale, 1));line-height:1.35;
  overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.18)}
.sheet code{font-family:var(--label);font-size:.92em}
.sh-head{flex:none;display:grid;grid-template-columns:1fr auto;column-gap:2em;align-items:end}
.sh-id{min-width:0}
.sh-kicker{font-family:var(--label)}
.sh-title{font-family:var(--head);font-weight:var(--head-w,700);line-height:1.05;text-wrap:balance}
.sh-sub{margin-top:.3em}
.sh-tag{text-align:end;font-family:var(--label);white-space:nowrap}
.sh-tag b{display:block;font-weight:inherit}
.sh-fields{grid-column:1/-1;display:flex;gap:2.4em;margin-top:1.1em}
.fld{flex:1;display:flex;align-items:flex-end;gap:.6em;border-bottom:.1em solid var(--ink);padding-bottom:.15em;font-family:var(--label)}
.fld.short{flex:.5}
.sh-task{flex:none}
.sh-task p+p,.sh-task p+ul,.sh-task ul+p{margin-top:.4em}
.sh-task ul{padding-inline-start:1.3em}
.sh-main{flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.sh-foot{flex:none;display:flex;gap:2em;align-items:flex-end;justify-content:space-between}
.sh-notes{flex:1}
.sh-notes p+p{margin-top:.3em}
.sh-sign{display:flex;gap:2em;flex:1;font-family:var(--label)}
.sh-sign .fld{flex:1}
.rub{width:100%;flex:1 1 auto;border-collapse:separate;border-spacing:0;table-layout:fixed}
.rub th,.rub td{vertical-align:top;text-align:start}
.rub .col-crit{width:var(--crit-w,17%)}
.crit{position:relative}
.c-idx{display:block;font-family:var(--label)}
.c-name{display:block;font-family:var(--head);font-weight:var(--crit-w-weight,700);line-height:1.15}
.c-w{display:inline-block;font-family:var(--label)}
.c-desc{display:block;margin-top:.35em;font-weight:400}
.h-lvl .l-name{display:block;font-family:var(--head);line-height:1.1}
.h-lvl .l-pts,.l-pts{display:block;font-family:var(--label)}
.h-lvl .l-blurb{display:block;font-weight:400;margin-top:.2em}
.cell{position:relative;line-height:1.32}
.cell.cb{padding-block-end:2.3em}
.cell .box{position:absolute;inset-inline-end:.6em;inset-block-end:.6em}
.cell.blank{min-height:3em}
.cell ul{padding-inline-start:1.1em}
.box{display:inline-block;flex:none;width:1.1em;height:1.1em;border:.13em solid var(--ink);border-radius:var(--box-r,.15em);background:var(--box-bg,transparent);vertical-align:-.15em}
.blocks{flex:1 1 auto;display:flex;flex-direction:column;justify-content:space-between;gap:.6em;min-height:0}
.blk{flex:1 1 0;display:flex;flex-direction:column;min-height:0}
.b-head{display:flex;align-items:baseline;gap:.6em}
.b-head .c-name{flex:1}
.b-rows{flex:1;display:flex;flex-direction:column}
.b-row{flex:1;display:grid;grid-template-columns:var(--lbl-w,9em) 1fr auto;gap:.8em;align-items:start;position:relative}
.b-lvl{display:flex;align-items:baseline;justify-content:space-between;gap:.5em}
.b-row .l-name{font-family:var(--head);line-height:1.1;display:block}
.b-row .l-pts{display:block;white-space:nowrap}
.b-row .b-txt{line-height:1.3}
.b-row .box{margin-top:.1em}
.srows{flex:1 1 auto;display:flex;flex-direction:column;min-height:0}
.srow{flex:1 1 0;display:grid;grid-template-columns:var(--s-crit,22%) 1fr var(--s-score,7.5em);column-gap:1.4em;align-items:center;min-height:0}
.s-crit{min-width:0}
.s-mid{min-width:0}
.s-desc{margin-top:.35em;line-height:1.3}
.s-score{text-align:end;font-family:var(--label)}
.s-score b{display:block;font-size:1.9em;line-height:1;font-weight:700}
.s-score span{display:block}
.meter{display:flex;gap:.25em}
.seg{flex:1;min-width:0;padding:.38em .4em;line-height:1.1;text-align:center;border:.08em solid var(--rule);color:var(--muted);font-family:var(--label)}
.seg.on{border-color:var(--lc);background:var(--lc);color:var(--on,#fff);font-weight:700}
.stotal{flex:none;display:flex;gap:2em;align-items:stretch}
.t-box{display:flex;flex-direction:column;justify-content:center}
.t-box b{font-family:var(--head);font-size:2.4em;line-height:1;font-weight:var(--head-w,700)}
.t-lab{font-family:var(--label);display:block}
.scomment{flex:none;min-height:5.5em;display:flex;flex-direction:column}
.scomment p{margin-top:.3em;line-height:1.4}
.scomment .lines{flex:1;margin-top:.3em;background:repeating-linear-gradient(to bottom,transparent 0,transparent 1.55em,var(--rule) 1.55em,var(--rule) calc(1.55em + .06em))}
.sum{width:100%;border-collapse:separate;border-spacing:0;table-layout:auto}
.sum th,.sum td{text-align:center;padding:var(--rp,.45em) .5em;font-variant-numeric:tabular-nums}
.pbar{display:block;position:relative;height:.3em;margin:.3em auto 0;width:4.2em;background:var(--rule)}
.pbar::after{content:"";position:absolute;inset:0 auto 0 0;width:var(--p);background:var(--accent)}
.sum th:first-child,.sum td:first-child{text-align:start}
.sum thead th{vertical-align:bottom;font-family:var(--head);line-height:1.1}
.sum thead th:nth-last-child(-n+2){white-space:nowrap;overflow-wrap:normal}
.sum .s-pct{font-weight:700}
.sum tfoot th{font-family:var(--label)}
.sum .low{color:var(--muted)}
.dist{flex:1 1 auto;display:flex;flex-direction:column;justify-content:space-around;gap:.4em}
.d-row{display:grid;grid-template-columns:var(--d-crit,24%) 1fr 4em;column-gap:1.2em;align-items:center}
.d-bar{display:flex;height:3.4em;gap:.18em}
.d-seg{display:flex;align-items:center;justify-content:center;min-width:0;background:var(--lc);color:var(--on,#fff);font-family:var(--label);font-weight:700}
.d-mean{text-align:end;font-family:var(--label)}
.legend{display:flex;flex-wrap:wrap;gap:.4em 1.4em;font-family:var(--label);margin-bottom:.8em}
.legend span{display:inline-flex;align-items:center;gap:.45em}
.legend i{width:1em;height:1em;background:var(--lc);display:inline-block}
.star{display:inline-block;width:1em;height:1em;background:currentColor;clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%)}
.preview{display:flex;flex-direction:column;align-items:center;gap:14px}
.frame{width:calc(var(--w) * var(--z));height:calc(var(--h) * var(--z));box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.18)}
.frame .sheet{transform:scale(var(--z));transform-origin:0 0;box-shadow:none}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
body.previews{flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:36px}
@media print{
  html,body{width:var(--w)}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet{box-shadow:none;break-after:page;break-inside:avoid}
  .sheet:last-child{break-after:auto}
}`;

// Shrink the text of a sheet in small steps until its main area fits.
// Runs again after web fonts load and before printing.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.sheet').forEach(function(c){var m=c.querySelector('.sh-main');var s=1;c.style.setProperty('--scale','1');while(m&&m.scrollHeight>m.clientHeight+1&&s>0.5){s=Math.round((s-0.02)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(m&&m.scrollHeight>m.clientHeight+1)bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

// Level colour hooks for the theme CSS: --lc (colour), --on (text on it), --stars (more stars for higher levels).
const lc = (i, n = 0) => `--lc:var(--l${Math.min(i, 5)});--on:var(--o${Math.min(i, 5)},#fff)${n ? `;--stars:${n - i}` : ''}`;
const idx = (i) => String(i + 1).padStart(2, '0');

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/* ---------- page pieces ---------- */

function head(doc, L, { title, kicker, tag, tagSub, fields = '' }) {
  const meta = kicker ?? [doc.course, doc.teacher, doc.date].filter(Boolean).join('  ·  ');
  return `<header class="sh-head">
<div class="sh-id">${meta ? `<p class="sh-kicker" dir="auto">${esc(meta)}</p>` : ''}<h1 class="sh-title" dir="auto">${esc(title)}</h1>${doc.subtitle && !kicker ? `<p class="sh-sub" dir="auto">${esc(doc.subtitle)}</p>` : ''}</div>
<div class="sh-tag"><b>${esc(tag)}</b>${tagSub ? `<span>${esc(tagSub)}</span>` : ''}</div>
${fields}
</header>`;
}

const task = (doc, L) => (doc.intro ? `<div class="sh-task"><span class="t-lab">${esc(L.task)}</span>${notesToHtml(doc.intro)}</div>` : '');

function fields(L) {
  const f = (label, cls = '') => `<div class="fld ${cls}"><span>${esc(label)}</span></div>`;
  return `<div class="sh-fields">${f(L.name)}${f(L.class, 'short')}${f(L.date, 'short')}</div>`;
}

function levelHead(l, doc, L) {
  return `<th class="h-lvl" scope="col" style="${lc(l.rank, doc.levels.length)}" data-i="${l.index}"><span class="l-name" dir="auto">${esc(l.name)}</span><span class="l-pts">${esc(rangeText(l))} ${esc(L.pts)}</span>${l.blurb ? `<span class="l-blurb" dir="auto">${inline(l.blurb)}</span>` : ''}</th>`;
}

function critHead(c, i, doc, tag = 'th') {
  const w = doc.weighted ? `<span class="c-w">${esc(num(c.weight))}%</span>` : '';
  return `<${tag} class="crit" scope="row"><span class="c-idx">${idx(i)}</span><span class="c-name" dir="auto">${esc(c.title)}</span>${w}${c.description ? `<span class="c-desc" dir="auto">${inline(c.description)}</span>` : ''}</${tag}>`;
}

/** The level colour for the three single-point columns: lowest, middle, top. */
const spLevel = (doc, k) => [doc.levels.length - 1, Math.floor((doc.levels.length - 1) / 2), 0][k];
const boxHtml = (on) => (on ? '<i class="box" aria-hidden="true"></i>' : '');
const cellList = (lines) => (lines.length > 1 ? `<ul>${lines.map((t) => `<li dir="auto">${inline(t)}</li>`).join('')}</ul>` : `<span dir="auto">${inline(lines[0] || '')}</span>`);

/** The rubric table, landscape. */
function tableLandscape(doc, L, boxes) {
  const single = doc.mode === 'single-point';
  const cb = boxes ? ' cb' : '';
  if (single) {
    const cols = [L.growth, L.standard, L.exceeds];
    return `<table class="rub rub-single" data-cols="3">
<colgroup><col class="col-crit"><col style="width:26%"><col style="width:34%"><col style="width:26%"></colgroup>
<thead><tr><th class="h-crit" scope="col">${esc(L.criterion)}</th>${cols
      .map((c, k) => `<th class="h-lvl ${['grow', 'std', 'exc'][k]}" scope="col" style="${lc(spLevel(doc, k))}"><span class="l-name" dir="auto">${esc(c)}</span></th>`)
      .join('')}</tr></thead>
<tbody>${doc.criteria
      .map(
        (c, i) => `<tr>${critHead(c, i, doc)}<td class="cell blank grow${cb}">${boxHtml(boxes)}</td><td class="cell std${cb}">${cellList(c.standard)}${boxHtml(boxes)}</td><td class="cell blank exc${cb}">${boxHtml(boxes)}</td></tr>`,
      )
      .join('\n')}</tbody></table>`;
  }
  return `<table class="rub" data-cols="${doc.levels.length}">
<colgroup><col class="col-crit">${doc.levels.map(() => '<col>').join('')}</colgroup>
<thead><tr><th class="h-crit" scope="col">${esc(L.criterion)}</th>${doc.levels.map((l) => levelHead(l, doc, L)).join('')}</tr></thead>
<tbody>${doc.criteria
    .map(
      (c, i) =>
        `<tr>${critHead(c, i, doc)}${doc.levels
          .map((l) => `<td class="cell${cb}" style="${lc(l.rank, doc.levels.length)}" data-i="${l.index}"><span dir="auto">${inline(c.descriptors[l.index])}</span>${boxHtml(boxes)}</td>`)
          .join('')}</tr>`,
    )
    .join('\n')}</tbody></table>`;
}

/** The rubric as stacked blocks, portrait. */
function blocksPortrait(doc, L, boxes) {
  const single = doc.mode === 'single-point';
  const rows = (c) =>
    single
      ? [
          [L.growth, '', lc(spLevel(doc, 0)), 'grow'],
          [L.standard, cellList(c.standard), lc(spLevel(doc, 1)), 'std'],
          [L.exceeds, '', lc(spLevel(doc, 2)), 'exc'],
        ]
          .map(([name, txt, style, cls]) => `<div class="b-row ${cls}" style="${style}"><div class="b-lvl"><span class="l-name" dir="auto">${esc(name)}</span></div><div class="b-txt">${txt}</div>${boxHtml(boxes)}</div>`)
          .join('')
      : doc.levels
          .map(
            (l) =>
              `<div class="b-row" style="${lc(l.rank, doc.levels.length)}" data-i="${l.index}"><div class="b-lvl"><span class="l-name" dir="auto">${esc(l.name)}</span><span class="l-pts">${esc(rangeText(l))} ${esc(L.pts)}</span></div><div class="b-txt" dir="auto">${inline(c.descriptors[l.index])}</div>${boxHtml(boxes)}</div>`,
          )
          .join('');
  return `<div class="blocks">${doc.criteria
    .map(
      (c, i) =>
        `<section class="blk"><header class="b-head"><span class="c-idx">${idx(i)}</span><h2 class="c-name" dir="auto">${esc(c.title)}</h2>${doc.weighted ? `<span class="c-w">${esc(num(c.weight))}%</span>` : ''}</header>${c.description ? `<p class="c-desc" dir="auto">${inline(c.description)}</p>` : ''}<div class="b-rows">${rows(c)}</div></section>`,
    )
    .join('\n')}</div>`;
}

const maxPoints = (doc) => doc.criteria.length * doc.scaleMax;

/** Teacher rubric (kind "rubric") or student version with boxes (kind "student"). */
function rubricSheet(doc, L, ctx, kind) {
  const student = kind === 'student';
  const body = ctx.orientation === 'portrait' ? blocksPortrait(doc, L, student) : tableLandscape(doc, L, student);
  const foot = student
    ? `<footer class="sh-foot"><div class="sh-sign"><div class="fld"><span>${esc(L.mine)}</span><span>/ ${esc(String(maxPoints(doc)))}</span></div><div class="fld"><span>${esc(L.teacher)}</span></div></div></footer>`
    : doc.notes
      ? `<footer class="sh-foot"><div class="sh-notes"><span class="t-lab">${esc(L.notes)}</span>${notesToHtml(doc.notes)}</div></footer>`
      : '';
  const tag = student ? L.checklist : L.rubric;
  const tagSub = `${doc.weighted ? '100% · ' : ''}${maxPoints(doc)} ${L.pts}`;
  const intro = student ? `<p class="sh-sub sh-tick" dir="auto">${esc(L.tick)}</p>` : '';
  return sheet(ctx, kind, `${head(doc, L, { title: doc.title, tag, tagSub, fields: student ? fields(L) : '' })}${task(doc, L)}${intro}<div class="sh-main">${body}</div>${foot}`);
}

function sheet(ctx, kind, inner) {
  return `<section class="sheet sheet-${kind} theme-${ctx.theme.id} orient-${ctx.orientation}" data-kind="${kind}" style="--w:${ctx.size.w}mm;--h:${ctx.size.h}mm">\n${inner}\n</section>`;
}

/** One student's score sheet. */
function scoreSheet(doc, L, ctx, student) {
  const g = grade(doc, student);
  const single = doc.mode === 'single-point';
  const rows = g.rows
    .map((r, i) => {
      const c = r.crit;
      const meter = `<div class="meter">${doc.levels
        .map((l) => `<span class="seg${r.level === l ? ' on' : ''}" style="${lc(l.rank)}" dir="auto">${esc(l.name)}</span>`)
        .join('')}</div>`;
      const desc = r.level ? (single ? cellList(c.standard) : inline(c.descriptors[r.level.index])) : '';
      return `<div class="srow" data-i="${i}"><div class="s-crit"><span class="c-idx">${idx(i)}</span><span class="c-name" dir="auto">${esc(c.title)}</span>${doc.weighted ? `<span class="c-w">${esc(num(c.weight))}%</span>` : ''}</div>
<div class="s-mid">${meter}${desc ? `<p class="s-desc" dir="auto">${desc}</p>` : ''}</div>
<div class="s-score">${r.score === null ? `<b>—</b><span>${esc(L.notGraded)}</span>` : `<b>${esc(num(r.score))}</b><span>${esc(L.of)} ${esc(num(doc.scaleMax))}</span>${doc.weighted ? `<span>${esc(num(r.points))} / ${esc(num(c.w))}</span>` : ''}`}</div></div>`;
    })
    .join('\n');
  const totals = `<div class="stotal"><div class="t-box"><span class="t-lab">${esc(L.total)}</span><b>${g.complete ? esc(num(g.total)) : '—'}</b><span>${esc(L.of)} ${esc(String(g.max))} ${esc(L.pts)}</span></div>
<div class="t-box pct"><span class="t-lab">${esc(L.weighted)}</span><b>${g.complete ? `${esc(num(g.percent))}%` : '—'}</b></div></div>`;
  const comment = `<div class="scomment"><span class="t-lab">${esc(L.comment)}</span>${student.comment ? `<p dir="auto">${inline(student.comment)}</p>` : '<div class="lines"></div>'}</div>`;
  const kicker = [doc.title, student.cls, student.id].filter(Boolean).join('  ·  ');
  return sheet(
    ctx,
    'sheet',
    `${head(doc, L, { title: student.name, kicker, tag: L.sheet, tagSub: [doc.course, doc.date].filter(Boolean).join(' · ') })}<div class="sh-main"><div class="srows">${rows}</div>${totals}${comment}</div>`,
  );
}

/** Class summary: student table pages, then one page of level counts. */
function summarySheets(doc, L, ctx, students) {
  const sum = summarize(doc, students);
  const per = ctx.orientation === 'portrait' ? 24 : 15;
  const pages = [];
  const chunks = [];
  for (let i = 0; i < Math.max(students.length, 1); i += per) chunks.push(sum.graded.slice(i, i + per));
  const heads = `<th scope="col">${esc(L.student)}</th>${doc.criteria.map((c) => `<th scope="col" dir="auto">${esc(c.title)}</th>`).join('')}<th scope="col">${esc(L.total)}</th><th scope="col">%</th>`;
  chunks.forEach((chunk, p) => {
    const last = p === chunks.length - 1;
    const body = chunk
      .map(({ student: s, result: r }) => {
        const cells = r.rows.map((x) => `<td${x.score === null ? ' class="low"' : ''}>${x.score === null ? '—' : esc(num(x.score))}</td>`).join('');
        const bar = r.complete ? `<i class="pbar" style="--p:${Math.max(0, Math.min(100, Math.round(r.percent)))}%"></i>` : '';
        return `<tr><th scope="row"><bdi>${esc(s.name)}</bdi></th>${cells}<td>${r.complete ? `${esc(num(r.total))}` : '—'}</td><td class="s-pct">${r.complete ? `${esc(num(r.percent))}%` : '—'}${bar}</td></tr>`;
      })
      .join('\n');
    const stat = (label, pick, pickTotal, pickPct) =>
      `<tr><th scope="row">${esc(label)}</th>${sum.perCriterion.map((c) => `<td>${c.n ? esc(num(pick(c))) : '—'}</td>`).join('')}<td>${sum.total ? esc(num(pickTotal(sum.total))) : '—'}</td><td>${sum.percent ? `${esc(num(pickPct(sum.percent)))}%` : '—'}</td></tr>`;
    const foot = last
      ? `<tfoot>${stat(L.average, (c) => c.mean, (t) => t.mean, (t) => t.mean)}${stat(L.highest, (c) => c.hi, (t) => t.hi, (t) => t.hi)}${stat(L.lowest, (c) => c.lo, (t) => t.lo, (t) => t.lo)}</tfoot>`
      : '';
    pages.push(
      sheet(
        ctx,
        'summary',
        `${head(doc, L, { title: doc.title, tag: L.summary, tagSub: `${students.length} ${L.students}${chunks.length > 1 ? ` · ${p + 1}/${chunks.length}` : ''}` })}<div class="sh-main"><table class="sum" style="--rp:${chunk.length <= 6 ? 0.95 : chunk.length <= 9 ? 0.7 : 0.42}em"><thead><tr>${heads}</tr></thead><tbody>${body}</tbody>${foot}</table></div>`,
      ),
    );
  });
  const legend = `<div class="legend">${doc.levels.map((l) => `<span style="${lc(l.rank)}"><i></i>${esc(l.name)} (${esc(rangeText(l))})</span>`).join('')}</div>`;
  const rows = sum.perCriterion
    .map((c, i) => {
      const total = c.counts.reduce((t, v) => t + v, 0) || 1;
      return `<div class="d-row"><div class="s-crit"><span class="c-idx">${idx(i)}</span><span class="c-name" dir="auto">${esc(c.crit.title)}</span></div><div class="d-bar">${c.counts
        .map((n, k) => (n ? `<span class="d-seg" style="${lc(doc.levels[k].rank)};flex:${n / total} 1 0">${n}</span>` : ''))
        .join('')}</div><div class="d-mean">${c.n ? `${esc(num(c.mean))} / ${esc(num(doc.scaleMax))}` : '—'}</div></div>`;
    })
    .join('\n');
  pages.push(sheet(ctx, 'distribution', `${head(doc, L, { title: doc.title, tag: L.distribution, tagSub: `${students.length} ${L.students}` })}<div class="sh-main">${legend}<div class="dist">${rows}</div></div>`));
  return pages;
}

function wrapDocument({ doc, themes, ctx, body, webfonts, bodyClass = '' }) {
  const lang = doc.lang || 'en';
  const sheets = (body.match(/<section class="sheet /g) || []).length;
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending" data-sheets="${sheets}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${ctx.size.w}mm ${ctx.size.h}mm;margin:0}
:root{--w:${ctx.size.w}mm;--h:${ctx.size.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

function context(doc, { theme, paper, orientation }) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = paper || doc.paper || DEFAULT_PAPER;
  if (!PAPERS[p]) throw new Error(`unknown paper "${p}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  const o = orientation || doc.orientation || DEFAULT_ORIENTATION;
  if (!ORIENTATIONS.includes(o)) throw new Error(`unknown orientation "${o}"; use one of: ${ORIENTATIONS.join(', ')}`);
  return { theme: t, paper: p, orientation: o, size: pageSize(p, o) };
}

/**
 * Render the rubric and, when students are given, their score sheets and the
 * class summary. Options override the document's theme, paper and orientation.
 */
export function renderRubric(doc, { students = [], theme, paper, orientation, view = 'all', webfonts = true } = {}) {
  if (!VIEWS.includes(view)) throw new Error(`unknown view "${view}"; use one of: ${VIEWS.join(', ')}`);
  const ctx = context(doc, { theme, paper, orientation });
  const L = labelsFor(doc.lang, doc.labels);
  if ((view === 'sheets' || view === 'summary') && !students.length) {
    throw new Error(`--view ${view} needs scores: add "scores: file.csv" to the front matter or pass --scores file.csv`);
  }
  const parts = [];
  if (view === 'all' || view === 'rubric') parts.push(rubricSheet(doc, L, ctx, 'rubric'));
  if (view === 'all' || view === 'student') parts.push(rubricSheet(doc, L, ctx, 'student'));
  if (students.length && (view === 'all' || view === 'sheets')) for (const s of students) parts.push(scoreSheet(doc, L, ctx, s));
  if (students.length && (view === 'all' || view === 'summary')) parts.push(...summarySheets(doc, L, ctx, students));
  return wrapDocument({ doc, themes: [ctx.theme], ctx, body: parts.join('\n'), webfonts });
}

/** The same rubric in several themes, side by side, for the user to pick one. */
export function renderPreview(doc, { themes = PREVIEW_THEMES, paper, orientation, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const base = context(doc, { theme: list[0].id, paper, orientation });
  const L = labelsFor(doc.lang, doc.labels);
  const z = base.orientation === 'portrait' ? 0.34 : 0.33;
  const body = list
    .map((t) => {
      const ctx = { ...base, theme: t };
      return `<figure class="preview"><div class="frame" style="--z:${z}">${rubricSheet(doc, L, ctx, 'rubric')}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`;
    })
    .join('\n');
  return wrapDocument({ doc, themes: list, ctx: base, body, webfonts, bodyClass: 'previews' });
}
