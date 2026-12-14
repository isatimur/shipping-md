// Text helpers: HTML escaping, text direction, and number formats.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

/** Money with two decimals and the currency code: "GBP 24.50". */
export function money(value, currency) {
  return `${currency} ${(Math.round(value * 100) / 100).toFixed(2)}`;
}

/** Grams as "840 g" below one kilogram and "1.24 kg" above. */
export function weight(grams) {
  return grams < 1000 ? `${Math.round(grams)} g` : `${(grams / 1000).toFixed(2)} kg`;
}
