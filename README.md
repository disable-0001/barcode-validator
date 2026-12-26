# Barcode validator for UPC, EAN, GTIN and ISBN (JavaScript, no dependencies)

Checks a list of barcodes and repairs the ones that a spreadsheet broke:

- check digit of UPC-A, UPC-E, EAN-8, EAN-13, GTIN-14 and ISBN-13
- zeros that Excel removed at the front of a UPC
- scientific notation such as `1.93655E+11`
- UPC-E to UPC-A
- duplicates, also when one row holds the UPC and another row holds its EAN form
- the GS1 office behind the prefix, and codes for in-store use, coupons, books and magazines

[Barcodes.gg](https://barcodes.gg) maintains this repository. You can also run it without code as the [Barcode Validator Actor on Apify](https://apify.com/barcodesgg/barcode-validator).

## In your browser

Paste a column of codes, and copy it back with the lost zeros in place: [English](https://disable-0001.github.io/barcode-validator/), [Deutsch](https://disable-0001.github.io/barcode-validator/de/), [Español](https://disable-0001.github.io/barcode-validator/es/), [Français](https://disable-0001.github.io/barcode-validator/fr/), [Italiano](https://disable-0001.github.io/barcode-validator/it/), [Nederlands](https://disable-0001.github.io/barcode-validator/nl/), [Polski](https://disable-0001.github.io/barcode-validator/pl/), [Português](https://disable-0001.github.io/barcode-validator/pt/). The codes stay on your computer.

## Command line

Node.js 18 or later. Put one barcode on each line:

```bash
git clone https://github.com/disable-0001/barcode-validator
cd barcode-validator
node cli.js < barcodes.txt > result.csv
```

## In an AI assistant

The skill [`check-barcodes`](skills/check-barcodes/SKILL.md) lets a coding assistant repair the barcode column of a CSV or Excel file with this script.

Claude Code (also adds the free Barcodes.gg server that finds a sneaker by its barcode):

```bash
/plugin install check-barcodes --marketplace disable-0001/barcode-validator
```

Other agents that read `SKILL.md` files:

```bash
npx skills add disable-0001/barcode-validator
```

## In your code

Copy [`check.js`](check.js) and [`gs1.js`](gs1.js). They need no package.

```js
import { check, checkAll, checkDigit, expandUpcE } from './check.js';

check('36000291452');
// { input: '36000291452', status: 'fixed', valid: true, type: 'UPC-A', barcode: '036000291452',
//   gtin14: '00036000291452', gs1Prefix: '003', issuedBy: 'GS1 US', use: 'product',
//   note: 'One zero was missing at the front.', suggestion: null }

checkDigit('400638133393'); // 1
expandUpcE('04252614');     // '042100005264'
```

`status` is `valid`, `fixed` (the zeros are back) or `invalid`. `note` says why.

## How the check digit works

1. Take all digits without the last one.
2. Start at the right. Multiply the digits by 3, 1, 3, 1 and so on, and add the results.
3. The check digit is the number that brings the sum to the next multiple of 10.

Example for `400638133393`: the sum is 89, so the check digit is 1 and the EAN is `4006381333931`.

## Test codes: why does 1234567890123 fail?

The last digit of a GTIN is calculated, not counted. After `123456789012` comes 8, so the valid code is `1234567890128`.
Many documentation pages and import templates show such a counted code, and a scanner or a product feed refuses it.
Use the right column in your own examples and tests:

| Common example that fails | Valid code | Documentation sites that show the wrong code |
|---|---|---:|
| `1234567890123` | `1234567890128` | 39 |
| `012345678901` (UPC-A) | `012345678905` | 24 |
| `7891234567890` | `7891234567895` | 21 |
| `5901234567890` | `5901234567893` | 19 |
| `5012345678901` | `5012345678900` | 9 |
| `8412345678901` | `8412345678905` | 9 |
| `5701234567890` | `5701234567899` | 8 |
| `7501234567890` | `7501234567893` | 7 |
| `8001234567890` | `8001234567897` | 7 |
| `8712345678901` | `8712345678906` | 7 |

A valid check digit does not make a code free to use: do not print one of these codes on a product.
The counts come from the study [Invalid example barcodes in public documentation](https://barcodes.gg/research/invalid-barcode-examples-2026) (October 2026, 361 sites).

## Store codes as GTIN-14

A UPC with 12 digits and the same code as an EAN with 13 digits (one zero in front) are one product.
Put zeros in front until the code has 14 digits, and use that value as the key. `check()` returns it as `gtin14`.

## What it does not do

- A valid check digit does not prove that a product exists. It only shows that the digits agree.
- The prefix shows the GS1 office that gave out the number, not the country where the product was made.
- It does not read the other fields of a label. For the style code, size and country of a sneaker box, use the [label reader](https://github.com/disable-0001/sneaker-box-label-reader).
- It does not look up products. To look up a list in a spreadsheet, use the [Google Sheets template](https://github.com/disable-0001/barcode-lookup-google-sheets). For sneakers and streetwear, use the free [barcode lookup](https://barcodes.gg/sneaker-barcode-lookup) or the [API](https://barcodes.gg/sneaker-price-api).

The prefix list comes from [GS1](https://www.gs1.org/standards/id-keys/company-prefix) (read on 26 December 2026).

## Tests

```bash
node --test
```

MIT license.
