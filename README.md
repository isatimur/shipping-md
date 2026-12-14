# shipping-md

[![CI](https://github.com/isatimur/shipping-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/shipping-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/shipping-md)](https://github.com/isatimur/shipping-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/shipping-md/)

Give your agent the orders, get packing slips and shipping labels to print.

![A 4 by 6 inch shipping label in the freight theme: a black band, a boxed ship-to address and a Code 128 barcode](site/shots/label-freight.jpg)

shipping-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/shipping-md/

## What it does

- Turns a list of orders into one JSON file, and the JSON into print-ready HTML.
- Makes four documents: shipping labels, packing slips, a customs summary and a pick list.
- Prints labels at 4 x 6 in, or 2 or 4 up on A4 and US Letter sheets.
- Draws Code 128 barcodes for order numbers in SVG. A test decodes the bars back to the number.
- Writes addresses in local order for the US, UK, Germany and Japan, and right to left for Arabic.
- Ships five themes, each with its own type and layout.
- Escapes all user text. Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

The customs summary is informational. It is not an official customs form. The documents carry no carrier logos and no real tracking formats.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/shipping-md
/plugin install shipping-md@shipping-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/shipping-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/shipping-md render orders.json --doc labels --out labels.html
```

## Ask your agent

> Here are today's five orders. Print the labels four to a sheet, a packing slip for each, and the pick list.

The skill will:

1. Ask for the details it does not have yet, such as a parcel size.
2. Write a JSON file next to your orders.
3. Validate it and fix every problem it finds.
4. Show the label in every theme, so you can pick one.
5. Render each document and open it for you to print.

The skill never invents weights, values or HS codes.

## Themes

| | | | | |
| --- | --- | --- | --- | --- |
| ![Freight theme](site/shots/label-freight.jpg) **freight**: warehouse stencil | ![Kraft theme](site/shots/label-kraft.jpg) **kraft**: typewriter on brown paper | ![Airmail theme](site/shots/label-airmail.jpg) **airmail**: striped border | ![Thermal theme](site/shots/label-thermal.jpg) **thermal**: monospace, dashed | ![Harbour theme](site/shots/label-harbour.jpg) **harbour**: navy and teal |

More in [skills/shipping-md/references/themes.md](skills/shipping-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/shipping-md.mjs <command>`. With npx, use `npx github:isatimur/shipping-md <command>`.

```text
shipping-md validate <orders.json>
shipping-md render   <orders.json> [--doc labels|slips|customs|picklist] [--theme <id>]
                     [--paper 4x6|a4|letter] [--up 2|4] [--out labels.html]
shipping-md preview  <orders.json> [--themes a,b] [--out previews.html]
shipping-md pdf      <file.html> [--out file.pdf]    # only when Playwright is installed
shipping-md themes
```

Labels default to 4x6. The other documents print on A4 or Letter.

The input format is in [skills/shipping-md/references/schema.md](skills/shipping-md/references/schema.md) and [schema/shipping-md.schema.json](schema/shipping-md.schema.json). The five examples in [examples/](examples/) are fictional.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, barcode, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x document x paper prints on the right pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
