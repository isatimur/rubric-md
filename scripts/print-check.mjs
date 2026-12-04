// Prove the print layout: render every example (with its scores) in every theme,
// on A4 and US Letter, landscape and portrait. Print each to PDF in Chromium and
// require one PDF page per sheet, text that fits, and a readable size.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderRubric } from '../skills/rubric-md/scripts/lib/render.mjs';
import { loadRubric } from '../skills/rubric-md/scripts/lib/load.mjs';
import { PAPER_IDS, ORIENTATIONS } from '../skills/rubric-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/rubric-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the text too far to read.
const MIN_SCALE = 0.7;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.md')).sort();
if (!examples.length) throw new Error('no examples/*.md to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
let sheets = 0;
for (const file of examples) {
  const { doc, students, errors } = loadRubric(path.join(root, 'examples', file));
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      for (const orientation of ORIENTATIONS) {
        const name = `${path.basename(file, '.md')}-${theme}-${paper}-${orientation}`;
        const htmlFile = path.join(outDir, `${name}.html`);
        writeFileSync(htmlFile, renderRubric(doc, { students, theme, paper, orientation }));
        await openCard(page, htmlFile);
        await page.emulateMedia({ media: 'print' });
        const fit = await page.evaluate(() => ({
          fit: document.documentElement.dataset.fit,
          sheets: Number(document.documentElement.dataset.sheets),
          scale: Math.min(...[...document.querySelectorAll('.sheet')].map((s) => Number(s.dataset.scale || 0))),
        }));
        const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        const pages = countPdfPages(pdf);
        const ok = pages === fit.sheets && fit.fit === 'ok' && fit.scale >= MIN_SCALE;
        total++;
        sheets += fit.sheets;
        if (!ok) failures++;
        if (!ok || process.env.VERBOSE) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} of ${fit.sheets} pages, fit=${fit.fit}, smallest scale=${fit.scale}`);
      }
    }
  }
}
await browser.close();
console.log(
  failures
    ? `${failures} of ${total} layouts failed`
    : `all ${total} layouts print one PDF page per sheet at a readable size (${sheets} sheets; PDFs in ${path.relative(root, outDir) || outDir})`,
);
process.exit(failures ? 1 : 0);
