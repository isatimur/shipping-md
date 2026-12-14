// Airmail: the red and blue striped border, a Baskerville address and a spaced sans for labels.

export default {
  id: 'airmail',
  label: 'Airmail stripes',
  mood: 'Red and blue striped border, Baskerville address, spaced capitals. Classic and a little romantic.',
  fonts: ['Libre+Baskerville:ital,wght@0,400;0,700;1,400', 'Josefin+Sans:wght@400;600;700'],
  css: `
.theme-airmail{--ink:#14213d;--paper:#fffdf8;--muted:#566176;--line:#b8bfcf;--accent:#c8102e;--head:"Josefin Sans","Gill Sans","Avenir Next",sans-serif;--body:"Libre Baskerville","Baskerville",Georgia,"Hiragino Mincho ProN","Noto Naskh Arabic",serif;--mono:"Josefin Sans",ui-monospace,monospace}
.theme-airmail.label{padding:calc(var(--k)*9.5mm) calc(var(--k)*8.5mm) calc(var(--k)*7.5mm)}
.theme-airmail.page{padding:calc(var(--k)*19mm) calc(var(--k)*19mm) calc(var(--k)*15mm)}
.theme-airmail.label::before,.theme-airmail.page::before{content:"";position:absolute;inset:0;padding:calc(var(--k)*3.2mm);background:repeating-linear-gradient(135deg,#c8102e 0 3.2mm,#fffdf8 3.2mm 6.4mm,#1d3f8f 6.4mm 9.6mm,#fffdf8 9.6mm 12.8mm);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;pointer-events:none}
.theme-airmail .lb-top{border-bottom:calc(var(--k)*.4mm) solid var(--ink)}
.theme-airmail .lb-brand{font-style:italic;font-weight:700;font-size:1.2em}
.theme-airmail .lb-service{font-family:var(--head);letter-spacing:.16em;text-transform:uppercase;font-size:.7em;color:var(--accent);font-weight:700}
.theme-airmail .lb-to{border:0;border-top:calc(var(--k)*.9mm) double var(--ink);border-bottom:calc(var(--k)*.9mm) double var(--ink)}
.theme-airmail .lb-h{color:var(--accent);letter-spacing:.3em;font-weight:700;font-size:.8em}
.theme-airmail .lb-to .addr{font-size:1.5em;line-height:1.25}
.theme-airmail .al-name{font-style:italic}
.theme-airmail .lb-meta{border:0;border-top:calc(var(--k)*.3mm) solid var(--ink);border-bottom:calc(var(--k)*.3mm) solid var(--ink)}
.theme-airmail .mc-k{letter-spacing:.2em}
.theme-airmail .lb-id{letter-spacing:.3em}
.theme-airmail .pg-head{border-bottom:calc(var(--k)*.9mm) double var(--ink)}
.theme-airmail .pg-title{font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:1.9em;color:var(--accent)}
.theme-airmail .pg-brand{font-family:var(--head);letter-spacing:.2em}
.theme-airmail .ab-h{letter-spacing:.28em;color:var(--accent)}
.theme-airmail .tbl th{letter-spacing:.18em;border-bottom:calc(var(--k)*.5mm) solid var(--ink);color:var(--accent)}
.theme-airmail .tbl td{border-bottom:calc(var(--k)*.2mm) solid var(--line)}
.theme-airmail .pg-note{border-inline-start-color:#1d3f8f;font-style:italic}
`,
};
