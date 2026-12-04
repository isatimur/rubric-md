// Critique: an art-school review sheet. Heavy Bricolage Grotesque, DM Mono captions,
// a hard black grid, outlined numerals and one acid-yellow marker stroke.

const INK = '#0b0b0b';
const ACID = '#dcff1e';

export default {
  id: 'critique',
  label: 'Art-school critique',
  mood: 'A studio wall sheet: black grid, outlined numerals, mono captions, one acid-yellow marker.',
  fonts: ['Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,300..800', 'DM+Mono:wght@400;500'],
  css: `
.theme-critique{--paper:#f6f6f3;--ink:${INK};--muted:#55555a;--rule:#b8b8b4;--accent:${INK};
  --head:"Bricolage Grotesque","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans CJK JP",sans-serif;--body:"Bricolage Grotesque","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans CJK JP",sans-serif;
  --label:"DM Mono","SF Mono",Menlo,Consolas,monospace;--fs:9.2pt;--pad:12mm 13mm 11mm;--crit-w:19%;--head-w:800;--box-r:0;--box-bg:#fff;
  --l0:#0b0b0b;--l1:#2d2d2f;--l2:#58585b;--l3:#85858a;--l4:#b2b2b6;--l5:#d3d3d6;--o3:#fff;--o4:${INK};--o5:${INK};border-top:3.2mm solid ${INK}}
.theme-critique .sh-head{padding-bottom:.9em;margin-bottom:1em;border-bottom:.8mm solid ${INK}}
.theme-critique .sh-kicker{font-size:.72em;text-transform:uppercase;letter-spacing:.08em;margin-bottom:.9em}
.theme-critique .sh-kicker::before{content:"/// ";font-weight:500}
.theme-critique .sh-title{font-size:4em;line-height:.92;letter-spacing:-.008em;text-transform:uppercase;font-variation-settings:"wdth" 80,"opsz" 96}
.theme-critique .sh-title,.theme-critique .sh-sub{background:linear-gradient(transparent 58%,${ACID} 58% 92%,transparent 92%);display:inline;box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:0 .12em}
.theme-critique .sh-id{display:flex;flex-direction:column;align-items:flex-start}
.theme-critique .sh-sub{font-size:1.2em;font-weight:500;margin-top:.7em;background:none;padding:0}
.theme-critique .sh-tag{font-size:.74em;text-transform:uppercase;letter-spacing:.06em;line-height:1.5}
.theme-critique .sh-tag span{display:block}
.theme-critique .sh-tag b{display:inline-block;background:${INK};color:${ACID};padding:.25em .7em;margin-bottom:.4em;font-weight:500}
.theme-critique .sh-task{margin-bottom:1em;font-size:1.04em;max-width:82%;font-weight:500}
.theme-critique .t-lab{font-family:var(--label);font-size:.68em;text-transform:uppercase;letter-spacing:.1em;font-weight:500;margin-bottom:.3em;background:${ACID};display:inline-block;padding:.1em .5em;align-self:flex-start;width:fit-content}
.theme-critique .sh-tick{font-family:var(--label);font-size:.8em;margin:-.4em 0 .8em}
.theme-critique .rub{border:.35mm solid ${INK};background:#fff}
.theme-critique .rub thead th{background:${INK};color:#fff;padding:.7em .8em;border-inline-start:.2mm solid #4a4a4a}
.theme-critique .rub thead .h-crit{font-family:var(--label);font-size:.7em;font-weight:500;text-transform:uppercase;letter-spacing:.1em;vertical-align:bottom;border-inline-start:none}
.theme-critique .h-lvl .l-name{font-size:1.3em;font-weight:700;letter-spacing:-.01em}
.theme-critique .h-lvl .l-pts{font-size:.72em;color:${ACID};text-transform:uppercase;letter-spacing:.08em;margin-top:.35em}
.theme-critique .rub tbody th,.theme-critique .rub tbody td{padding:.75em .8em;border-top:.25mm solid ${INK};border-inline-start:.25mm solid ${INK}}
.theme-critique .rub tbody th.crit{border-inline-start:none;background:#fff}
.theme-critique .c-idx{font-size:2.8em;font-weight:800;line-height:.9;color:transparent;-webkit-text-stroke:.3mm ${INK};font-family:var(--head);letter-spacing:0;margin-bottom:.15em}
.theme-critique .c-name{font-size:1.2em;font-weight:800;letter-spacing:-.015em}
.theme-critique .c-w{margin-top:.5em;font-size:.72em;border:.25mm solid ${INK};padding:.05em .55em;letter-spacing:.04em}
.theme-critique .c-desc{font-size:.9em;color:var(--muted)}
.theme-critique .cell{font-size:1em;font-weight:400}
.theme-critique .cell.blank{background:repeating-linear-gradient(to bottom,transparent 0,transparent 1.45em,#d6d6d2 1.45em,#d6d6d2 calc(1.45em + .12mm))}
.theme-critique .rub-single .h-lvl.std{color:${ACID}}
.theme-critique .box{border-width:.4mm;width:1.15em;height:1.15em}
.theme-critique .sh-foot{margin-top:.9em;font-family:var(--label);font-size:.82em}
.theme-critique .sh-notes{max-width:75%}
.theme-critique .fld{border-bottom-width:.4mm;font-size:.78em;text-transform:uppercase;letter-spacing:.08em}
.theme-critique .b-head{border-bottom:.6mm solid ${INK};align-items:flex-end;padding-bottom:.25em}
.theme-critique .b-head .c-idx{font-size:2.4em}
.theme-critique .b-head .c-name{font-size:1.5em}
.theme-critique .b-row{border-bottom:.2mm solid ${INK};padding:.4em 0;--lbl-w:9.4em}
.theme-critique .b-row .l-name{font-weight:800;font-size:1.05em}
.theme-critique .b-row .l-pts{font-size:.72em;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.theme-critique .srow{border-top:.3mm solid ${INK};padding:.5em 0}
.theme-critique .srow:last-child{border-bottom:.3mm solid ${INK}}
.theme-critique .s-score b{font-size:2.6em;font-weight:800;letter-spacing:-.04em}
.theme-critique .s-score{font-size:.75em}
.theme-critique .seg{border-width:.3mm;border-color:${INK};color:${INK};font-size:.7em;text-transform:uppercase;letter-spacing:.04em;padding:.55em .3em;background:#fff}
.theme-critique .seg.on{background:${ACID};color:${INK};box-shadow:.8mm .8mm 0 ${INK};font-weight:500}
.theme-critique .stotal{margin:.9em 0;gap:1.4em}
.theme-critique .t-box b{font-size:3.6em;letter-spacing:-.05em;font-weight:800}
.theme-critique .t-box.pct{background:${INK};color:${ACID};padding:.4em 1em}
.theme-critique .t-box.pct .t-lab{background:none;color:#fff}
.theme-critique .scomment p{font-size:1.1em;max-width:80%;font-weight:500}
.theme-critique .sum{border:.35mm solid ${INK};background:#fff}
.theme-critique .sum thead th{background:${INK};color:#fff;font-weight:700;font-size:.88em;padding:.6em .5em}
.theme-critique .sum tbody th,.theme-critique .sum tbody td{border-top:.2mm solid ${INK}}
.theme-critique .sum tbody th{font-weight:700}
.theme-critique .sum tfoot th,.theme-critique .sum tfoot td{border-top:.35mm solid ${INK};background:${ACID};font-size:.85em}
.theme-critique .sum .s-pct{font-weight:800}
.theme-critique .pbar{height:.4em;background:#d6d6d2}
.theme-critique .pbar::after{background:${INK}}
.theme-critique .d-bar{height:3em}
.theme-critique .d-seg{border:.3mm solid ${INK};font-weight:500}
.theme-critique .legend{font-size:.8em}
.theme-critique .legend i{border:.3mm solid ${INK}}
`,
};
