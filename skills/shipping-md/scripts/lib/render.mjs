// Render a shipment document to one self-contained, print-ready HTML file.
// Four kinds: labels, slips, customs, picklist. @page matches the paper, and a small inline
// script shrinks the text of each label or page until it fits (data-fit="ok" on <html>).

import { esc, money, weight } from './text.mjs';
import { formatAddress } from './address.mjs';
import { barcodeSvg } from './code128.mjs';
import { PAPERS, KINDS, KIND_IDS, UP_IDS } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d6d6d0;display:flex;flex-direction:column;align-items:center;gap:28px;padding:32px 16px;min-height:100vh}
.sheet{position:relative;flex:none;width:var(--pw);height:calc(var(--ph) - .3mm);background:#fff;overflow:hidden;display:grid;grid-template-columns:repeat(var(--cols),1fr);grid-template-rows:repeat(var(--rows),1fr);padding:var(--sp);box-shadow:0 1px 2px rgba(0,0,0,.1),0 14px 36px rgba(0,0,0,.16)}
.cell{display:flex;align-items:center;justify-content:center;border:.2mm dashed #8c8c86;min-width:0;min-height:0}
.sheet-single .cell{border:0}
.label,.page{font-family:var(--body);color:var(--ink);font-size:calc(var(--k) * var(--scale, 1) * 10pt);overflow-wrap:anywhere;overflow:hidden}
.label{position:relative;flex:none;width:var(--w);height:var(--h);display:flex;flex-direction:column;gap:calc(var(--k)*2.4mm);padding:calc(var(--k)*5mm);background:var(--paper,#fff)}
.page{position:relative;flex:none;width:var(--w);height:calc(var(--h) - .3mm);display:flex;flex-direction:column;gap:calc(var(--k)*4.6mm);padding:calc(var(--k)*14mm) calc(var(--k)*14mm) calc(var(--k)*11mm);background:var(--paper,#fff);box-shadow:0 1px 2px rgba(0,0,0,.1),0 14px 36px rgba(0,0,0,.16)}
.fit-box{flex:1 1 auto;min-height:0;overflow:hidden}
.al{display:block}.al-name{font-weight:700}
.tel{margin-top:.5em;font-size:.9em}
.lb-top{flex:none;display:flex;justify-content:space-between;align-items:baseline;gap:.8em;padding-bottom:.5em;border-bottom:.35mm solid var(--line)}
.lb-brand{font-family:var(--head);font-weight:700;font-size:1.15em;line-height:1.1}
.lb-service{font-size:.78em;text-align:end;line-height:1.2}
.lb-from{flex:none;font-size:.76em;line-height:1.3;color:var(--muted)}
.lb-from .k{font-family:var(--head);font-weight:700;color:var(--ink);letter-spacing:.08em;text-transform:uppercase;margin-inline-end:.5em}
.lb-to{padding:calc(var(--k)*3mm) calc(var(--k)*3.4mm);border:.5mm solid var(--ink)}
.lb-h{font-family:var(--head);font-size:.95em;letter-spacing:.1em;text-transform:uppercase;margin-bottom:.5em}
.lb-to .addr{font-size:1.65em;line-height:1.18;font-style:normal}
.lb-to .al-name{font-size:1.1em}
.lb-meta{flex:none;display:grid;grid-template-columns:repeat(3,1fr);border:.35mm solid var(--line)}
.mc{padding:.45em .6em;min-width:0}.mc+.mc{border-inline-start:.35mm solid var(--line)}
.mc-k{display:block;font-size:.6em;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.mc-v{display:block;font-size:.92em;font-weight:700;line-height:1.2}
.lb-code{flex:none;text-align:center}
.bc{display:block;width:100%;height:calc(var(--k)*18mm)}
.lb-id{font-family:var(--mono);font-size:1.15em;letter-spacing:.18em;margin-top:.35em}
.pg-head{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:1.4em;padding-bottom:calc(var(--k)*3.2mm);border-bottom:.8mm solid var(--ink)}
.pg-brand{font-size:.92em;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:.5em}
.pg-title{font-family:var(--head);font-size:2.4em;line-height:1}
.pg-code{flex:none;width:calc(var(--k)*58mm)}
.pg-code .bc{height:calc(var(--k)*11mm)}
.pg-code .lb-id{font-size:.85em;text-align:center}
.pg-meta{flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:.8em;font-size:.92em}
.pg-addr{flex:none;display:grid;grid-template-columns:1.35fr 1fr;gap:calc(var(--k)*9mm)}
.ab-h{font-family:var(--head);font-size:.72em;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);padding-bottom:.35em;margin-bottom:.5em;border-bottom:.3mm solid var(--line)}
.ab .addr{font-size:1.12em;line-height:1.35;font-style:normal}.ab-from .addr{font-size:.92em;color:var(--muted)}
.tbl{width:100%;border-collapse:collapse;font-size:.95em}
.tbl th{font-family:var(--head);font-size:.74em;letter-spacing:.1em;text-transform:uppercase;text-align:start;padding:.55em .6em;border-bottom:.5mm solid var(--ink)}
.tbl td{padding:.55em .6em;vertical-align:top;border-bottom:.25mm solid var(--line)}
.tbl .num{text-align:end;white-space:nowrap;font-variant-numeric:tabular-nums}
.tbl .sku{font-family:var(--mono);font-size:.92em;white-space:nowrap}
.tbl .tot td{font-weight:700;border-bottom:0;border-top:.5mm solid var(--ink)}
.chk{width:2.2em}.chk i{display:inline-block;width:1em;height:1em;border:.14em solid currentColor;vertical-align:-.15em}
.pg-note{flex:none;padding:.35em .9em;border-inline-start:1mm solid var(--accent);font-size:.95em}
.notice{flex:none;padding:.6em .9em;border:.4mm solid var(--ink);font-size:.9em;line-height:1.4}
.pg-sum{flex:none;display:flex;justify-content:flex-end;gap:2.4em;font-weight:700}
.pg-foot{flex:none;display:flex;justify-content:space-between;gap:1em;font-size:.8em;color:var(--muted);padding-top:.7em;border-top:.3mm solid var(--line)}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .label{box-shadow:0 1px 2px rgba(0,0,0,.1),0 14px 36px rgba(0,0,0,.16)}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c;text-align:center}
.preview figcaption span{color:#5f6368;font-weight:400}
.previews{display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start}
@media print{
  html,body{width:var(--pw);margin:0;padding:0}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet,.page{box-shadow:none;break-after:page;page-break-after:always}
  .sheet:last-child,.page:last-child{break-after:auto;page-break-after:auto}
}`;

// Shrink the text of each label or page in small steps until its flexible region fits.
// Runs again after web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function over(r){return r&&(r.scrollHeight>r.clientHeight+1||r.scrollWidth>r.clientWidth+1)}function fit(){var bad=0,min=1;document.querySelectorAll('[data-unit]').forEach(function(u){var r=u.querySelector('.fit-box');var s=1;u.style.setProperty('--scale','1');while(over(r)&&s>0.4){s=Math.round((s-0.03)*100)/100;u.style.setProperty('--scale',String(s));}u.setAttribute('data-scale',String(s));if(s<min)min=s;if(over(r))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');document.documentElement.setAttribute('data-min-scale',String(min));}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

const pickTheme = (id) => {
  const t = THEMES[id];
  if (!t) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return t;
};

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const num = (n) => (Math.round(n * 10) / 10).toString();

/** The facts about one order, in numbers. */
export function orderStats(doc, o) {
  const units = o.items.reduce((a, i) => a + i.qty, 0);
  const grams = o.items.reduce((a, i) => a + i.qty * i.weight_g, 0);
  const value = o.items.reduce((a, i) => a + i.qty * i.value, 0);
  const p = o.parcel || doc.parcel;
  return {
    units,
    grams,
    value,
    currency: doc.currency || 'USD',
    service: o.service || doc.service || '',
    parcel: p ? `${num(p.length_cm)} × ${num(p.width_cm)} × ${num(p.height_cm)} cm` : '–',
  };
}

const sameCountry = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
/** An order is international when the recipient's country differs from the sender's. */
export const isInternational = (doc, o) => !sameCountry(doc.sender.address.country, o.recipient.country);
export const internationalOrders = (doc) => doc.orders.filter((o) => isInternational(doc, o));

/** How many pages a document prints on. The print check uses it. */
export function expectedPages(doc, { kind = 'labels', paper, up = 4 } = {}) {
  const n = doc.orders.length;
  if (kind === 'labels') return paper === '4x6' || !paper ? n : Math.ceil(n / up);
  if (kind === 'slips') return n;
  if (kind === 'customs') return internationalOrders(doc).length;
  return 1;
}

const addr = (a) => {
  const { lines, dir } = formatAddress(a);
  return `<address class="addr" dir="${dir}">${lines.map((l) => `<span class="al al-${l.role}">${esc(l.text)}</span>`).join('')}</address>`;
};
const tel = (a) => (a.phone ? `<p class="tel" dir="ltr">${esc(a.phone)}</p>` : '');
const oneLine = (a) => {
  const { lines, dir } = formatAddress(a);
  return `<span dir="${dir}">${esc(lines.map((l) => l.text).join(', '))}</span>`;
};
const code = (id) => `<div class="lb-code">${barcodeSvg(id)}<p class="lb-id" dir="ltr">${esc(id)}</p></div>`;
const cell = (k, v) => `<div class="mc"><span class="mc-k">${k}</span><span class="mc-v" dir="auto">${esc(v)}</span></div>`;

function label(doc, o, theme, w, h) {
  const st = orderStats(doc, o);
  const k = (w / 101.6).toFixed(4);
  return `<section class="label theme-${theme.id}" data-unit style="--w:${w}mm;--h:${h}mm;--k:${k}">
<header class="lb-top"><span class="lb-brand" dir="auto">${esc(doc.sender.name)}</span><span class="lb-service" dir="auto">${esc(st.service)}</span></header>
<p class="lb-from"><span class="k">From</span>${oneLine(doc.sender.address)}</p>
<div class="lb-to fit-box"><p class="lb-h">Ship to</p>${addr(o.recipient)}${tel(o.recipient)}</div>
<div class="lb-meta">${cell('Contents', weight(st.grams))}${cell('Parcel', st.parcel)}${cell('Items', String(st.units))}</div>
${code(o.id)}
</section>`;
}

function labelSheets(doc, theme, paper, up) {
  const p = PAPERS[paper];
  if (paper === '4x6') {
    return doc.orders
      .map((o) => `<div class="sheet sheet-single" style="--pw:${p.w}mm;--ph:${p.h}mm;--cols:1;--rows:1;--sp:0mm"><div class="cell">${label(doc, o, theme, p.w, p.h)}</div></div>`)
      .join('\n');
  }
  const landscape = up === 2;
  const pw = landscape ? p.h : p.w;
  const ph = landscape ? p.w : p.h;
  const cols = 2;
  const rows = up / 2;
  const sp = 5;
  const cw = (pw - sp * 2) / cols - 6;
  const ch = (ph - sp * 2) / rows - 6;
  const sheets = [];
  for (let i = 0; i < doc.orders.length; i += up) {
    const group = doc.orders.slice(i, i + up);
    const cells = group.map((o) => `<div class="cell">${label(doc, o, theme, +cw.toFixed(2), +ch.toFixed(2))}</div>`);
    while (cells.length < up) cells.push('<div class="cell"></div>');
    sheets.push(`<div class="sheet" style="--pw:${pw}mm;--ph:${ph}mm;--cols:${cols};--rows:${rows};--sp:${sp}mm">${cells.join('')}</div>`);
  }
  return sheets.join('\n');
}

/** A page of A4 or Letter: head, optional blocks, a fitted table and a foot. */
function pageShell(doc, theme, paper, { title, code: barcode, meta = '', blocks = '', table, extra = '', foot }) {
  const p = PAPERS[paper];
  const k = (p.w / 210).toFixed(4);
  return `<section class="page theme-${theme.id}" data-unit style="--w:${p.w}mm;--h:${p.h}mm;--k:${k};--pw:${p.w}mm;--ph:${p.h}mm">
<header class="pg-head"><div><p class="pg-brand" dir="auto">${esc(doc.sender.name)}</p><h1 class="pg-title">${title}</h1></div>${barcode ? `<div class="pg-code">${code(barcode)}</div>` : ''}</header>
${meta}${blocks}
<div class="fit-box">${table}</div>
${extra}
<footer class="pg-foot">${foot}</footer>
</section>`;
}

const metaRow = (pairs) => `<div class="pg-meta">${pairs.filter(Boolean).map(([k, v]) => cell(k, v)).join('')}</div>`;
const parties = (doc, o) => `<div class="pg-addr"><div class="ab"><p class="ab-h">Ship to</p>${addr(o.recipient)}${tel(o.recipient)}</div><div class="ab ab-from"><p class="ab-h">From</p>${addr(doc.sender.address)}${tel(doc.sender.address)}</div></div>`;
const note = (o) => (o.note ? `<p class="pg-note" dir="auto">${esc(o.note)}</p>` : '');

function slip(doc, o, theme, paper) {
  const st = orderStats(doc, o);
  const rows = o.items
    .map((i) => `<tr><td class="chk"><i></i></td><td class="sku" dir="ltr">${esc(i.sku)}</td><td dir="auto">${esc(i.name)}</td><td class="num">${i.qty}</td><td class="num">${esc(weight(i.qty * i.weight_g))}</td></tr>`)
    .join('');
  const table = `<table class="tbl"><thead><tr><th class="chk"></th><th>SKU</th><th>Item</th><th class="num">Qty</th><th class="num">Weight</th></tr></thead><tbody>${rows}</tbody></table>`;
  return pageShell(doc, theme, paper, {
    title: 'Packing slip',
    code: o.id,
    meta: metaRow([['Order', o.id], ['Date', o.date || doc.date || '–'], ['Service', st.service || '–'], ['Parcel', st.parcel]]),
    blocks: parties(doc, o),
    table,
    extra: `<div class="pg-sum"><span>${st.units} item${st.units === 1 ? '' : 's'}</span><span>${esc(weight(st.grams))}</span></div>${note(o)}`,
    foot: '<span>Packed by ____________________</span><span>Checked by ____________________</span>',
  });
}

function customs(doc, o, theme, paper) {
  const st = orderStats(doc, o);
  const rows = o.items
    .map(
      (i) =>
        `<tr><td class="sku" dir="ltr">${esc(i.sku)}</td><td dir="auto">${esc(i.name)}</td><td class="sku" dir="ltr">${esc(i.hs || '–')}</td><td dir="auto">${esc(i.origin || '–')}</td><td class="num">${i.qty}</td><td class="num">${esc(weight(i.qty * i.weight_g))}</td><td class="num">${esc(money(i.value, st.currency))}</td><td class="num">${esc(money(i.qty * i.value, st.currency))}</td></tr>`,
    )
    .join('');
  const table = `<table class="tbl"><thead><tr><th>SKU</th><th>Description</th><th>HS code</th><th>Origin</th><th class="num">Qty</th><th class="num">Net weight</th><th class="num">Unit value</th><th class="num">Total</th></tr></thead><tbody>${rows}<tr class="tot"><td colspan="4">Total</td><td class="num">${st.units}</td><td class="num">${esc(weight(st.grams))}</td><td></td><td class="num">${esc(money(st.value, st.currency))}</td></tr></tbody></table>`;
  return pageShell(doc, theme, paper, {
    title: 'Customs summary',
    code: o.id,
    meta: metaRow([['Order', o.id], ['Date', o.date || doc.date || '–'], ['Currency', st.currency], ['Service', st.service || '–']]),
    blocks: `<p class="notice">Informational summary of the parcel contents. It is not an official customs form. Copy these facts onto the form your carrier asks for.</p>${parties(doc, o)}`,
    table,
    extra: note(o),
    foot: '<span>Declared by ____________________</span><span>Date ____________</span>',
  });
}

function pickList(doc, theme, paper) {
  const lines = new Map();
  for (const o of doc.orders) {
    for (const i of o.items) {
      const l = lines.get(i.sku) || { sku: i.sku, name: i.name, qty: 0, orders: [] };
      l.qty += i.qty;
      l.orders.push(`${o.id} ×${i.qty}`);
      lines.set(i.sku, l);
    }
  }
  const list = [...lines.values()].sort((a, b) => (a.sku < b.sku ? -1 : a.sku > b.sku ? 1 : 0));
  const units = list.reduce((a, l) => a + l.qty, 0);
  const rows = list
    .map((l) => `<tr><td class="chk"><i></i></td><td class="sku" dir="ltr">${esc(l.sku)}</td><td dir="auto">${esc(l.name)}</td><td class="num">${l.qty}</td><td dir="ltr">${esc(l.orders.join(', '))}</td></tr>`)
    .join('');
  const table = `<table class="tbl"><thead><tr><th class="chk"></th><th>SKU</th><th>Item</th><th class="num">Qty</th><th>Orders</th></tr></thead><tbody>${rows}<tr class="tot"><td colspan="3">Total</td><td class="num">${units}</td><td></td></tr></tbody></table>`;
  return pageShell(doc, theme, paper, {
    title: 'Pick list',
    meta: metaRow([['Orders', String(doc.orders.length)], ['SKUs', String(list.length)], ['Units', String(units)], ['Date', doc.date || '–']]),
    table,
    foot: '<span>Picked by ____________________</span><span>Date ____________</span>',
  });
}

function shell({ title, themes, size, body, webfonts, pw }) {
  return `<!doctype html>
<html lang="en" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
${size ? `@page{size:${size};margin:0}` : ''}
:root{--pw:${pw || 'auto'}}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one print-ready document. kind: labels, slips, customs or picklist. */
export function renderDoc(doc, { kind = 'labels', theme, paper, up = 4, webfonts = true } = {}) {
  if (!KINDS[kind]) throw new Error(`unknown document "${kind}"; use one of: ${KIND_IDS.join(', ')}`);
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const pid = paper || KINDS[kind].defaultPaper;
  if (!KINDS[kind].papers.includes(pid)) throw new Error(`${kind} print on ${KINDS[kind].papers.join(' or ')}, not ${pid}`);
  if (!UP_IDS.includes(up)) throw new Error(`--up must be ${UP_IDS.join(' or ')}`);
  const p = PAPERS[pid];
  let body;
  let size = `${p.w}mm ${p.h}mm`;
  let pw = `${p.w}mm`;
  if (kind === 'labels') {
    body = labelSheets(doc, t, pid, up);
    if (pid !== '4x6' && up === 2) {
      size = `${p.h}mm ${p.w}mm`;
      pw = `${p.h}mm`;
    }
  } else if (kind === 'slips') body = doc.orders.map((o) => slip(doc, o, t, pid)).join('\n');
  else if (kind === 'customs') {
    const list = internationalOrders(doc);
    if (!list.length) throw new Error(`no international orders: every recipient is in ${doc.sender.address.country}, so there is nothing to declare`);
    body = list.map((o) => customs(doc, o, t, pid)).join('\n');
  } else body = pickList(doc, t, pid);
  return shell({ title: `${KINDS[kind].label} · ${doc.sender.name}`, themes: [t], size, body, webfonts, pw });
}

/** The first order's label in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = PAPERS['4x6'];
  const body = `<div class="previews">${list
    .map((t) => `<figure class="preview">${label(doc, doc.orders[0], t, p.w, p.h)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n')}</div>`;
  return shell({ title: `Label themes · ${doc.sender.name}`, themes: list, size: '', body, webfonts });
}
