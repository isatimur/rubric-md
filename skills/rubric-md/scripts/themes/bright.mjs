// Bright: a primary-school classroom. Round Fredoka headings, friendly Nunito text,
// every level in its own colour, stars for how high you reached, big round tick boxes.

const INK = '#1b2a5c';
const STAR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%23fff' d='M10 1.4l2.7 5.7 6.1.8-4.5 4.2 1.1 6.1L10 15.1l-5.4 3.1 1.1-6.1L1.2 7.9l6.1-.8z'/%3E%3C/svg%3E\")";

export default {
  id: 'bright',
  label: 'Primary-school bright',
  mood: 'A friendly classroom: round Fredoka headings, one colour per level, stars and big tick circles.',
  fonts: ['Fredoka:wght@400;500;600;700', 'Nunito:wght@400;600;700;800'],
  css: `
.theme-bright{--paper:#ffffff;--ink:${INK};--muted:#4d5b86;--rule:#cfe0f5;--accent:#1c8ee6;
  --head:"Fredoka","Nunito","Arial Rounded MT Bold","Trebuchet MS",sans-serif;--body:"Nunito","Trebuchet MS","Segoe UI",sans-serif;--label:"Fredoka","Nunito",sans-serif;
  --fs:10.4pt;--pad:11mm 13mm 10mm;--crit-w:16%;--head-w:600;--box-r:50%;--box-bg:#fff;
  --l0:#16a05a;--l1:#1c85e8;--l2:#e8940a;--l3:#e5506b;--l4:#7a5af0;--l5:#14a3a8;--o2:#2f1d00;background:#fff}
.theme-bright::before{content:"";position:absolute;inset:4mm;border:.8mm dashed #b9d7f6;border-radius:6mm;pointer-events:none}
.theme-bright .sh-head{margin-bottom:.9em;padding-bottom:.9em;position:relative}
.theme-bright .sh-head::after{content:"";position:absolute;left:0;right:0;bottom:0;height:.9em;border-radius:1em;
  background:linear-gradient(90deg,var(--l0) 0 20%,var(--l1) 20% 40%,var(--l2) 40% 60%,var(--l3) 60% 80%,var(--l4) 80%)}
.theme-bright .sh-head{padding-bottom:1.7em}
.theme-bright .sh-kicker{display:inline-block;background:#e4f1ff;color:${INK};font-weight:500;font-size:.82em;padding:.3em .9em;border-radius:2em;margin-bottom:.55em}
.theme-bright .sh-title{font-size:3.2em;font-weight:600;letter-spacing:.005em;color:${INK}}
.theme-bright .sh-sub{font-size:1.35em;font-weight:700;color:var(--l1)}
.theme-bright .sh-tag{background:var(--l1);color:#fff;border-radius:1.2em;padding:.55em 1.2em;font-size:.95em;font-weight:500;line-height:1.3;transform:rotate(-2deg)}
.theme-bright .sh-tag b{font-size:1.5em;font-weight:600}
.theme-bright .sh-task{background:#fff6dc;border-radius:1em;padding:.6em 1em;margin-bottom:.9em;font-size:1.02em;font-weight:600}
.theme-bright .t-lab{font-family:var(--label);font-weight:600;font-size:.8em;color:var(--l2);margin-bottom:.1em}
.theme-bright .sh-tick{font-weight:700;color:var(--l1);margin:-.3em 0 .6em}
.theme-bright .rub{border-spacing:.45em}
.theme-bright .rub thead th{padding:.5em .6em .6em;border-radius:1em;background:var(--lc,#e4f1ff);color:var(--on,#fff);text-align:center}
.theme-bright .rub thead .h-crit{background:none;color:var(--muted);font-family:var(--label);font-size:.85em;vertical-align:bottom}
.theme-bright .h-lvl::before{content:"";display:block;height:1.05em;width:calc(var(--stars,0) * 1.12em);margin:0 auto .2em;background:${STAR} left center/1.12em 1.05em repeat-x}
.theme-bright .h-lvl.grow{--stars:1}.theme-bright .h-lvl.std{--stars:2}.theme-bright .h-lvl.exc{--stars:3}
.theme-bright .h-lvl .l-name{font-size:1.25em;font-weight:600}
.theme-bright .h-lvl .l-pts{font-size:.85em;font-weight:500;opacity:.92}
.theme-bright .rub tbody th.crit{background:#eaf4ff;border-radius:1em;padding:.7em .8em}
.theme-bright .c-idx{display:inline-grid;place-items:center;width:1.9em;height:1.9em;border-radius:50%;background:${INK};color:#fff;font-size:.8em;margin-bottom:.4em}
.theme-bright .c-name{font-size:1.2em;font-weight:600}
.theme-bright .c-w{margin-top:.35em;background:#fff;border-radius:2em;padding:.05em .6em;font-size:.82em;font-weight:600;color:var(--l1)}
.theme-bright .cell{background:color-mix(in srgb,var(--lc,#1c85e8) 11%,#fff);border-radius:1em;border-top:.9mm solid var(--lc,#1c85e8);padding:.7em .8em;font-weight:600;font-size:1.02em}
.theme-bright .cell.blank{background:#fff;border:.5mm dashed #b9d7f6}
.theme-bright .cell.std{background:color-mix(in srgb,var(--l1) 11%,#fff);border:none;border-top:.9mm solid var(--l1)}
.theme-bright .cell .box{border-color:var(--lc,${INK});border-width:.5mm;width:1.5em;height:1.5em}
.theme-bright .box{width:1.5em;height:1.5em;border-width:.5mm}
.theme-bright .sh-foot{margin-top:.8em;font-weight:700}
.theme-bright .sh-notes{background:#e4f6ec;border-radius:1em;padding:.5em 1em}
.theme-bright .fld{border-bottom:.6mm dotted ${INK};font-weight:600}
.theme-bright .b-head{align-items:center;background:#eaf4ff;border-radius:1em;padding:.25em .8em}
.theme-bright .b-head .c-idx{margin:0}
.theme-bright .b-rows{gap:.3em;margin-top:.3em}
.theme-bright .b-row{background:color-mix(in srgb,var(--lc,#1c85e8) 11%,#fff);border-radius:.9em;border-inline-start:2.2mm solid var(--lc,#1c85e8);padding:.35em .8em .35em .7em;align-items:center;font-weight:600}
.theme-bright .b-row .l-name{font-size:1.1em;font-weight:600;color:${INK}}
.theme-bright .b-row .l-pts{font-size:.8em;color:var(--muted)}
.theme-bright .b-row .box{margin:0}
.theme-bright .srow{margin:.2em 0;padding:.55em .9em;background:#f1f8ff;border-radius:1.1em}
.theme-bright .s-score b{font-family:var(--head);font-size:2.3em;color:var(--accent)}
.theme-bright .s-score{font-size:.85em;font-weight:700}
.theme-bright .seg{border:none;border-radius:2em;background:#dcebfb;color:var(--muted);font-size:.8em;font-weight:700;padding:.5em .3em}
.theme-bright .seg.on{background:var(--lc);color:var(--on,#fff);font-size:.9em;box-shadow:0 .4mm 0 rgba(27,42,92,.25)}
.theme-bright .s-desc{font-weight:600}
.theme-bright .stotal{margin:.7em 0;gap:1em}
.theme-bright .t-box{background:#e4f1ff;border-radius:1.2em;padding:.5em 1.2em}
.theme-bright .t-box.pct{background:var(--l0);color:#fff}
.theme-bright .t-box.pct .t-lab{color:#fff}
.theme-bright .t-box b{font-weight:600;font-size:2.4em}
.theme-bright .scomment{background:#fff6dc;border-radius:1em;padding:.5em 1em;font-weight:600}
.theme-bright .sum thead th{background:#e4f1ff;border-radius:.6em;color:${INK};font-weight:600;padding:.5em}
.theme-bright .sum tbody th,.theme-bright .sum tbody td{border-bottom:.4mm dotted #b9d7f6}
.theme-bright .sum tbody th{font-weight:700}
.theme-bright .sum tfoot th,.theme-bright .sum tfoot td{background:#f1f8ff;font-weight:700}
.theme-bright .sum .s-pct{color:var(--l0);font-weight:800}
.theme-bright .pbar{background:#dcebfb;border-radius:1em;overflow:hidden}
.theme-bright .pbar::after{background:var(--l0)}
.theme-bright .d-seg{border-radius:.9em}
.theme-bright .legend i{border-radius:50%}
.theme-bright .legend{font-weight:700}
.theme-bright.orient-portrait[data-kind="rubric"],.theme-bright.orient-portrait[data-kind="student"]{--pad:9mm 11mm 7.5mm}
.theme-bright.orient-portrait[data-kind="rubric"]::before,.theme-bright.orient-portrait[data-kind="student"]::before{inset:3mm}
.theme-bright.orient-portrait[data-kind="rubric"] .sh-head,.theme-bright.orient-portrait[data-kind="student"] .sh-head{margin-bottom:.5em;padding-bottom:1.15em}
.theme-bright.orient-portrait[data-kind="rubric"] .sh-head::after,.theme-bright.orient-portrait[data-kind="student"] .sh-head::after{height:.6em}
.theme-bright.orient-portrait[data-kind="rubric"] .sh-title,.theme-bright.orient-portrait[data-kind="student"] .sh-title{font-size:2.5em}
.theme-bright.orient-portrait[data-kind="rubric"] .sh-sub,.theme-bright.orient-portrait[data-kind="student"] .sh-sub{font-size:1.15em;margin-top:.1em}
.theme-bright.orient-portrait[data-kind="rubric"] .sh-kicker,.theme-bright.orient-portrait[data-kind="student"] .sh-kicker{margin-bottom:.3em}
.theme-bright.orient-portrait[data-kind="rubric"] .sh-fields,.theme-bright.orient-portrait[data-kind="student"] .sh-fields{margin-top:.5em}
.theme-bright.orient-portrait[data-kind="rubric"] .sh-task,.theme-bright.orient-portrait[data-kind="student"] .sh-task{padding:.35em .8em;margin-bottom:.5em;font-size:.95em}
.theme-bright.orient-portrait[data-kind="rubric"] .sh-tick,.theme-bright.orient-portrait[data-kind="student"] .sh-tick{margin:-.1em 0 .3em}
.theme-bright.orient-portrait[data-kind="rubric"] .blocks,.theme-bright.orient-portrait[data-kind="student"] .blocks{gap:.3em}
.theme-bright.orient-portrait[data-kind="rubric"] .b-rows,.theme-bright.orient-portrait[data-kind="student"] .b-rows{gap:.15em;margin-top:.2em}
.theme-bright.orient-portrait[data-kind="rubric"] .b-row,.theme-bright.orient-portrait[data-kind="student"] .b-row{padding:.2em .7em .2em .6em;--lbl-w:8.2em;gap:.6em}
.theme-bright.orient-portrait[data-kind="rubric"] .b-head,.theme-bright.orient-portrait[data-kind="student"] .b-head{padding:.1em .7em}
.theme-bright.orient-portrait .sh-foot{margin-top:.4em}
`,
};
