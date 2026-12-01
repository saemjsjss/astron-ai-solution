import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/docRules.js';

const today = new Date(2026, 11, 1);
const enc = (s) => new TextEncoder().encode(s);
const lv = (a) => a.map((x) => x.level).join();

test('file type comes from bytes, not the name', () => {
  assert.equal(R.sniffType(enc('%PDF-1.7')), 'pdf');
  assert.equal(R.sniffType([0xff, 0xd8, 0xff, 0xe0]), 'jpg');
  assert.equal(R.sniffType([0x89, 0x50, 0x4e, 0x47]), 'png');
  assert.equal(R.sniffType([0, 0, 0, 24, ...enc('ftypheic')]), 'heic');
  assert.equal(R.sniffType(enc('MZ fake pdf')), 'unknown');
});

test('file checks', () => {
  const f = { name: 'a.pdf', size: 10, type: 'pdf', allow: ['pdf', 'jpg'] };
  assert.deepEqual(R.checkFile(f), []);
  assert.equal(lv(R.checkFile({ ...f, size: 0 })), 'fix');
  assert.equal(lv(R.checkFile({ ...f, type: 'unknown' })), 'fix');
  assert.equal(lv(R.checkFile({ ...f, type: 'png', name: 'a.png' })), 'fix');
  assert.equal(lv(R.checkFile({ ...f, type: 'jpg' })), 'look');
  assert.deepEqual(R.checkFile({ ...f, type: 'jpg', name: 'A.JPEG' }), []);
  assert.equal(lv(R.checkFile({ ...f, size: 11 * 1024 * 1024 })), 'fix');
});

test('pdf checks', () => {
  assert.deepEqual(R.checkPdf(enc('%PDF-1.7 ... %%EOF')), []);
  assert.equal(lv(R.checkPdf(enc('%PDF-1.7 cut'))), 'fix');
  assert.equal(lv(R.checkPdf(enc('%PDF /Encrypt 5 0 R %%EOF'))), 'fix');
});

test('image checks', () => {
  const ok = { width: 1200, height: 1600, mean: 200, spread: 40, sharp: 500 };
  assert.deepEqual(R.checkImage(ok), []);
  assert.equal(lv(R.checkImage({ ...ok, sharp: 5 })), 'look');
  assert.equal(lv(R.checkImage({ ...ok, mean: 30 })), 'fix');
  assert.equal(lv(R.checkImage({ ...ok, spread: 1 })), 'fix');
  assert.equal(lv(R.checkImage({ ...ok, width: 300 })), 'fix');
  assert.deepEqual(R.checkImage({ ...ok, width: 700, height: 900, isPhoto: true, sharp: 1 }), []);
  assert.equal(lv(R.checkImage({ ...ok, width: 900, height: 900, isPhoto: true })), 'look');
  const flat = new Array(100).fill(128);
  assert.equal(R.imageStats(flat, 10, 10).sharp, 0);
  const board = flat.map((_, i) => ((i + Math.floor(i / 10)) % 2 ? 255 : 0));
  assert.ok(R.imageStats(board, 10, 10).sharp > 1000);
});

test('date edges', () => {
  const exp = (value, travel) => lv(R.checkDate({ kind: 'expiry', value, travel, limit: 6, today }));
  assert.equal(exp('2026-11-30'), 'fix');
  assert.equal(exp('2027-05-31'), 'fix');
  assert.equal(exp('2027-06-01'), '');
  assert.equal(exp('2027-06-01', '2027-02-25'), 'fix');
  assert.equal(exp('2027-08-25', '2027-02-25'), '');
  assert.equal(exp(''), 'look');
  assert.equal(exp('2027-02-31'), 'look');
  // month end is clamped: 31 Aug + 6 months = 28 Feb
  assert.equal(exp('2028-02-28', '2027-08-31'), 'fix'); // 2028 is a leap year: 29 Feb
  assert.equal(exp('2028-02-29', '2027-08-31'), '');
  const bank = (value) => lv(R.checkDate({ kind: 'issuedDays', value, limit: 30, today }));
  assert.equal(bank('2026-11-01'), '');
  assert.equal(bank('2026-10-31'), 'fix');
  assert.equal(bank('2026-12-02'), 'fix');
  const ielts = (value) => lv(R.checkDate({ kind: 'issuedYears', value, limit: 2, today }));
  assert.equal(ielts('2024-12-01'), '');
  assert.equal(ielts('2024-11-30'), 'fix');
});

test('names', () => {
  assert.deepEqual(R.checkName('Farhan Sadik', 'SADIK, FARHAN'), []);
  assert.equal(lv(R.checkName('Md. Farhan Sadik', 'Mohammad Farhan Sadik')), 'fix');
  assert.equal(lv(R.checkName('', 'X')), 'look');
  assert.equal(lv(R.checkName('X', '')), 'look');
});

test('status and fix message', () => {
  assert.equal(R.statusOf({ hasFile: false, issues: [] }), 'missing');
  assert.equal(R.statusOf({ hasFile: true, issues: [{ level: 'fix' }], accepted: true }), 'fix');
  assert.equal(R.statusOf({ hasFile: true, issues: [{ level: 'look' }] }), 'look');
  assert.equal(R.statusOf({ hasFile: true, issues: [{ level: 'look' }], accepted: true }), 'ready');
  const msg = R.buildFixMessage('Farhan', [
    { label: 'Passport', status: 'ready', required: true, issues: [] },
    { label: 'Bank', status: 'fix', required: true, issues: [{ level: 'fix', text: 'Too old.' }, { level: 'look', text: 'x' }] },
    { label: 'TOPIK', status: 'missing', required: false, issues: [] },
    { label: 'Photo', status: 'missing', required: true, issues: [] }
  ]);
  assert.match(msg, /1\. Bank: Too old\.\n2\. Photo: please send it/);
  assert.doesNotMatch(msg, /TOPIK|Passport/);
  assert.equal(R.buildFixMessage('', []), '');
});
