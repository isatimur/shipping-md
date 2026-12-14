// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count and the text scale.
// Every example x theme x document x paper prints on the page count that expectedPages() gives.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderDoc, expectedPages, internationalOrders } from '../skills/shipping-md/scripts/lib/render.mjs';
import { validate } from '../skills/shipping-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/shipping-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Every document layout the engine prints: [kind, paper, up]. */
export const LAYOUTS = [
  ['labels', '4x6', 4],
  ['labels', 'a4', 2],
  ['labels', 'a4', 4],
  ['labels', 'letter', 2],
  ['labels', 'letter', 4],
  ['slips', 'a4', 4],
  ['slips', 'letter', 4],
  ['customs', 'a4', 4],
  ['customs', 'letter', 4],
  ['picklist', 'a4', 4],
  ['picklist', 'letter', 4],
];

export function* cases() {
  const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
  for (const file of examples) {
    const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    for (const theme of THEME_IDS) {
      for (const [kind, paper, up] of LAYOUTS) {
        if (kind === 'customs' && !internationalOrders(doc).length) continue;
        const name = `${path.basename(file, '.json')}-${theme}-${kind}-${paper}${kind === 'labels' && paper !== '4x6' ? `-${up}up` : ''}`;
        yield { name, html: renderDoc(doc, { kind, theme, paper, up }), pages: expectedPages(doc, { kind, paper, up }) };
      }
    }
  }
}

// Below this the fit script has shrunk the text too far to read.
export const minScale = 0.7;
