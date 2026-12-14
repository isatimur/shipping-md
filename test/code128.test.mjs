// Code 128: the symbol table is sound, and the drawn bars decode back to the text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PATTERNS, symbols, widths, barcodeSvg, decodeSymbols, isEncodable, START_C, START_B } from '../skills/shipping-md/scripts/lib/code128.mjs';

/** Read the bars from an SVG the way a scanner would: widths in modules, then symbols, then text. */
function decodeSvg(svg) {
  const view = svg.match(/viewBox="0 0 (\d+) /);
  const bars = [...svg.matchAll(/<rect x="(\d+)" y="0" width="(\d+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const total = Number(view[1]);
  // Walk the picture: bar widths from rects, space widths from the gaps between them.
  const runs = [];
  let at = 10;
  for (const [x, w] of bars) {
    if (x > at) runs.push(x - at);
    runs.push(w);
    at = x + w;
  }
  assert.equal(total - at, 10, 'the right quiet zone is 10 modules');
  const values = [];
  for (let i = 0; i < runs.length;) {
    const size = values.length && values[values.length - 1] === 106 ? 0 : 6;
    const take = runs.length - i === 7 ? 7 : size;
    const key = runs.slice(i, i + take).join('');
    const v = PATTERNS.indexOf(key);
    assert.ok(v >= 0, `unknown symbol ${key}`);
    values.push(v);
    i += take;
  }
  return decodeSymbols(values);
}

test('the symbol table: 107 unique patterns, 11 modules each (13 for stop), even bar width', () => {
  assert.equal(PATTERNS.length, 107);
  assert.equal(new Set(PATTERNS).size, 107);
  PATTERNS.forEach((p, i) => {
    const sum = [...p].reduce((a, c) => a + Number(c), 0);
    assert.equal(sum, i === 106 ? 13 : 11, `symbol ${i} (${p})`);
    assert.equal(p.length, i === 106 ? 7 : 6);
    const bars = [...p].filter((_, k) => k % 2 === 0).reduce((a, c) => a + Number(c), 0);
    assert.equal(bars % 2, 0, `symbol ${i}: bar widths add up to an even number`);
  });
});

test('a known checksum: "PJJ123C" in subset B', () => {
  const s = symbols('PJJ123C');
  assert.equal(s[0], START_B);
  assert.equal(s.length, 1 + 7 + 2);
  assert.equal(s[s.length - 2], (104 + 1 * 48 + 2 * 42 + 3 * 42 + 4 * 17 + 5 * 18 + 6 * 19 + 7 * 35) % 103);
});

test('digit runs switch to subset C and back', () => {
  assert.equal(symbols('123456')[0], START_C);
  assert.deepEqual(symbols('123456').slice(0, 4), [START_C, 12, 34, 56]);
  assert.equal(symbols('AB-1234')[0], START_B);
  assert.ok(symbols('AB-1234').includes(99), 'switches to C for the trailing digits');
  assert.equal(symbols('NB-7731').includes(99), true);
  assert.equal(symbols('A12B')[0], START_B);
  assert.equal(symbols('A12B').includes(99), false, 'short runs stay in B');
});

test('round trip: the bars of every kind of id decode to the id', () => {
  const ids = ['FH-20418', 'KP-3081', 'NB-7731', '1234', '12345', '123456', '0000', 'a', 'Order #77 / x', '~!@', 'AB12', '12AB', 'A1234567B', '99', '  x  ', 'z'.repeat(24)];
  for (const id of ids) {
    assert.equal(decodeSvg(barcodeSvg(id)), id, id);
    assert.equal(decodeSymbols(symbols(id)), id, id);
  }
});

test('widths start with a bar and end with the stop pattern', () => {
  const w = widths('FH-1');
  assert.deepEqual(w.slice(-7), [2, 3, 3, 1, 1, 1, 2]);
});

test('ids that cannot be encoded are refused', () => {
  assert.equal(isEncodable('ok-1'), true);
  assert.equal(isEncodable(''), false);
  assert.equal(isEncodable('é'), false);
  assert.equal(isEncodable('a\nb'), false);
  assert.throws(() => symbols('日本'), /printable ASCII/);
});

test('a flipped bit is caught by the checksum', () => {
  const v = symbols('FH-20418');
  v[3] = (v[3] + 1) % 103;
  assert.throws(() => decodeSymbols(v), /checksum/);
});
