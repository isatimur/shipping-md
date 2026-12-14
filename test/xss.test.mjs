// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and document;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDoc, renderPreview } from '../skills/shipping-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/shipping-md/scripts/themes/index.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

const addrFields = ['name', 'company', 'line1', 'line2', 'city', 'region', 'postcode', 'country', 'phone', 'email'];

function docWith(set) {
  const a = (extra = {}) => ({ name: 'N', line1: 'L', city: 'C', postcode: 'P', country: 'Elsewhere', ...extra });
  const doc = {
    sender: { name: 'S', address: a({ country: 'Here' }) },
    service: 'svc',
    date: 'd',
    orders: [{ id: 'T-1', date: 'd', service: 's', note: 'n', recipient: a(), items: [{ sku: 'K', name: 'I', qty: 1, weight_g: 10, value: 1, hs: '1234.56', origin: 'O' }] }],
  };
  set(doc);
  return doc;
}

/** The only <script> is the fit script; no tag carries an on* handler; every <svg> is our barcode. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|b)\b/i, `${label}: injected tag`);
  for (const [tag] of html.matchAll(/<svg\b[^>]*>/gi)) assert.match(tag, /^<svg class="bc" xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${label}: foreign svg`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, theme and document are escaped', () => {
  const setters = [
    ...addrFields.map((f) => (d, v) => (d.orders[0].recipient[f] = v)),
    ...addrFields.map((f) => (d, v) => (d.sender.address[f] = v)),
    (d, v) => (d.sender.name = v),
    (d, v) => (d.service = v),
    (d, v) => (d.date = v),
    (d, v) => (d.orders[0].id = v),
    (d, v) => (d.orders[0].note = v),
    (d, v) => (d.orders[0].service = v),
    (d, v) => (d.orders[0].items[0].sku = v),
    (d, v) => (d.orders[0].items[0].name = v),
    (d, v) => (d.orders[0].items[0].hs = v),
    (d, v) => (d.orders[0].items[0].origin = v),
  ];
  for (const attack of ATTACKS) {
    for (const [n, set] of setters.entries()) {
      const doc = docWith((d) => set(d, attack));
      for (const theme of THEME_IDS) {
        for (const kind of ['labels', 'slips', 'customs', 'picklist']) {
          assertSafe(renderDoc(doc, { kind, theme }), `setter ${n}/${theme}/${kind}: ${attack}`);
        }
      }
    }
  }
});

test('preview escapes too', () => {
  assertSafe(renderPreview(docWith((d) => ((d.sender.name = ATTACKS[0]), (d.orders[0].recipient.name = ATTACKS[1]), (d.orders[0].id = ATTACKS[2])))), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261214;
  const CASES = 150;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  const kinds = ['labels', 'slips', 'customs', 'picklist'];
  for (let i = 0; i < CASES; i++) {
    const doc = docWith((d) => {
      d.sender.name = text(8);
      d.orders[0].recipient.name = text(8);
      d.orders[0].recipient.line1 = text(10);
      d.orders[0].note = text(10);
      d.orders[0].items[0].name = text(10);
      d.orders[0].items[0].sku = text(4);
      d.orders[0].id = text(6).replace(/[^\x20-\x7e]/g, 'z') || 'z';
    });
    try {
      assertSafe(renderDoc(doc, { kind: kinds[i % 4], theme: THEME_IDS[i % THEME_IDS.length] }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
