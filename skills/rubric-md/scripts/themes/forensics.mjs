// Forensics: a judge's ballot. A navy band, brass rules, Cinzel capitals and
// Libre Caslon text. Formal, ordered and calm, for debate, oral exams and tribunals.

const NAVY = '#12213f';
const BRASS = '#a47e2a';
const BRASS_LT = '#e9cd84';

export default {
  id: 'forensics',
  label: 'Debate and forensics formal',
  mood: "A judge's ballot: navy band, brass rules, Cinzel capitals, Caslon text.",
  fonts: ['Cinzel:wght@500;600;700', 'Libre+Caslon+Text:ital,wght@0,400;0,700;1,400'],
  css: `
.theme-forensics{--paper:#ffffff;--ink:#15181f;--muted:#4f5668;--rule:#cfd3de;--accent:${NAVY};
  --head:"Cinzel","Trajan Pro","Palatino Linotype",Georgia,"Noto Naskh Arabic","Noto Serif CJK JP",serif;--body:"Libre Caslon Text","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif CJK JP",serif;
  --label:"Cinzel","Palatino Linotype",Georgia,serif;--fs:9.2pt;--pad:13mm 15mm 11mm;--crit-w:19%;--head-w:600;--box-r:0;--box-bg:#fff;
  --l0:${NAVY};--l1:#2a4272;--l2:#52688f;--l3:#8996b2;--l4:#b5bed2;--l5:#d6dbe7;--o3:${NAVY};--o4:${NAVY};--o5:${NAVY}}
.theme-forensics .sh-head{background:${NAVY};color:#fff;margin:-13mm -15mm 1.2em;padding:13mm 15mm 7mm;border-bottom:1.1mm solid ${BRASS};position:relative;align-items:center}
.theme-forensics .sh-head::after{content:"";position:absolute;left:0;right:0;bottom:-2.3mm;border-bottom:.25mm solid ${BRASS}}
.theme-forensics .sh-kicker{font-size:.72em;letter-spacing:.2em;text-transform:uppercase;color:${BRASS_LT};margin-bottom:.8em;font-weight:500}
.theme-forensics .sh-title{font-size:2.35em;font-weight:600;letter-spacing:.06em;text-transform:uppercase;line-height:1.12}
.theme-forensics .sh-sub{font-style:italic;font-size:1.2em;color:${BRASS_LT};margin-top:.5em}
.theme-forensics .sh-tag{font-size:.72em;letter-spacing:.2em;text-transform:uppercase;color:${BRASS_LT};line-height:1.7;border:.25mm solid ${BRASS};padding:.6em 1.3em;text-align:center}
.theme-forensics .sh-tag b{font-size:1.25em;color:#fff;letter-spacing:.24em;font-weight:600}
.theme-forensics .sh-fields .fld{border-bottom-color:${BRASS};color:${BRASS_LT}}
.theme-forensics .sh-task{margin:1.6mm 0 1em;font-size:1.02em;text-align:center;font-style:italic;color:#2b3244;padding:0 8%}
.theme-forensics .t-lab{font-family:var(--label);font-style:normal;font-size:.62em;letter-spacing:.24em;text-transform:uppercase;color:${BRASS};margin-bottom:.35em;font-weight:600}
.theme-forensics .sh-tick{text-align:center;font-style:italic;color:var(--muted);margin:-.4em 0 .8em}
.theme-forensics .rub{border:.4mm solid ${NAVY};border-spacing:0}
.theme-forensics .rub thead th{background:#eef0f6;border-bottom:.6mm double ${NAVY};padding:.7em .7em .6em;border-inline-start:.2mm solid ${NAVY};text-align:center}
.theme-forensics .rub thead .h-crit{background:${NAVY};color:${BRASS_LT};font-size:.66em;letter-spacing:.22em;text-transform:uppercase;vertical-align:bottom;border-inline-start:none;font-weight:600}
.theme-forensics .h-lvl .l-name{font-size:.98em;letter-spacing:.1em;text-transform:uppercase;color:${NAVY};font-weight:700}
.theme-forensics .h-lvl .l-pts{font-size:.68em;letter-spacing:.14em;text-transform:uppercase;color:${BRASS};margin-top:.4em;font-weight:600}
.theme-forensics .rub tbody th,.theme-forensics .rub tbody td{padding:.75em .8em;border-top:.2mm solid ${NAVY};border-inline-start:.2mm solid #b9c0d3}
.theme-forensics .rub tbody tr:first-child th,.theme-forensics .rub tbody tr:first-child td{border-top:none}
.theme-forensics .rub tbody th.crit{background:${NAVY};color:#fff;border-inline-start:none;border-top:.2mm solid ${BRASS}}
.theme-forensics .c-idx{font-size:.68em;letter-spacing:.2em;color:${BRASS_LT};margin-bottom:.4em;font-weight:600}
.theme-forensics .c-name{font-size:1.02em;letter-spacing:.07em;text-transform:uppercase;font-weight:600;line-height:1.25}
.theme-forensics .c-w{margin-top:.55em;font-family:var(--label);font-size:.85em;color:${BRASS_LT};border-top:.2mm solid ${BRASS};padding-top:.3em;letter-spacing:.14em}
.theme-forensics .c-desc{font-size:.84em;color:#d5daea;font-style:italic}
.theme-forensics .cell{font-size:.98em}
.theme-forensics .cell.blank{background:repeating-linear-gradient(to bottom,transparent 0,transparent 1.5em,#d9dce6 1.5em,#d9dce6 calc(1.5em + .1mm))}
.theme-forensics .rub-single .h-lvl.std{background:${NAVY};color:#fff}
.theme-forensics .rub-single .h-lvl.std .l-name{color:${BRASS_LT}}
.theme-forensics .box{border:.35mm double ${BRASS};border-width:.55mm;width:1.1em;height:1.1em}
.theme-forensics .sh-foot{margin-top:.9em;font-size:.9em}
.theme-forensics .sh-notes{text-align:center;font-style:italic;color:var(--muted);padding:.5em 6%;border-top:.25mm solid ${BRASS};border-bottom:.25mm solid ${BRASS}}
.theme-forensics .sh-notes .t-lab{display:block}
.theme-forensics .fld{border-bottom:.3mm solid ${NAVY};font-size:.66em;letter-spacing:.22em;text-transform:uppercase;color:var(--muted);padding-bottom:.3em}
.theme-forensics .b-head{background:${NAVY};color:#fff;padding:.4em .9em;align-items:center;border-bottom:.5mm solid ${BRASS}}
.theme-forensics .b-head .c-idx{margin:0;color:${BRASS_LT}}
.theme-forensics .b-head .c-name{font-size:1.1em}
.theme-forensics .b-head .c-w{margin:0;border:none;padding:0}
.theme-forensics .blk .c-desc{color:var(--muted);padding:.3em .9em 0}
.theme-forensics .b-rows{border:.2mm solid ${NAVY};border-top:none}
.theme-forensics .b-row{padding:.4em .9em;border-bottom:.15mm solid #b9c0d3;--lbl-w:11.6em}
.theme-forensics .b-row:last-child{border-bottom:none}
.theme-forensics .b-row .l-name{font-size:.88em;letter-spacing:.1em;text-transform:uppercase;color:${NAVY};font-weight:700}
.theme-forensics .b-row .l-pts{font-size:.64em;letter-spacing:.14em;text-transform:uppercase;color:${BRASS};font-weight:600}
.theme-forensics .srow{border-bottom:.15mm solid #b9c0d3;padding:.5em 0}
.theme-forensics .srow:first-child{border-top:.3mm solid ${NAVY}}
.theme-forensics .s-score b{font-size:2em;font-weight:600;color:${NAVY}}
.theme-forensics .s-score{font-size:.78em}
.theme-forensics .seg{font-size:.6em;letter-spacing:.12em;text-transform:uppercase;border-width:.2mm;border-color:#a9b2c9;color:var(--muted);padding:.65em .3em}
.theme-forensics .seg.on{background:${NAVY};border-color:${NAVY};color:${BRASS_LT};font-weight:700;box-shadow:inset 0 0 0 .5mm ${NAVY},inset 0 0 0 .75mm ${BRASS}}
.theme-forensics .stotal{margin:.9em 0;padding:.8em 0;border-top:.3mm solid ${NAVY};border-bottom:.3mm solid ${NAVY};gap:3em;justify-content:center;position:relative}
.theme-forensics .t-box{align-items:center;text-align:center}
.theme-forensics .t-box b{font-size:2.5em;font-weight:600;color:${NAVY}}
.theme-forensics .t-box.pct b{color:${BRASS}}
.theme-forensics .t-box span{font-size:.8em;color:var(--muted)}
.theme-forensics .scomment p{font-style:italic;font-size:1.05em;max-width:85%}
.theme-forensics .sum{border:.4mm solid ${NAVY}}
.theme-forensics .sum thead th{background:${NAVY};color:${BRASS_LT};font-size:.7em;letter-spacing:.12em;text-transform:uppercase;padding:.7em .5em;font-weight:600}
.theme-forensics .sum tbody th,.theme-forensics .sum tbody td{border-top:.15mm solid #b9c0d3}
.theme-forensics .sum tbody th{font-weight:700}
.theme-forensics .sum tfoot th,.theme-forensics .sum tfoot td{border-top:.3mm solid ${NAVY};background:#eef0f6;font-size:.78em;letter-spacing:.04em}
.theme-forensics .sum .s-pct{color:${NAVY};font-weight:700}
.theme-forensics .pbar{height:.3em;background:#dde1ec}
.theme-forensics .pbar::after{background:${BRASS}}
.theme-forensics .d-seg{border:.2mm solid ${BRASS};font-family:var(--body);font-weight:700}
.theme-forensics .legend{font-size:.66em;letter-spacing:.1em;text-transform:uppercase}
`,
};
