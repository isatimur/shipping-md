# Orders JSON

One file holds one shop and its orders. The JSON Schema is in [../schema.json](../schema.json).

## Top level

| Field | Required | Type | What it holds |
| --- | --- | --- | --- |
| `sender` | yes | object | `name` (the shop) and `address`. |
| `orders` | yes | list | 1 to 200 orders. |
| `currency` | no | `GBP`, `USD`, ... | Three capital letters. Default `USD`. |
| `service` | no | text | The service name as the user writes it, such as "Tracked 48, 2 to 3 days". |
| `parcel` | no | object | `length_cm`, `width_cm`, `height_cm`. The default for every order. |
| `date` | no | text | Printed on slips and the pick list. |
| `theme` | no | theme id | Default `freight`. See [themes.md](themes.md). |

Any other field is an error.

## Address

Used for `sender.address` and each `recipient`.

| Field | Required | What it holds |
| --- | --- | --- |
| `name`, `line1`, `city`, `postcode`, `country` | yes | The basics. |
| `company`, `line2`, `region`, `phone`, `email` | no | `region` is the state or prefecture. |
| `format` | no | `us` (default), `uk`, `de`, `jp` or `ar`. Sets the line order. `ar` sets the block right to left. |

Formats:

- `us`: name, company, street, `City, ST 12345`, COUNTRY.
- `uk`: name, company, street, CITY, POSTCODE, COUNTRY.
- `de`: name, company, street, `12345 City`, COUNTRY.
- `jp`: `〒postcode`, region, city and street, building, company, name with 様 (for Japanese names).
- `ar`: Arabic script, right to left.

Write a country the same way everywhere. An order counts as international when its `country` differs from the sender's `country`. "UK" and "United Kingdom" differ.

## Order

| Field | Required | What it holds |
| --- | --- | --- |
| `id` | yes | The order number, up to 24 printable ASCII characters, unique. It becomes the Code 128 barcode. |
| `recipient` | yes | An address. |
| `items` | yes | 1 to 24 items. |
| `service`, `parcel`, `date` | no | Override the top-level value. |
| `note` | no | A line for the packer, up to 300 characters. Printed on the slip. |

## Item

| Field | Required | What it holds |
| --- | --- | --- |
| `sku`, `name` | yes | Text. |
| `qty` | yes | Whole number, 1 to 9999. |
| `weight_g` | yes | Grams per unit. |
| `value` | yes | Value per unit in the document currency. |
| `hs` | no | Harmonized System code, 4 to 10 digits, such as `6912.00`. |
| `origin` | no | Country of origin. |

## Example

```json
{
  "sender": { "name": "Fernhill Ceramics", "address": { "name": "Fernhill Ceramics", "line1": "Unit 4, Mill Lane Yard", "city": "Hollowfield", "postcode": "ZZ4 2QA", "country": "United Kingdom", "format": "uk" } },
  "currency": "GBP",
  "service": "Tracked 48, 2 to 3 days",
  "parcel": { "length_cm": 28, "width_cm": 22, "height_cm": 14 },
  "orders": [
    {
      "id": "FH-20418",
      "recipient": { "name": "Imogen Aldridge", "line1": "12 Wren Close", "city": "Marlbury", "postcode": "ZZ9 3LT", "country": "United Kingdom", "format": "uk" },
      "items": [{ "sku": "MUG-SLT-01", "name": "Stoneware mug", "qty": 2, "weight_g": 380, "value": 18 }]
    }
  ]
}
```
