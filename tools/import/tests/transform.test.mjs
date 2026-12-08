import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transform, parseEnglish } from '../transform.js';
const run = JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8'));

test('44 rows and stage totals', () => {
  const out = transform(run);
  assert.equal(out.students.length, 44);
  const t = out.students.reduce((m, s) => ((m[s.stage] = (m[s.stage] || 0) + 1), m), {});
  assert.deepEqual(t, { documents: 10, file_ready: 3, applied: 7, offer_tuition: 24 });
});
test("each student starts at Hangeul's latest stage, with history from Lead", () => {
  const out = transform(run);
  const byId = Object.fromEntries(out.students.map((x) => [x.hangeul_student_id, x]));
  assert.equal(byId['INV-2026-041'].stage, 'offer_tuition');
  const h = out.history.find((x) => x.hangeulId === 'INV-2026-041').path;
  assert.deepEqual(h, ['lead', 'enrolled', 'documents', 'file_ready', 'applied', 'offer_tuition']);
  assert.equal(out.flags.filter((f) => f.kind === 'stage_skipped').length, 0);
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
