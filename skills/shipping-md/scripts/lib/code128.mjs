// Code 128 barcodes, drawn as SVG. Subsets B and C, with automatic switching.
// Each symbol is six alternating widths (bar, space, bar, space, bar, space) that add up to 11 modules.
// The stop symbol has seven widths and adds up to 13. test/code128.test.mjs decodes the bars back to the text.

export const PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
];

export const CODE_C = 99;
export const CODE_B = 100;
export const START_B = 104;
export const START_C = 105;
export const STOP = 106;

/** True when every character is printable ASCII (32 to 126), the range subset B holds. */
export const isEncodable = (text) => typeof text === 'string' && text.length > 0 && /^[\x20-\x7e]+$/.test(text);

/** Symbol values for a text, start symbol first, checksum and stop last. */
export function symbols(text) {
  if (!isEncodable(text)) throw new Error('Code 128 here encodes printable ASCII only (letters, digits and punctuation)');
  const out = [];
  let mode = null;
  let i = 0;
  while (i < text.length) {
    if (mode !== 'C') {
      let run = 0;
      while (/\d/.test(text[i + run] ?? '')) run++;
      const edge = i === 0 || i + run === text.length;
      if (run >= (edge ? 4 : 6)) {
        if (run % 2) {
          if (mode === null) out.push(START_B);
          out.push(text.charCodeAt(i) - 32);
          i++;
          out.push(CODE_C);
        } else out.push(mode === null ? START_C : CODE_C);
        mode = 'C';
        continue;
      }
      if (mode === null) {
        out.push(START_B);
        mode = 'B';
      }
      out.push(text.charCodeAt(i) - 32);
      i++;
    } else if (/^\d\d$/.test(text.slice(i, i + 2))) {
      out.push(Number(text.slice(i, i + 2)));
      i += 2;
    } else {
      out.push(CODE_B);
      mode = 'B';
    }
  }
  let sum = out[0];
  for (let k = 1; k < out.length; k++) sum += k * out[k];
  out.push(sum % 103, STOP);
  return out;
}

/** The bar and space widths, in modules, for a text. Starts with a bar. */
export function widths(text) {
  return symbols(text).flatMap((v) => [...PATTERNS[v]].map(Number));
}

const QUIET = 10;

/**
 * An SVG barcode. The viewBox is in modules, so the SVG scales without blur.
 * The quiet zone (10 modules each side) is part of the picture.
 */
export function barcodeSvg(text, { height = 40 } = {}) {
  const w = widths(text);
  const total = w.reduce((a, b) => a + b, 0) + QUIET * 2;
  let x = QUIET;
  const bars = [];
  w.forEach((width, i) => {
    if (i % 2 === 0) bars.push(`<rect x="${x}" y="0" width="${width}" height="${height}"/>`);
    x += width;
  });
  return `<svg class="bc" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${height}" preserveAspectRatio="none" role="img" aria-label="Code 128 barcode" shape-rendering="crispEdges" fill="#000">${bars.join('')}</svg>`;
}

/** Decode symbol values back to text. Throws on a bad checksum or a bad structure. Used by the tests. */
export function decodeSymbols(values) {
  const stop = values.pop();
  if (stop !== STOP) throw new Error('missing stop symbol');
  const check = values.pop();
  let sum = values[0];
  for (let k = 1; k < values.length; k++) sum += k * values[k];
  if (sum % 103 !== check) throw new Error(`bad checksum: expected ${sum % 103}, found ${check}`);
  let mode = values[0] === START_B ? 'B' : values[0] === START_C ? 'C' : null;
  if (!mode) throw new Error('missing start symbol');
  let text = '';
  for (const v of values.slice(1)) {
    if (mode === 'C') {
      if (v === CODE_B) mode = 'B';
      else text += String(v).padStart(2, '0');
    } else if (v === CODE_C) mode = 'C';
    else text += String.fromCharCode(v + 32);
  }
  return text;
}
