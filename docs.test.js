import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkDigit } from './check.js';
import { form, list, reason } from './docs/list.js';

const why = (s) => reason(list(s)[0]);
test('reasons', () => {
    assert.deepEqual(why('36000291452'), { key: 'zeros', n: 1 });
    assert.deepEqual(why('36000291452.0'), { key: 'zeros', n: 1 });
    assert.equal(why('1.94503E+11').key, 'lost');
    assert.equal(why('1,94503E+11').key, 'lost');
    assert.equal(why('2E+11').key, 'lost');
    assert.equal(why('4,006381333931E+12').key, 'ok');
    assert.deepEqual(why('036000291453'), { key: 'digit', digit: 2 });
    assert.equal(why('DD1391-100').key, 'letters');
    assert.equal(why('123456').key, 'length');
    assert.equal(why('123456789012345').key, 'length');
    assert.equal(why('9780306406157').key, 'book');
    assert.equal(why('04252614').key, 'upce');
    assert.equal(why(`141234567890${checkDigit('141234567890')}`).key, 'reserved');
});
test('forms', () => {
    const f = (s, n) => form(list(s)[0], n);
    assert.deepEqual(['', '12', '13', '14'].map((n) => f('36000291452', n)), ['036000291452', '036000291452', '0036000291452', '00036000291452']);
    assert.deepEqual(['12', '13', '14'].map((n) => f('4006381333931', n)), ['4006381333931', '4006381333931', '04006381333931']);
    assert.equal(f('0036000291452', '12'), '036000291452');
    assert.equal(f('73513537', '13'), '73513537');
    assert.equal(f('036000291453', '13'), '');
});
test('empty lines keep their place', () => assert.deepEqual(list('36000291452\n\n4006381333931\n\n').map((r) => r?.barcode ?? ''), ['036000291452', '', '4006381333931']));
test('the page uses the scripts of this repository', () => { for (const f of ['check.js', 'gs1.js']) assert.equal(readFileSync(`docs/${f}`, 'utf8'), readFileSync(f, 'utf8')); });
