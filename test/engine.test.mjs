// Engine tests: validation, rendering, addresses, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED } from '../skills/shipping-md/scripts/lib/validate.mjs';
import { renderDoc, renderPreview, expectedPages, internationalOrders } from '../skills/shipping-md/scripts/lib/render.mjs';
import { formatAddress, FORMATS } from '../skills/shipping-md/scripts/lib/address.mjs';
import { textDir, esc, money, weight } from '../skills/shipping-md/scripts/lib/text.mjs';
import { PAPERS, KIND_IDS } from '../skills/shipping-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/shipping-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const addr = { name: 'Ada Park', line1: '1 Elm Road', city: 'Lowtown', postcode: 'ZZ1 1AA', country: 'United Kingdom' };
const base = () => ({
  sender: { name: 'Test Shop', address: { ...addr, name: 'Test Shop' } },
  orders: [{ id: 'T-1001', recipient: { ...addr }, items: [{ sku: 'A-1', name: 'Thing', qty: 2, weight_g: 100, value: 5 }] }],
});

test('there are five examples, and every one is valid with no errors', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base()), { errors: [], warnings: [expect0()] });
  assert.match(validate({ orders: base().orders }).errors.join(), /"sender" is required/);
  assert.match(validate({ ...base(), colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base(), theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base(), currency: 'usd' }).errors.join(), /"currency"/);
  assert.match(validate({ ...base(), orders: [] }).errors.join(), /at least one order/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  const d = base();
  d.orders[0].items[0].qty = 0;
  d.orders[0].items[0].weight_g = -1;
  d.orders[0].items[0].hs = 'abc';
  d.orders[0].recipient.format = 'fr';
  d.orders[0].id = 'é';
  const errs = validate(d).errors.join('\n');
  for (const re of [/"qty"/, /"weight_g"/, /"hs"/, /"format" is "fr"/, /"id" is required/]) assert.match(errs, re);
  const dup = base();
  dup.orders.push({ ...dup.orders[0] });
  assert.match(validate(dup).errors.join(), /used twice/);
  const long = base();
  long.orders[0].note = 'x'.repeat(301);
  assert.match(validate(long).errors.join(), /301 characters; the limit is 300/);
});
function expect0() {
  return 'orders[0]: no parcel size; the label shows a dash';
}

test('limits count characters, not UTF-16 units', () => {
  const d = base();
  d.orders[0].note = '🌱'.repeat(300);
  assert.deepEqual(validate(d).errors, []);
  d.orders[0].note = '🌱'.repeat(301);
  assert.equal(validate(d).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/shipping-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/shipping-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/shipping-md.schema.json to skills/shipping-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.deepEqual(schema.$defs.address.properties.format.enum, FORMATS);
  assert.equal(schema.properties.orders.maxItems, LIMITS.orders);
  assert.equal(schema.properties.orders.items.properties.items.maxItems, LIMITS.items);
  assert.equal(schema.properties.orders.items.properties.note.maxLength, LIMITS.note);
});

test('addresses come out in local order', () => {
  const lines = (a) => formatAddress(a).lines.map((l) => l.text);
  assert.deepEqual(lines({ name: 'A B', line1: '5 Main St', city: 'Town', region: 'OR', postcode: '97099', country: 'United States', format: 'us' }), ['A B', '5 Main St', 'Town, OR 97099', 'UNITED STATES']);
  assert.deepEqual(lines({ ...addr, format: 'uk' }), ['Ada Park', '1 Elm Road', 'LOWTOWN', 'ZZ1 1AA', 'UNITED KINGDOM']);
  assert.deepEqual(lines({ name: 'Jo', line1: 'Weg 4', city: 'Ort', postcode: '12345', country: 'Deutschland', format: 'de' }), ['Jo', 'Weg 4', '12345 Ort', 'DEUTSCHLAND']);
  const jp = lines({ name: '田中 美咲', line1: '桜ヶ丘3-14-2', city: 'みなと市', region: '架空県', postcode: '100-0099', country: '日本', format: 'jp' });
  assert.deepEqual(jp, ['〒100-0099', '架空県 みなと市 桜ヶ丘3-14-2', '田中 美咲 様', '日本']);
  const ar = formatAddress({ name: 'ليلى', line1: 'شارع 7', city: 'مدينة', postcode: '11098', country: 'الأردن', format: 'ar' });
  assert.equal(ar.dir, 'rtl');
  assert.equal(formatAddress(addr).dir, 'ltr');
});

test('right-to-left and non-Latin text render', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  const ar = load('nakhlat-aya.json');
  const html = renderDoc(ar, { kind: 'labels' });
  assert.match(html, /<address class="addr" dir="rtl">/);
  assert.match(html, /ليلى الحمدان/);
  assert.match(renderDoc(load('kitsune-paper.json'), { kind: 'slips' }), /〒100-0098/);
  assert.match(renderDoc(load('kitsune-paper.json'), { kind: 'slips' }), /田中|佐藤 結衣 様/);
});

test('money and weight formats', () => {
  assert.equal(money(24.5, 'GBP'), 'GBP 24.50');
  assert.equal(money(1650, 'JPY'), 'JPY 1650.00');
  assert.equal(weight(840), '840 g');
  assert.equal(weight(1210), '1.21 kg');
});

test('render: every document, theme and paper has the right @page and page count', () => {
  const doc = load('fernhill-ceramics.json');
  const combos = [['labels', '4x6', 4, '101.6mm 152.4mm'], ['labels', 'a4', 2, '297mm 210mm'], ['labels', 'a4', 4, '210mm 297mm'], ['labels', 'letter', 4, '215.9mm 279.4mm'], ['slips', 'a4', 4, '210mm 297mm'], ['customs', 'letter', 4, '215.9mm 279.4mm'], ['picklist', 'a4', 4, '210mm 297mm']];
  for (const theme of THEME_IDS) {
    for (const [kind, paper, up, size] of combos) {
      const html = renderDoc(doc, { kind, theme, paper, up });
      assert.ok(html.includes(`@page{size:${size};margin:0}`), `${kind} ${paper}`);
      assert.match(html, new RegExp(`theme-${theme}`));
      const units = (html.match(/ data-unit style/g) || []).length;
      const wanted = { labels: 5, slips: 5, customs: 3, picklist: 1 }[kind];
      assert.equal(units, kind === 'labels' ? 5 : wanted, `${kind} units`);
      const sheets = (html.match(/class="(sheet|page)[ "]/g) || []).length;
      assert.equal(sheets, expectedPages(doc, { kind, paper, up }), `${kind} ${paper} ${up} pages`);
    }
  }
  assert.equal(expectedPages(doc, { kind: 'labels', paper: 'a4', up: 2 }), 3);
  assert.equal(expectedPages(doc, { kind: 'labels', paper: 'a4', up: 4 }), 2);
  assert.equal(internationalOrders(doc).length, 3);
});

test('render: refusals are clear', () => {
  const doc = load('fernhill-ceramics.json');
  assert.throws(() => renderDoc(doc, { kind: 'slips', paper: '4x6' }), /slips print on a4 or letter/);
  assert.throws(() => renderDoc(doc, { kind: 'poster' }), /unknown document/);
  assert.throws(() => renderDoc(doc, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderDoc(doc, { up: 3 }), /--up must be/);
  const home = base();
  assert.throws(() => renderDoc(home, { kind: 'customs' }), /no international orders/);
  assert.doesNotMatch(renderDoc(doc, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderDoc(doc), /fonts\.googleapis/);
});

test('the customs summary says it is not an official form, and totals add up', () => {
  const html = renderDoc(load('fernhill-ceramics.json'), { kind: 'customs' });
  assert.match(html, /not an official customs form/);
  assert.match(html, /GBP 96\.00/, 'FH-20420: 4 x 24 + 2 x 18');
  assert.match(html, /6912\.00/);
});

test('the pick list adds up each SKU across orders', () => {
  const html = renderDoc(load('fernhill-ceramics.json'), { kind: 'picklist' });
  const row = html.match(/<td class="sku" dir="ltr">MUG-SLT-01<\/td><td dir="auto">[^<]*<\/td><td class="num">(\d+)<\/td>/);
  assert.equal(row[1], '4', '2 + 2 mugs');
  assert.match(html, /FH-20418 ×2, FH-20420 ×2/);
});

test('label shows order id as a Code 128 barcode', () => {
  const html = renderDoc(base());
  assert.match(html, /<svg class="bc"[^>]*aria-label="Code 128 barcode"/);
  assert.match(html, /<p class="lb-id" dir="ltr">T-1001<\/p>/);
});

test('preview: one label per theme, with captions', () => {
  const html = renderPreview(base());
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base(), { themes: ['kraft'] }).match(/<figure/g) || []).length, 1);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts));
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(KIND_IDS.length, 4);
  assert.ok(PAPERS['4x6'].w === 101.6);
});
