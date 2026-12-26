// The codes come from outside this repository: GS1, Wikipedia (UPC, EAN, ISBN) and printed products.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { check, checkAll, checkDigit, expandUpcE } from './check.js';

const has = (input, want) => { const r = check(input); for (const [k, v] of Object.entries(want)) assert.equal(r[k], v, `${input} ${k}: ${JSON.stringify(r)}`); };

test('valid codes of each type', () => {
    has('036000291452', { status: 'valid', type: 'UPC-A', issuedBy: 'GS1 US', gtin14: '00036000291452' });
    has('4006381333931', { status: 'valid', type: 'EAN-13', issuedBy: 'GS1 Germany' });
    has('73513537', { status: 'valid', type: 'EAN-8', issuedBy: null });
    has('04252614', { status: 'valid', type: 'UPC-E', gtin14: '00042100005264' });
    has('10614141000415', { status: 'valid', type: 'GTIN-14', gs1Prefix: '061' });
    has('9780306406157', { status: 'valid', use: 'book' });
    has('0036000291452', { status: 'valid', type: 'EAN-13', gtin14: '00036000291452' });
});
test('text that people paste', () => {
    has(' 0 36000 29145 2 ', { status: 'valid', barcode: '036000291452' });
    has('978-0-306-40615-7', { status: 'valid' });
    has("'036000291452", { status: 'valid' });
    has('4006381333931.0', { status: 'valid', barcode: '4006381333931' });
});
test('zeros that a spreadsheet removed', () => {
    has('36000291452', { status: 'fixed', barcode: '036000291452' });
    has('4252614', { status: 'fixed', type: 'UPC-E', barcode: '04252614' });
});
test('scientific notation', () => {
    has('4.00638E+12', { status: 'invalid' });
    has('4,006381333931E+12', { status: 'valid', barcode: '4006381333931' });
});
test('wrong codes say what is wrong', () => {
    assert.match(check('036000291453').note, /check digit is 3\. For this UPC-A it must be 2/);
    has('DD1391-100', { status: 'invalid' });
    has('', { status: 'invalid' });
    has('000000000000', { status: 'invalid' });
    has('123456', { status: 'invalid' });
    has('123456789012345', { status: 'invalid' });
});
test('codes that are not for retail products', () => {
    has(`2012345${'12345'}${checkDigit('201234512345')}`, { use: 'in-store' });
    has(`981234567890${checkDigit('981234567890')}`, { use: 'coupon' });
    has(`141234567890${checkDigit('141234567890')}`, { use: 'reserved', issuedBy: null });
});
test('UPC-E expansion, all five patterns', () => {
    for (const [e, a] of [['01234505', '012000003455'], ['01234531', '012300000451'], ['01234543', '012340000053'], ['01234558', '012345000058']]) assert.equal(expandUpcE(e), a.slice(0, 11) + e[7]);
});
test('duplicates match across UPC and EAN form', () => {
    assert.deepEqual(checkAll(['036000291452', '4006381333931', '0036000291452', '36000291452']).map((r) => r.duplicateOf), [null, null, 1, 1]);
});
test('the skill holds the same scripts as this repository', () => {
    for (const f of ['check.js', 'gs1.js', 'cli.js']) assert.equal(readFileSync(new URL(`./skills/check-barcodes/scripts/${f}`, import.meta.url), 'utf8'), readFileSync(new URL(`./${f}`, import.meta.url), 'utf8'), f);
});
