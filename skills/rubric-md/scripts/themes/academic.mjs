// Academic: a journal page. Newsreader serif, small sans labels, booktabs rules
// (no vertical lines), one oxblood accent. Calm, exact, built for a faculty office.

const INK = '#1c1c25';
const OX = '#741b33';

export default {
  id: 'academic',
  label: 'Academic register',
  mood: 'A journal page: Newsreader serif, booktabs rules, one oxblood accent.',
  fonts: ['Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500', 'Public+Sans:wght@400;500;600;700'],
  css: `
.theme-academic{--paper:#ffffff;--ink:${INK};--muted:#5b5d69;--rule:#d4d1d6;--accent:${OX};
  --head:"Newsreader","Source Serif 4","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif CJK JP","Noto Serif JP",serif;
  --body:"Newsreader","Source Serif 4","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif CJK JP","Noto Serif JP",serif;
  --label:"Public Sans","Helvetica Neue",Arial,"Noto Sans Arabic",sans-serif;
  --fs:9.6pt;--pad:13mm 16mm 12mm;--crit-w:19%;--head-w:500;--box-r:0;
  --l0:#4a0d1f;--l1:#741b33;--l2:#a35a6d;--l3:#c9a0ab;--l4:#ddc3ca;--l5:#ece0e3;--o3:#2a1217;--o4:#2a1217;--o5:#2a1217}
.theme-academic .sh-head{padding-bottom:.9em;margin-bottom:1em;border-bottom:.35mm solid ${INK};position:relative}
.theme-academic .sh-head::after{content:"";position:absolute;left:0;right:0;bottom:-.9mm;border-bottom:.12mm solid ${INK}}
.theme-academic .sh-kicker{font-size:.72em;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${OX};margin-bottom:.7em}
.theme-academic .sh-title{font-size:2.9em;font-weight:500;letter-spacing:-.012em;font-variation-settings:"opsz" 72}
.theme-academic .sh-sub{font-size:1.28em;font-style:italic;color:var(--muted)}
.theme-academic .sh-tag{font-size:.72em;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);line-height:1.5}
.theme-academic .sh-tag b{font-family:var(--head);font-size:1.9em;letter-spacing:0;text-transform:none;color:${INK};font-weight:500;line-height:1.1}
.theme-academic .sh-task{margin-bottom:1.1em;padding:.1em 0 .1em 1em;border-inline-start:.5mm solid ${OX};font-style:italic;font-size:1.04em;max-width:78%}
.theme-academic .t-lab{font-family:var(--label);font-style:normal;font-size:.66em;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${OX};margin-bottom:.25em}
.theme-academic .sh-tick{font-style:italic;color:var(--muted);margin:-.4em 0 .9em}
.theme-academic .rub thead th{padding:.7em .8em .6em;border-top:.5mm solid ${INK};border-bottom:.2mm solid ${INK};font-weight:400}
.theme-academic .rub .h-crit{font-family:var(--label);font-size:.7em;letter-spacing:.14em;text-transform:uppercase;font-weight:600;vertical-align:bottom;padding-inline-start:0}
.theme-academic .h-lvl .l-name{font-size:1.2em;font-weight:600;font-variant:small-caps;letter-spacing:.04em;color:${OX}}
.theme-academic .h-lvl .l-pts{font-size:.68em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-top:.35em}
.theme-academic .rub tbody th,.theme-academic .rub tbody td{padding:.8em .8em;border-bottom:.15mm solid var(--rule)}
.theme-academic .rub tbody tr:last-child th,.theme-academic .rub tbody tr:last-child td{border-bottom:.5mm solid ${INK}}
.theme-academic .rub tbody th.crit{padding-inline-start:0}
.theme-academic .c-idx{font-size:.66em;font-weight:600;letter-spacing:.14em;color:${OX};margin-bottom:.3em}
.theme-academic .c-name{font-size:1.18em;font-weight:600}
.theme-academic .c-w{font-size:.76em;font-weight:600;color:${OX};margin-top:.45em;letter-spacing:.06em}
.theme-academic .c-desc{font-size:.88em;font-style:italic;color:var(--muted)}
.theme-academic .rub-single .h-lvl.std{color:${OX}}
.theme-academic .cell{font-size:.97em}
.theme-academic .cell.blank{background:repeating-linear-gradient(to bottom,transparent 0,transparent 1.45em,#e3e1e6 1.45em,#e3e1e6 calc(1.45em + .1mm))}
.theme-academic .box{border-width:.2mm;width:1.05em;height:1.05em}
.theme-academic .sh-foot,.theme-academic .sh-sign{margin-top:.9em;font-size:.9em}
.theme-academic .sh-notes{font-style:italic;color:var(--muted);max-width:75%}
.theme-academic .fld{border-bottom-width:.2mm;font-size:.78em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding-bottom:.25em}
.theme-academic .b-head{padding-bottom:.25em;border-bottom:.35mm solid ${INK}}
.theme-academic .b-row{padding:.45em 0;border-bottom:.12mm solid var(--rule);--lbl-w:10em}
.theme-academic .b-row .l-name{font-weight:600;font-variant:small-caps;letter-spacing:.04em;color:${OX}}
.theme-academic .b-row .l-pts{font-size:.68em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.theme-academic .srow{border-bottom:.15mm solid var(--rule);padding:.5em 0}
.theme-academic .srow:first-child{border-top:.5mm solid ${INK}}
.theme-academic .s-score b{font-family:var(--head);font-weight:500;font-size:2.1em;color:${OX}}
.theme-academic .s-score{font-size:.78em}
.theme-academic .seg{font-size:.68em;letter-spacing:.06em;text-transform:uppercase;padding:.5em .3em}
.theme-academic .seg.on{letter-spacing:.06em}
.theme-academic .stotal{margin-top:.9em;padding:.9em 0;border-top:.5mm solid ${INK};border-bottom:.15mm solid ${INK};gap:3em}
.theme-academic .t-box b{font-weight:500;font-size:2.8em}
.theme-academic .t-box.pct b{color:${OX}}
.theme-academic .t-box span{font-size:.8em;color:var(--muted)}
.theme-academic .t-box .t-lab{color:${OX}}
.theme-academic .scomment{margin-top:.9em}
.theme-academic .scomment p{font-style:italic;font-size:1.08em;max-width:80%}
.theme-academic .sum thead th{padding:.6em .5em;border-top:.5mm solid ${INK};border-bottom:.2mm solid ${INK};font-size:.88em;font-weight:600}
.theme-academic .sum tbody th,.theme-academic .sum tbody td{border-bottom:.12mm solid var(--rule);font-weight:400}
.theme-academic .sum tbody th{font-weight:500}
.theme-academic .sum tfoot th,.theme-academic .sum tfoot td{border-top:.2mm solid ${INK};font-size:.84em;padding-top:.5em}
.theme-academic .sum tfoot tr:last-child th,.theme-academic .sum tfoot tr:last-child td{border-bottom:.5mm solid ${INK}}
.theme-academic .sum .s-pct{color:${OX}}
.theme-academic .legend{font-size:.8em;color:var(--muted)}
.theme-academic .d-bar{height:2.2em}
.theme-academic .d-row .c-name{font-size:1.1em}
`,
};
