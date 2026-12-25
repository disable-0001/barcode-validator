#!/usr/bin/env node
// Reads one barcode per line and writes CSV:  node cli.js < barcodes.txt > result.csv
import { readFileSync } from 'node:fs';
import { checkAll } from './check.js';

const rows = checkAll(readFileSync(0, 'utf8').split(/\r?\n/).filter((l) => l.trim()));
const cell = (v) => (v === null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v));
if (rows.length) console.log([Object.keys(rows[0]), ...rows.map(Object.values)].map((r) => r.map(cell).join(',')).join('\n'));
