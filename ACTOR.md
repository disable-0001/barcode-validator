# Barcode Validator: check UPC, EAN and GTIN codes in bulk

Paste a list of barcodes. The Actor tells you which codes are valid, repairs the codes that Excel broke, and says what is wrong with the others.

- **Check digit:** UPC-A, UPC-E, EAN-8, EAN-13, GTIN-14 and ISBN-13.
- **Lost zeros:** Excel removes the zeros at the front of a UPC. The Actor puts them back and tests the result.
- **Scientific notation:** it finds `1.93655E+11` and says if the digits can come back.
- **UPC-E:** it writes the full UPC-A.
- **Duplicates:** a UPC and its EAN form (with one zero in front) count as the same product.
- **GS1 office:** the office that gave out the prefix, from the official GS1 list, and codes for in-store use, coupons, books and magazines.

The Actor makes no request to another website, so a list of thousands of codes takes seconds.

[Barcodes.gg](https://barcodes.gg) made this Actor and maintains it. It is free: you pay only the Apify platform usage of a very small run.

## Input

| Field | Meaning |
|---|---|
| `barcodes` | A list of codes. Spaces and hyphens are no problem. |
| `text` | A pasted column from Excel or Google Sheets, one code on each line. |
| `onlyProblems` | Return only the rows that are invalid, fixed or duplicate. |

```json
{ "barcodes": ["036000291452", "36000291452", "4006381333931", "4006381333932", "04252614"] }
```

## Output

One row for each code, as JSON, CSV or Excel. A record `SUMMARY` holds the totals.

| input | status | type | barcode | note | duplicateOf |
|---|---|---|---|---|---|
| 036000291452 | valid | UPC-A | 036000291452 | | |
| 36000291452 | fixed | UPC-A | 036000291452 | One zero was missing at the front. | 1 |
| 4006381333931 | valid | EAN-13 | 4006381333931 | | |
| 4006381333932 | invalid | EAN-13 | | The check digit is 2. For this EAN-13 it must be 1. | |
| 04252614 | valid | UPC-E | 04252614 | The UPC-A of this code is 042100005264. | |

Each row also has `gtin14` (the code with 14 digits, good as a key in a database), `gs1Prefix`, `issuedBy`, `use` and `suggestion`.

## Questions

**Why does Excel remove the first zero of a UPC?**
Excel reads the code as a number, and a number has no zero at the front. Format the column as text before you paste, or use this Actor to put the zeros back.

**Does a valid check digit mean that the product exists?**
No. The check digit only shows that the digits agree with each other. To see the product, use a barcode database.

**Does the prefix show the country where the product was made?**
No. The prefix shows the GS1 office that gave the number to the company. GS1 says that it does not identify the country of origin.

**What is the difference between a UPC and an EAN?**
A UPC has 12 digits and an EAN has 13. A UPC with one zero in front is the same code as an EAN. That is why `gtin14` is equal for both.

**How do I find the product behind a barcode?**
For sneakers and streetwear, use the free [barcode lookup](https://barcodes.gg/sneaker-barcode-lookup), or the [Barcodes.gg API](https://barcodes.gg/sneaker-price-api) for many codes. It returns the product, the style code and the size of the code.

**Can I calculate one check digit without an Actor?**
Yes, with the free [check digit calculator](https://barcodes.gg/tools/check-digit-calculator).

The source code is on [GitHub](https://github.com/disable-0001/barcode-validator) under the MIT license.
