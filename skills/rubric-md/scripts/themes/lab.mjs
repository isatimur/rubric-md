// Lab: a science notebook. Graph paper, a red margin line, Space Mono labels,
// Plex Sans text and handwriting (Caveat) for weights and teacher comments.

const INK = '#17265a';
const RED = '#d23c4a';
const GRID = '#a9c5ea';

export default {
  id: 'lab',
  label: 'Science lab notebook',
  mood: 'A lab notebook: graph paper, red margin line, mono labels and handwritten notes.',
  fonts: ['Space+Mono:wght@400;700', 'IBM+Plex+Sans:wght@400;500;600', 'Caveat:wght@500;700'],
  css: `
.theme-lab{--paper:#fcfdff;--ink:${INK};--muted:#4b5a86;--rule:#9fb8dc;--accent:${RED};
  --head:"Space Mono","SF Mono",Menlo,Consolas,monospace;--body:"IBM Plex Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans CJK JP",sans-serif;--label:"Space Mono","SF Mono",Menlo,Consolas,monospace;
  --hand:"Caveat","Segoe Script","Bradley Hand",cursive;--fs:9pt;--pad:12mm 12mm 11mm 21mm;--crit-w:19%;--head-w:700;--box-r:.12em .25em .15em .3em;--box-bg:#fff;
  --l0:#14804f;--l1:#1f4fbf;--l2:#b7710f;--l3:#c8402a;--l4:#8a2fa0;--l5:#2a8a9a;
  background-color:#fcfdff;background-image:linear-gradient(${GRID} .22mm,transparent .22mm),linear-gradient(90deg,${GRID} .22mm,transparent .22mm);background-size:5mm 5mm;background-position:-1mm 3mm}
.theme-lab::before{content:"";position:absolute;top:0;bottom:0;left:15mm;width:.35mm;background:${RED};opacity:.75}
.theme-lab::after{content:"";position:absolute;top:-3mm;right:22mm;width:30mm;height:9mm;background:rgba(246,214,110,.65);transform:rotate(3deg);box-shadow:0 .3mm .6mm rgba(0,0,0,.12)}
.theme-lab .sh-head{margin-bottom:.9em;padding-bottom:.6em;border-bottom:.45mm solid ${INK}}
.theme-lab .sh-kicker{font-size:.72em;text-transform:uppercase;letter-spacing:.06em;color:${RED};margin-bottom:.55em}
.theme-lab .sh-title{font-size:2.45em;line-height:1.05;letter-spacing:-.04em}
.theme-lab .sh-sub{font-family:var(--hand);font-size:1.9em;line-height:1;color:${RED};transform:rotate(-1deg);transform-origin:left;font-weight:600}
.theme-lab .sh-tag{font-size:.72em;text-transform:uppercase;letter-spacing:.06em;border:.4mm solid ${INK};padding:.55em .9em;background:#fff;transform:rotate(1.5deg);line-height:1.4}
.theme-lab .sh-tag b{font-size:1.5em;letter-spacing:-.02em}
.theme-lab .sh-task{background:rgba(255,255,255,.86);border:.3mm solid ${INK};padding:.6em .9em .7em;margin-bottom:.9em;font-size:1.02em;max-width:84%;border-radius:.2em .4em .25em .5em}
.theme-lab .t-lab{font-family:var(--label);font-size:.68em;text-transform:uppercase;letter-spacing:.1em;color:${RED};font-weight:700;margin-bottom:.25em}
.theme-lab .sh-tick{font-family:var(--hand);font-size:1.5em;color:${RED};margin:-.35em 0 .35em;line-height:1}
.theme-lab .rub{background:rgba(255,255,255,.88);border:.4mm solid ${INK}}
.theme-lab .rub thead th{padding:.6em .7em;background:#e7f0fb;border-bottom:.4mm solid ${INK};border-inline-start:.2mm solid ${INK}}
.theme-lab .rub thead .h-crit{font-family:var(--label);font-size:.7em;text-transform:uppercase;letter-spacing:.08em;vertical-align:bottom;border-inline-start:none}
.theme-lab .h-lvl .l-name{font-size:1.05em;font-weight:700;color:var(--lc,${INK});letter-spacing:-.02em}
.theme-lab .h-lvl .l-pts{font-size:.7em;color:var(--muted);margin-top:.3em}
.theme-lab .rub tbody th,.theme-lab .rub tbody td{padding:.65em .75em;border-top:.2mm solid ${INK};border-inline-start:.2mm solid ${INK}}
.theme-lab .rub tbody th.crit{border-inline-start:none}
.theme-lab .c-idx{font-size:.7em;color:var(--muted);margin-bottom:.25em}
.theme-lab .c-idx::before{content:"#"}
.theme-lab .c-name{font-size:.98em;font-weight:700;letter-spacing:-.03em;line-height:1.2}
.theme-lab .c-w{font-family:var(--hand);font-size:1.7em;line-height:1;color:${RED};border:.35mm solid ${RED};border-radius:50%/45%;padding:.02em .35em;margin-top:.25em;transform:rotate(-4deg);font-weight:700}
.theme-lab .c-desc{font-size:.9em;color:var(--muted)}
.theme-lab .cell{font-size:1em;border-top:.2mm solid ${INK}}
.theme-lab .cell::before{content:"";position:absolute;inset-inline-start:0;top:0;bottom:0;width:.8mm;background:var(--lc);opacity:.8}
.theme-lab .cell.blank::before{display:none}
.theme-lab .cell.blank{background:repeating-linear-gradient(to bottom,transparent 0,transparent 1.5em,#9fb8dc 1.5em,#9fb8dc calc(1.5em + .1mm))}
.theme-lab .box{border-width:.35mm;transform:rotate(-2deg)}
.theme-lab .sh-foot{margin-top:.9em;font-size:.9em}
.theme-lab .sh-notes{max-width:75%;background:rgba(255,255,255,.86);padding:.3em .7em;border-inline-start:.8mm solid ${RED}}
.theme-lab .fld{border-bottom:.35mm solid ${INK};font-size:.78em;text-transform:uppercase;letter-spacing:.05em}
.theme-lab .b-head{border-bottom:.4mm solid ${INK};padding-bottom:.2em;align-items:center;background:rgba(255,255,255,.85)}
.theme-lab .b-head .c-w{font-size:1.5em}
.theme-lab .b-row{background:rgba(255,255,255,.88);border-bottom:.2mm solid ${INK};padding:.4em .5em;--lbl-w:9.6em}
.theme-lab .b-row .l-name{font-weight:700;color:var(--lc);font-size:1em;letter-spacing:-.02em}
.theme-lab .b-row .l-pts{font-size:.7em;color:var(--muted)}
.theme-lab .srow{background:rgba(255,255,255,.88);border-bottom:.2mm solid ${INK};padding:.5em .7em}
.theme-lab .srow:first-child{border-top:.4mm solid ${INK}}
.theme-lab .s-score b{font-size:2em;letter-spacing:-.05em}
.theme-lab .s-score{font-size:.75em}
.theme-lab .seg{font-size:.68em;border-width:.25mm;border-color:${INK};color:var(--muted);background:#fff;padding:.5em .3em;text-transform:uppercase;letter-spacing:.02em}
.theme-lab .seg.on{background:var(--lc);color:#fff;transform:rotate(-1deg);box-shadow:.5mm .5mm 0 ${INK}}
.theme-lab .s-desc{font-size:.97em}
.theme-lab .stotal{margin:.8em 0;gap:1.4em}
.theme-lab .t-box{background:rgba(255,255,255,.9);border:.4mm solid ${INK};padding:.5em 1em}
.theme-lab .t-box b{font-size:2.5em;letter-spacing:-.06em}
.theme-lab .t-box.pct b{color:${RED}}
.theme-lab .scomment{background:rgba(255,255,255,.88);padding:.4em .8em;border:.3mm solid ${INK}}
.theme-lab .scomment p{font-family:var(--hand);font-size:1.8em;line-height:1.05;color:${RED};font-weight:600}
.theme-lab .sum{background:rgba(255,255,255,.9);border:.4mm solid ${INK}}
.theme-lab .sum thead th{background:#e7f0fb;border-bottom:.4mm solid ${INK};font-size:.8em;text-transform:uppercase;letter-spacing:-.01em;font-weight:700}
.theme-lab .sum tbody th,.theme-lab .sum tbody td{border-bottom:.15mm solid #9fb8dc}
.theme-lab .sum tbody th{font-weight:600}
.theme-lab .sum tfoot th,.theme-lab .sum tfoot td{border-top:.4mm solid ${INK};background:#fff7d6;font-size:.82em}
.theme-lab .sum .s-pct{color:${RED};font-weight:700}
.theme-lab .pbar{height:.4em;background:#d9e5f5}
.theme-lab .pbar::after{background:var(--l1)}
.theme-lab .dist{background:rgba(255,255,255,.88);border:.3mm solid ${INK};padding:.6em .9em}
.theme-lab .d-seg{border:.3mm solid ${INK}}
.theme-lab .legend{background:rgba(255,255,255,.88);font-size:.78em;padding:.3em .6em;width:fit-content}
`,
};
