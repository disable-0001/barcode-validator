---
name: check-barcodes
description: Check and repair a list of UPC, EAN, GTIN or ISBN barcodes. Use when a CSV, Excel or Google Sheets column of barcodes lost its zeros at the front, shows scientific notation such as 1.93655E+11, has duplicates, or needs a check digit test before an import to Shopify, eBay, Amazon or a database. Also finds the sneaker behind a barcode.
---

# Check barcodes

`scripts/cli.js` checks each code without a web request and without packages (Node.js 18 or later). Do not calculate check digits by hand.

## Steps

1. Read the file and find the barcode column. Read the column as text, never as a number: a number loses the zeros at the front.
2. Write the codes to a text file, one on each line, in the order of the rows. Drop empty cells and keep the row number of each code.
3. Run the script from the folder of this skill:

   ```sh
   node scripts/cli.js < barcodes.txt > result.csv
   ```

4. Read `result.csv`. One line per code:

   | Column | Meaning |
   |---|---|
   | `status` | `valid`, `fixed` (the zeros are back) or `invalid` |
   | `barcode` | The repaired code |
   | `gtin14` | The same code with 14 digits. Use it as the key |
   | `type`, `use` | UPC-A, UPC-E, EAN-8, EAN-13, GTIN-14; product, book, in-store and so on |
   | `note`, `suggestion` | Why a code is wrong or what changed, and what to do |
   | `duplicateOf` | The number of the first line that holds the same product |

5. Join the result to the rows of the file. Write a new file. Do not overwrite the file of the user.
6. Tell the user how many codes are valid, fixed, invalid and duplicate. List the invalid ones with the note.

## Rules

- `1.93655E+11` lost its last digits. Nobody can repair it from this file. Ask for a new export with the column formatted as text.
- Never change a digit to make the check digit agree. A wrong check digit means that one digit is wrong, and the script cannot know which one.
- A UPC with 12 digits and its EAN form with a zero in front are one product. Compare `gtin14` to find them.
- A valid check digit does not prove that a product exists, and the prefix does not show the country of manufacture.
- For a CSV that Excel opens later, keep the barcode column as text, or the zeros disappear again.

## Which product is it?

The script does not look up products. For sneakers and streetwear, the free MCP server `https://barcodes.gg/mcp` has the tool `lookup_barcode` (20 lookups a day without a token). It returns the name, brand, style code and size. For other products, tell the user that this skill has no product data.
