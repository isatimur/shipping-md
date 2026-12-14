// Thermal: what a warehouse label printer makes. Monospace capitals, dashed rules, no fills.

export default {
  id: 'thermal',
  label: 'Thermal printer',
  mood: 'Monospace capitals, dashed rules, no fills. Plain black, built to save ink and scan every time.',
  fonts: ['IBM+Plex+Mono:wght@400;500;700'],
  css: `
.theme-thermal{--ink:#000000;--paper:#ffffff;--muted:#222222;--line:#000000;--accent:#000000;--head:"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;--body:"IBM Plex Mono",ui-monospace,Menlo,Consolas,"Hiragino Sans","Noto Naskh Arabic",monospace;--mono:"IBM Plex Mono",ui-monospace,monospace}
.theme-thermal .lb-top{border-bottom:calc(var(--k)*.6mm) dashed var(--ink)}
.theme-thermal .lb-brand{text-transform:uppercase;font-size:1.05em}
.theme-thermal .lb-service{text-transform:uppercase}
.theme-thermal .lb-from{text-transform:uppercase;color:var(--ink)}
.theme-thermal .lb-to{border:0;border-bottom:calc(var(--k)*.6mm) dashed var(--ink);padding-inline:0}
.theme-thermal .lb-h::before{content:"> "}
.theme-thermal .lb-to .addr{font-weight:500;font-size:1.5em;line-height:1.22}
.theme-thermal .al{text-transform:uppercase}
.theme-thermal .lb-meta{border:0;border-bottom:calc(var(--k)*.6mm) dashed var(--ink)}
.theme-thermal .mc{padding-inline:0}
.theme-thermal .mc+.mc{border-inline-start:0;padding-inline-start:.6em}
.theme-thermal .mc-k::after{content:":"}
.theme-thermal .bc{height:calc(var(--k)*22mm)}
.theme-thermal .lb-id{letter-spacing:.12em;font-weight:700}
.theme-thermal .pg-head{border-bottom:calc(var(--k)*.7mm) dashed var(--ink)}
.theme-thermal .pg-title{text-transform:uppercase;font-weight:700;font-size:2.1em;letter-spacing:-.02em}
.theme-thermal .pg-brand::before{content:"// "}
.theme-thermal .ab-h{border-bottom:calc(var(--k)*.4mm) dashed var(--ink);color:var(--ink)}
.theme-thermal .tbl th{border-bottom:calc(var(--k)*.5mm) dashed var(--ink)}
.theme-thermal .tbl td{border-bottom:calc(var(--k)*.3mm) dashed var(--ink)}
.theme-thermal .pg-note{border-inline-start:calc(var(--k)*.8mm) dashed var(--ink)}
.theme-thermal .notice{border-style:dashed}
.theme-thermal .pg-foot{border-top:calc(var(--k)*.5mm) dashed var(--ink);color:var(--ink)}
`,
};
