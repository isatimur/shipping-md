// Kraft: a typewritten parcel tag on brown paper, with a red rubber stamp.

export default {
  id: 'kraft',
  label: 'Kraft typewriter',
  mood: 'Typewriter type on brown kraft paper, with a rubber-stamp heading. Handmade and warm.',
  fonts: ['Special+Elite', 'Courier+Prime:ital,wght@0,400;0,700;1,400'],
  css: `
.theme-kraft{--ink:#2a1b10;--paper:#d6b787;--muted:#6a4d31;--line:#8c6b44;--accent:#b0301c;--head:"Special Elite","American Typewriter","Courier New",monospace;--body:"Courier Prime","Courier New","Hiragino Sans","Noto Naskh Arabic",monospace;--mono:"Courier Prime","Courier New",monospace}
.theme-kraft.page{background:#e6d2ae}
.theme-kraft .lb-top{border-bottom:calc(var(--k)*.5mm) dashed var(--ink)}
.theme-kraft .lb-brand{font-size:1.2em;letter-spacing:.02em}
.theme-kraft .lb-service{border:calc(var(--k)*.5mm) solid var(--accent);color:var(--accent);padding:.25em .6em;transform:rotate(-2.5deg);text-transform:uppercase;letter-spacing:.08em;font-weight:700}
.theme-kraft .lb-to{border:calc(var(--k)*.6mm) solid var(--ink);background:rgba(255,246,226,.55);box-shadow:calc(var(--k)*1.2mm) calc(var(--k)*1.2mm) 0 rgba(42,27,16,.18)}
.theme-kraft .lb-h{display:inline-block;color:var(--accent);border:calc(var(--k)*.5mm) solid var(--accent);padding:.1em .6em;transform:rotate(-2deg);font-size:1.05em}
.theme-kraft .al-name{font-weight:700}
.theme-kraft .lb-meta{border:calc(var(--k)*.4mm) dashed var(--ink)}
.theme-kraft .mc+.mc{border-inline-start:calc(var(--k)*.4mm) dashed var(--ink)}
.theme-kraft .lb-code{background:#f6ecd7;padding:.5em .6em .3em}
.theme-kraft .pg-head{border-bottom:calc(var(--k)*.6mm) dashed var(--ink)}
.theme-kraft .pg-title{color:var(--accent);transform:rotate(-1.5deg);transform-origin:left bottom;letter-spacing:.03em}
.theme-kraft .pg-code{background:#f6ecd7;padding:.4em .6em .2em}
.theme-kraft .ab-h{border-bottom:calc(var(--k)*.4mm) dashed var(--ink)}
.theme-kraft .tbl th{border-bottom:calc(var(--k)*.5mm) dashed var(--ink)}
.theme-kraft .tbl td{border-bottom:calc(var(--k)*.3mm) dotted var(--ink)}
.theme-kraft .notice{border-style:dashed}
.theme-kraft .pg-foot{border-top:calc(var(--k)*.4mm) dashed var(--ink)}
`,
};
