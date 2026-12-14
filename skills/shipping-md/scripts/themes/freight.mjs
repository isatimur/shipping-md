// Freight: warehouse stencil. Black bands, safety yellow, stencil capitals over a narrow grotesk.
// All sizes scale with --k, so the same theme fits a 4x6 label, an A4 cell and a Letter page.

export default {
  id: 'freight',
  label: 'Freight stencil',
  mood: 'Warehouse stencil: black bands, safety yellow, heavy capitals. Loud, legible, built for a loading dock.',
  fonts: ['Saira+Stencil+One', 'Barlow+Semi+Condensed:wght@400;500;600;700'],
  css: `
.theme-freight{--ink:#0e0e0e;--paper:#ffffff;--muted:#454545;--line:#0e0e0e;--accent:#ffd400;--head:"Saira Stencil One","Impact","Arial Narrow",sans-serif;--body:"Barlow Semi Condensed","Arial Narrow","Hiragino Sans","Noto Sans JP","Noto Naskh Arabic","Geeza Pro",sans-serif;--mono:"Barlow Semi Condensed","Arial Narrow",ui-monospace,monospace}
.theme-freight .lb-top{background:var(--ink);color:var(--accent);margin:calc(var(--k)*-5mm) calc(var(--k)*-5mm) 0;padding:calc(var(--k)*3.4mm) calc(var(--k)*5mm);border:0}
.theme-freight .lb-brand{font-size:1.35em;letter-spacing:.03em;text-transform:uppercase}
.theme-freight .lb-service{color:#fff;font-weight:600;text-transform:uppercase;letter-spacing:.06em}
.theme-freight .lb-to{border:calc(var(--k)*.9mm) solid var(--ink);position:relative}
.theme-freight .lb-h{display:inline-block;background:var(--accent);padding:.15em .6em;font-size:1.05em;margin-bottom:.7em}
.theme-freight .lb-to .addr{font-weight:600;text-transform:uppercase;letter-spacing:.01em}
.theme-freight .lb-meta{border:calc(var(--k)*.6mm) solid var(--ink)}
.theme-freight .mc+.mc{border-inline-start:calc(var(--k)*.6mm) solid var(--ink)}
.theme-freight .mc-k{font-weight:700;color:var(--ink)}
.theme-freight .lb-id{font-family:var(--head);letter-spacing:.14em}
.theme-freight .pg-head{background:var(--ink);color:#fff;margin:calc(var(--k)*-14mm) calc(var(--k)*-14mm) 0;padding:calc(var(--k)*9mm) calc(var(--k)*14mm) calc(var(--k)*5mm);border-bottom:calc(var(--k)*2.4mm) solid var(--accent);align-items:center}
.theme-freight .pg-brand{color:var(--accent);letter-spacing:.14em}
.theme-freight .pg-title{text-transform:uppercase;letter-spacing:.02em}
.theme-freight .pg-code{background:#fff;color:var(--ink);padding:.5em .7em .3em}
.theme-freight .ab-h{color:var(--ink);border-bottom:calc(var(--k)*.8mm) solid var(--ink)}
.theme-freight .tbl th{background:var(--accent);color:var(--ink);border-bottom:calc(var(--k)*.8mm) solid var(--ink)}
.theme-freight .tbl td{border-bottom:calc(var(--k)*.3mm) solid var(--ink)}
.theme-freight .pg-note{background:#fff7c2}
.theme-freight .pg-foot{color:var(--ink);font-weight:600}
`,
};
