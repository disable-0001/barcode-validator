// The repair page: one result per pasted line, in the language of the reader.
import { check, checkDigit } from './check.js';

const EXCEL = /^'?\d+([.,]\d+)?E\+?\d+$/i;
/** Reason key of a result, for the translated text. `n` = digits that are missing or present, `digit` = the correct check digit. */
export function reason(r) {
    const s = r.input.replace(/^'/, '').replace(/[.,]0+$/, '').replace(/[\s\-\u2010-\u2015]/g, '');
    if (r.status === 'fixed') return { key: 'zeros', n: r.barcode.length - s.length };
    if (r.valid) return { key: r.type === 'UPC-E' ? 'upce' : { book: 'book', magazine: 'magazine', 'in-store': 'store', coupon: 'coupon', reserved: 'reserved', example: 'reserved' }[r.use] ?? 'ok' };
    if (EXCEL.test(r.input)) return { key: 'lost' };
    if (!/^\d+$/.test(s)) return { key: 'letters' };
    if (r.type) return { key: 'digit', digit: checkDigit(s.slice(0, -1)) };
    return { key: 'length', n: s.length };
}

/** The same product number with 12, 13 or 14 digits. A code that has no such form stays as it is. */
export function form(r, size) {
    if (!r.valid) return '';
    if (size === '14') return r.gtin14;
    const zeros = { 12: '00', 13: '0' }[size];
    return zeros && r.type !== 'EAN-8' && r.gtin14.startsWith(zeros) ? r.gtin14.slice(zeros.length) : r.barcode;
}

/** Empty lines stay, so that the repaired column fits beside the old one. */
export const list = (text) => text.replace(/\s+$/, '').split(/\r?\n/).map((l) => (l.trim() ? check(l) : null));
