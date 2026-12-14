// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>-labels.html   every example's labels in every theme
//   site/examples/<example>-freight-<doc>.html    slips, customs summary and pick list in the freight theme
//   site/shots/*.jpg                               screenshots of real output
//   site/sitemap.xml                               the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderDoc } from '../skills/shipping-md/scripts/lib/render.mjs';
import { validate } from '../skills/shipping-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/shipping-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/shipping-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
const tmpDir = path.join(root, '.cache', 'site-build');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir, tmpDir]) mkdirSync(d, { recursive: true });

const files = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const docs = Object.fromEntries(
  files.map((f) => {
    const doc = JSON.parse(readFileSync(path.join(root, 'examples', f), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${f}: ${errors.join('; ')}`);
    return [path.basename(f, '.json'), doc];
  }),
);

const pages = [];
for (const [name, doc] of Object.entries(docs)) {
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}-labels.html`);
    writeFileSync(out, renderDoc(doc, { kind: 'labels', theme }));
    pages.push(out);
  }
  for (const kind of ['slips', 'customs', 'picklist']) {
    const out = path.join(exDir, `${name}-freight-${kind}.html`);
    writeFileSync(out, renderDoc(doc, { kind, theme: 'freight' }));
    pages.push(out);
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p)}</loc></url>`));
writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  // Show an order that ships abroad: it has the richest customs page.
  const fern = { ...docs['fernhill-ceramics'], orders: docs['fernhill-ceramics'].orders.slice(2) };
  const jobs = [
    ...THEME_IDS.map((t) => ({ file: `label-${t}`, doc: fern, opts: { kind: 'labels', theme: t }, sel: '.label' })),
    { file: 'slip', doc: fern, opts: { kind: 'slips', theme: 'freight' }, sel: '.page' },
    { file: 'customs', doc: fern, opts: { kind: 'customs', theme: 'freight' }, sel: '.page' },
    { file: 'picklist', doc: docs['fernhill-ceramics'], opts: { kind: 'picklist', theme: 'freight' }, sel: '.page' },
    { file: 'sheet', doc: docs['fernhill-ceramics'], opts: { kind: 'labels', theme: 'freight', paper: 'a4', up: 4 }, sel: '.sheet' },
    { file: 'label-jp', doc: docs['kitsune-paper'], opts: { kind: 'labels', theme: 'freight' }, sel: '.label' },
    { file: 'label-ar', doc: docs['nakhlat-aya'], opts: { kind: 'labels', theme: 'freight' }, sel: '.label' },
    { file: 'label-de', doc: docs['lindenhof-spielwaren'], opts: { kind: 'labels', theme: 'freight' }, sel: '.label' },
  ];
  await withBrowser(async ({ page, open }) => {
    for (const j of jobs) {
      const tmp = path.join(tmpDir, `${j.file}.html`);
      writeFileSync(tmp, renderDoc(j.doc, j.opts));
      await open(tmp);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${j.file}: the text does not fit the page`);
      await (await page.$(j.sel)).screenshot({ path: path.join(shotDir, `${j.file}.jpg`), type: 'jpeg', quality: 88 });
      console.log(`shot site/shots/${j.file}.jpg`);
    }
  }, { viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 2 });
}
