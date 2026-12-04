// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  each example in its own theme, and the essay in every theme
//   site/shots/<theme>-rubric.jpg         the rubric page of the example made for that theme
//   site/shots/<theme>-sheet.jpg          the first student's score sheet from the same example
//   site/shots/academic-student.jpg       the student version with tick boxes
//   site/shots/academic-summary.jpg       the class summary
//   site/sitemap.xml                      the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderRubric } from '../skills/rubric-md/scripts/lib/render.mjs';
import { loadRubric } from '../skills/rubric-md/scripts/lib/load.mjs';
import { THEME_IDS } from '../skills/rubric-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/rubric-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const files = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.md')).sort();
const pages = [];
const home = {};
for (const file of files) {
  const name = path.basename(file, '.md');
  const { doc, students, errors } = loadRubric(path.join(root, 'examples', file));
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  // The example in its own theme, plus the essay in every theme to compare them.
  const themes = name === 'persuasive-essay' ? THEME_IDS : [doc.theme];
  for (const theme of themes) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderRubric(doc, { students, theme }));
    pages.push({ out, name, theme });
  }
  home[doc.theme] = pages.find((p) => p.name === name && p.theme === doc.theme);
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(
  pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`),
);
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1.5 });
  const shoot = async (htmlFile, kind, target) => {
    await openCard(page, htmlFile);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${htmlFile}: the text does not fit the page`);
    const el = await page.$(`.sheet[data-kind="${kind}"]`);
    await el.screenshot({ path: path.join(shotDir, target), type: 'jpeg', quality: 82 });
    const box = await el.boundingBox();
    console.log(`shot site/shots/${target} ${Math.round(box.width * 1.5)}x${Math.round(box.height * 1.5)}`);
  };
  for (const theme of THEME_IDS) {
    await shoot(home[theme].out, 'rubric', `${theme}-rubric.jpg`);
    await shoot(home[theme].out, 'sheet', `${theme}-sheet.jpg`);
  }
  await shoot(home.academic.out, 'student', 'academic-student.jpg');
  await shoot(home.academic.out, 'summary', 'academic-summary.jpg');
  await browser.close();
}
