import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transform, parseEnglish } from '../transform.js';
const run = JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8'));

test('44 rows and stage totals', () => {
  const out = transform(run);
  assert.equal(out.students.length, 44);
  const t = out.students.reduce((m, s) => ((m[s.stage] = (m[s.stage] || 0) + 1), m), {});
  assert.deepEqual(t, { lead: 1, documents: 10, file_ready: 3, applied: 10, offer_tuition: 20 });
});
test("ASTRON's stage comes from the proof; Hangeul ahead of the proof is flagged, never followed", () => {
  const out = transform(run);
  const byId = Object.fromEntries(out.students.map((x) => [x.hangeul_student_id, x]));
  assert.equal(byId['INV-2026-003'].stage, 'lead'); // no passport copy: real life stops at Lead
  assert.equal(byId['INV-2026-041'].stage, 'applied'); // Hangeul says Admission & Tuition, but no accepted application
  const skipped = out.flags.filter((f) => f.kind === 'stage_skipped').map((f) => f.hangeulId).sort();
  assert.deepEqual(skipped, ['INV-2026-003', 'INV-2026-015', 'INV-2026-041', 'INV-2026-042', 'INV-2026-043', 'INV-2026-044']);
  assert.match(out.flags.find((f) => f.hangeulId === 'INV-2026-041').note, /Hangeul has "Admission & Tuition"; ASTRON stops at applied: no accepted application/);
});
test('english test parsing', () => {
  assert.deepEqual(parseEnglish('IELTS 6.5'), { type: 'IELTS', score: '6.5' });
  assert.deepEqual(parseEnglish('NOT YET'), { type: 'NONE', score: null });
  assert.deepEqual(parseEnglish('MOI'), { type: 'MOI', score: null });
  assert.deepEqual(parseEnglish('IELTS-6.5'), { type: 'IELTS', score: '6.5' });
  assert.equal(parseEnglish('7'), null); // a bare number is never guessed
  assert.equal(parseEnglish('maybe later'), null);
});

test("payments are numbered in ASTRON's order: earliest stage first", () => {
  const out = transform(run);
  const order = { lead: 1, enrolled: 2, documents: 3, file_ready: 4, applied: 5, offer_tuition: 6 };
  const stage = Object.fromEntries(out.students.map((s) => [s.hangeul_student_id, order[s.stage]]));
  const seq = [...out.payments].sort((a, b) => a.listOrder - b.listOrder).map((p) => stage[p.hangeulId]);
  assert.deepEqual(seq, [...seq].sort((a, b) => a - b));
});
test("Hangeul's full record is kept as it is", () => {
  const out = transform(run);
  const s = out.students[0];
  assert.deepEqual(s.hangeul_record.detail, run.students[0].detail);
  assert.deepEqual(s.hangeul_record.export, run.students[0].export);
  assert.equal(s.father_occupation, null); // "—" means empty
});
test('passport and payment receipt are the first documents', () => {
  const out = transform(run);
  assert.equal(out.documents.filter((d) => d.doc_type === 'payment_receipt').length, 44);
  assert.equal(out.documents.filter((d) => d.doc_type === 'passport').length, 43);
  assert.match(out.review.join(' | '), /INV-2026-003: no passport copy/);
});
