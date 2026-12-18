---
name: shipping-md
description: "Turn a shop's orders into print-ready shipping documents, as HTML the user prints or saves as PDF: 4x6 inch labels or A4 and Letter label sheets (2 or 4 up), packing slips, a customs summary (informational) and a pick list, with Code 128 order barcodes and addresses in US, UK, German, Japanese or Arabic order. Use when the user wants shipping labels, packing slips, a pick list or a customs summary for their orders, or asks to print today's parcels."
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/shipping-md/
  repository: https://github.com/isatimur/shipping-md
---

# shipping-md

Turn the user's orders into shipping documents. The input is one JSON file: the shop, the orders, the items. The output is HTML files. The user opens one and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/shipping-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/shipping-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/shipping-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/shipping-md.mjs`.

## Rules

- **The user's facts only.** Every name, address, SKU, weight, value and HS code comes from the user. Ask for what is missing. Never guess a weight, a value or an HS code.
- **Customs is informational.** The customs summary is not an official form. Tell the user to copy the facts onto the form their carrier asks for.
- **No carrier marks.** The documents carry no carrier logo and no tracking number format. The barcode is the shop's order number.
- **New files beside theirs.** Write the JSON and HTML as new files next to the user's orders; their own files stay as they are.
- **One spelling per country.** Write each country the same way everywhere, because an order is international when its country differs from the sender's.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet: the shop name and address, and for each order the order number, the recipient address, and the items with SKU, quantity, weight in grams and value. Ask for the parcel size and the service name only if the user cares (the service is free text, such as "Tracked 48, 2 to 3 days"). Ask for an HS code only for parcels that cross a border.

If the user says "no questions", take the defaults: theme `freight`, labels on 4x6, no parcel size. Say which defaults you took.

Done when: you have a sender, and for every order an id, a recipient and at least one item with a weight and a value, or the user chose the defaults.

### 2. Write the JSON

Write `orders.json` next to the user's files. Every field is in [references/schema.md](references/schema.md). Set each address `format` to `us`, `uk`, `de`, `jp` or `ar` so the lines come out in local order.

Done when: the file exists and every order has a unique `id` of printable ASCII characters.

### 3. Validate

```bash
node "ENGINE" validate orders.json
```

Fix every error and run it again. Read the warnings too: a missing parcel size prints a dash on the label.

Done when: validate reports no errors, and you have noted each warning for the report.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render the first label in every theme side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview orders.json --out orders-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 5. Render the documents

Render each document the user asked for. `--doc` is `labels` (default), `slips`, `customs` or `picklist`.

```bash
node "ENGINE" render orders.json --doc labels --theme freight --out labels.html
node "ENGINE" render orders.json --doc labels --paper a4 --up 4 --out label-sheets.html
node "ENGINE" render orders.json --doc slips --paper a4 --out slips.html
node "ENGINE" render orders.json --doc customs --out customs.html
node "ENGINE" render orders.json --doc picklist --out picklist.html
```

- `labels` print one 4x6 inch label per page, or 2 or 4 labels on an A4 or Letter sheet with `--paper a4|letter --up 2|4`.
- `slips`, `customs` and `picklist` print on A4 or Letter (default A4). Slips make one page per order. The customs summary makes one page per international order, and fails when there is none. The pick list adds up each SKU on one page.

Open each file. To print: margins "None", "Background graphics" on, scale 100%, and the paper size the command reported.

`node "ENGINE" pdf labels.html --out labels.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

Done when: each requested HTML file exists, and you have told the user its page count from the command output.

## Report back

Tell the user the output paths, the theme, the paper, the page counts and any warnings. Remind them the customs summary is informational. Keep it short.

## Troubleshooting

- **Text looks small.** An address or item list is long, so the text shrank to fit. Shorten it, or use a larger label sheet.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **The order id is refused.** Ids become barcodes, so they use letters, digits and punctuation only. Remove accents and spaces at the ends.

## Related skills

When the job grows past shipping-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/shipping-md.

- `receipt-md`, when the order needs a receipt: `/plugin install receipt-md@artifacts`
- `label-md`, when the products need labels: `/plugin install label-md@artifacts`
- `envelope-md`, when small orders go out in printed envelopes: `/plugin install envelope-md@artifacts`
