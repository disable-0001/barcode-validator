// Barcode checks without a network call. One function: check(input) -> one result row.
import { GS1 } from './gs1.js';

export const checkDigit = (body) => (10 - ([...body].reverse().reduce((s, d, i) => s + d * (i % 2 ? 1 : 3), 0) % 10)) % 10;
const good = (code) => checkDigit(code.slice(0, -1)) === Number(code.at(-1));

// UPC-E is a UPC-A with its zeros removed. The last digit of the six says where the zeros go.
export function expandUpcE(code) {
    const [n, a, b, c, d, e, f, k] = code;
    const body = f <= '2' ? `${a}${b}${f}0000${c}${d}${e}` : f === '3' ? `${a}${b}${c}00000${d}${e}` : f === '4' ? `${a}${b}${c}${d}00000${e}` : `${a}${b}${c}${d}${e}0000${f}`;
    return n + body + k;
}

function office(gtin14) {
    const p = Number(gtin14.slice(1, 4));
    const row = GS1.find(([from, to]) => p >= from && p <= to);
    const issuedBy = row?.[2] ?? null;
    return { gs1Prefix: gtin14.slice(1, 4), issuedBy, use: !row || (!issuedBy && row[3] === 'product') ? 'reserved' : row[3] };
}

const ok = (input, status, type, barcode, note = null) => {
    const gtin14 = (type === 'UPC-E' ? expandUpcE(barcode) : barcode).padStart(14, '0');
    // An EAN-8 has its own short prefix table, so it gets no GS1 office here.
    return { input, status, valid: true, type, barcode, gtin14, ...(type === 'EAN-8' ? { gs1Prefix: null, issuedBy: null, use: 'product' } : office(gtin14)), note, suggestion: null };
};
const bad = (input, note, suggestion = null, type = null) => ({ input, status: 'invalid', valid: false, type, barcode: null, gtin14: null, gs1Prefix: null, issuedBy: null, use: null, note, suggestion });

export function check(raw) {
    const input = String(raw).trim();
    let s = input.replace(/^'/, '');
    // Excel shows long numbers as 1.93654E+11. When all digits are still there, put the number back.
    const sci = /^(\d)[.,](\d+)E\+?(\d+)$/i.exec(s);
    if (sci) {
        if (sci[2].length !== Number(sci[3])) return bad(input, 'Excel changed the code to scientific notation and digits are lost.', 'Format the column as text and export the list again.');
        s = sci[1] + sci[2];
    }
    s = s.replace(/[.,]0+$/, '').replace(/[\s\-\u2010-\u2015]/g, '');
    if (!s) return bad(input, 'The value is empty.');
    if (!/^\d+$/.test(s)) return bad(input, 'The value holds characters that are not digits.', 'A style code or a serial number is not a barcode.');
    if (/^0+$/.test(s)) return bad(input, 'The value holds only zeros.');
    const n = s.length;
    if (n > 14) return bad(input, `${n} digits are too many. A UPC has 12, an EAN 13 and a GTIN-14 has 14.`);

    if (n === 8) {
        // 0 and 1 are the number systems of UPC-E. An EAN-8 that starts with 0 is for use inside one shop only.
        if (s[0] <= '1' && good(expandUpcE(s))) return ok(input, 'valid', 'UPC-E', s, `The UPC-A of this code is ${expandUpcE(s)}.`);
        if (good(s)) return ok(input, 'valid', 'EAN-8', s);
        return bad(input, `The check digit is ${s.at(-1)}. For an EAN-8 it must be ${checkDigit(s.slice(0, -1))}.`, 'Scan the code again. One digit is wrong.', 'EAN-8');
    }
    const type = { 12: 'UPC-A', 13: 'EAN-13', 14: 'GTIN-14' }[n];
    if (type) {
        if (good(s)) return ok(input, 'valid', type, s, n === 13 && s[0] === '0' ? `This is the UPC-A ${s.slice(1)} with one zero in front.` : null);
        const digit = checkDigit(s.slice(0, -1));
        return bad(input, `The check digit is ${s.at(-1)}. For this ${type} it must be ${digit}.`,
            `Scan the code again: one digit is wrong, or two digits changed places.${n === 12 ? ` If the last digit is missing, the full code is ${s}${checkDigit(s)}.` : ''}`, type);
    }
    // 9 to 11 digits: a spreadsheet removed the zeros at the front.
    if (n >= 9) {
        const padded = s.padStart(12, '0');
        if (good(padded)) return ok(input, 'fixed', 'UPC-A', padded, `${12 - n === 1 ? 'One zero was' : `${12 - n} zeros were`} missing at the front.`);
        return bad(input, `${n} digits are too few, and zeros at the front do not make a valid UPC.`, n === 11 ? `If the last digit is missing, the full code is ${s}${checkDigit(s)}.` : 'Scan the code again.');
    }
    if (n === 7) {
        const padded = `0${s}`;
        if (good(expandUpcE(padded))) return ok(input, 'fixed', 'UPC-E', padded, 'One zero was missing at the front.');
        return bad(input, '7 digits are too few.', `If the last digit of an EAN-8 is missing, the full code is ${s}${checkDigit(s)}.`);
    }
    return bad(input, `${n} digits are too few for a barcode.`);
}

/** All rows, with the first row of the same product code in `duplicateOf` (UPC and EAN forms count as the same). */
export function checkAll(values) {
    const seen = new Map();
    return values.map((v, i) => {
        const r = check(v);
        const first = r.gtin14 ? seen.get(r.gtin14) : undefined;
        if (r.gtin14 && first === undefined) seen.set(r.gtin14, i + 1);
        return { row: i + 1, ...r, duplicateOf: first ?? null };
    });
}
