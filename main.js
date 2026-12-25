import { Actor } from 'apify';
import { checkAll } from './check.js';

await Actor.init();
const { barcodes = [], text = '', onlyProblems = false } = (await Actor.getInput()) ?? {};
const values = [...barcodes, ...text.split(/[\r\n\t;]+/)].map((v) => String(v).trim()).filter(Boolean);
if (!values.length) await Actor.exit('The input has no barcodes. Fill "barcodes" or paste a column into "text".');

const rows = checkAll(values);
await Actor.pushData(onlyProblems ? rows.filter((r) => r.status !== 'valid' || r.duplicateOf) : rows);
const count = (f) => rows.filter(f).length;
const summary = { total: rows.length, valid: count((r) => r.status === 'valid'), fixed: count((r) => r.status === 'fixed'), invalid: count((r) => r.status === 'invalid'), duplicates: count((r) => r.duplicateOf) };
await Actor.setValue('SUMMARY', summary);
await Actor.exit(`${summary.total} codes: ${summary.valid} valid, ${summary.fixed} fixed, ${summary.invalid} invalid, ${summary.duplicates} duplicates.`);
