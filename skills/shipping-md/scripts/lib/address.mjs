// Address formats: the same fields, in the order each country writes them.
// formatAddress returns lines tagged with a role, so themes can style the name.

export const FORMATS = ['us', 'uk', 'de', 'jp', 'ar'];
export const DEFAULT_FORMAT = 'us';

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const join = (...parts) => parts.filter((p) => p && String(p).trim()).join(' ');

/** Lines of a postal address in local order. dir is 'rtl' for the Arabic format. */
export function formatAddress(a) {
  const f = a.format || DEFAULT_FORMAT;
  const name = { role: 'name', text: a.name };
  const company = { role: 'line', text: a.company };
  const l1 = { role: 'line', text: a.line1 };
  const l2 = { role: 'line', text: a.line2 };
  const country = { role: 'country', text: a.country };
  let lines;
  switch (f) {
    case 'uk':
      lines = [name, company, l1, l2, { role: 'city', text: String(a.city).toUpperCase() }, { role: 'post', text: String(a.postcode).toUpperCase() }, { ...country, text: String(a.country).toUpperCase() }];
      break;
    case 'de':
      lines = [name, company, l1, l2, { role: 'city', text: join(a.postcode, a.city) }, { ...country, text: String(a.country).toUpperCase() }];
      break;
    case 'jp':
      lines = [
        { role: 'post', text: `〒${a.postcode}` },
        { role: 'line', text: join(a.region, a.city) + (a.line1 ? ` ${a.line1}` : '') },
        l2,
        company,
        { ...name, text: CJK.test(a.name) ? `${a.name} 様` : a.name },
        country,
      ];
      break;
    case 'ar':
      lines = [name, company, l1, l2, { role: 'city', text: join(a.city, a.postcode) }, country];
      break;
    default:
      lines = [name, company, l1, l2, { role: 'city', text: `${a.city}${a.region ? `, ${a.region}` : ''} ${a.postcode}`.trim() }, { ...country, text: String(a.country).toUpperCase() }];
  }
  return { lines: lines.filter((l) => l.text && String(l.text).trim()), dir: f === 'ar' ? 'rtl' : 'ltr' };
}
