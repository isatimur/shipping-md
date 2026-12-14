// Harbour: a modern fulfilment desk. Navy blocks, one teal line, rounded corners, a friendly variable grotesk.

export default {
  id: 'harbour',
  label: 'Harbour navy',
  mood: 'Navy blocks, one teal line and rounded corners. Calm, modern, for a tidy online shop.',
  fonts: ['Bricolage+Grotesque:opsz,wght@12..96,300..800'],
  css: `
.theme-harbour{--ink:#0b2545;--paper:#ffffff;--muted:#4c6178;--line:#c3d1de;--accent:#0fa9a3;--head:"Bricolage Grotesque","Helvetica Neue",Arial,sans-serif;--body:"Bricolage Grotesque","Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP","Noto Naskh Arabic",sans-serif;--mono:ui-monospace,"SF Mono",Menlo,monospace}
.theme-harbour .lb-top{border-bottom:calc(var(--k)*1.1mm) solid var(--accent)}
.theme-harbour .lb-brand{font-weight:800;font-size:1.25em;letter-spacing:-.01em}
.theme-harbour .lb-service{color:var(--accent);font-weight:700}
.theme-harbour .lb-to{border:calc(var(--k)*.7mm) solid var(--ink);border-radius:calc(var(--k)*3.2mm)}
.theme-harbour .lb-h{display:inline-block;background:var(--ink);color:#fff;padding:.25em .8em;border-radius:99em;font-size:.8em;letter-spacing:.1em}
.theme-harbour .lb-to .addr{font-weight:600;letter-spacing:-.01em}
.theme-harbour .lb-meta{border:calc(var(--k)*.4mm) solid var(--line);border-radius:calc(var(--k)*2.4mm);background:#f1f6fa}
.theme-harbour .mc-v{color:var(--ink)}
.theme-harbour .pg-head{border-bottom:calc(var(--k)*1.2mm) solid var(--accent)}
.theme-harbour .pg-title{font-weight:800;letter-spacing:-.03em;font-size:2.7em}
.theme-harbour .pg-brand{color:var(--accent)}
.theme-harbour .ab-h{color:var(--accent);font-weight:700}
.theme-harbour .ab-from .addr{color:var(--muted)}
.theme-harbour .tbl th{background:var(--ink);color:#fff;border-bottom:0}
.theme-harbour .tbl th:first-child{border-top-left-radius:calc(var(--k)*2mm)}
.theme-harbour .tbl th:last-child{border-top-right-radius:calc(var(--k)*2mm)}
.theme-harbour .tbl td{border-bottom:calc(var(--k)*.3mm) solid var(--line)}
.theme-harbour .tbl .tot td{border-top:calc(var(--k)*.7mm) solid var(--accent)}
.theme-harbour .pg-note{background:#f1f6fa;border-radius:0 calc(var(--k)*2mm) calc(var(--k)*2mm) 0}
.theme-harbour .notice{border-radius:calc(var(--k)*2.4mm);background:#f1f6fa;border-color:var(--ink)}
`,
};
