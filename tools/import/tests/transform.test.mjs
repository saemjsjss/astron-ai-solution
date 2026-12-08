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
test('offer & tuition without acceptance is flagged', () => {
  const out = transform(run);
  for (const s of out.students.filter((x) => x.stage === 'offer_tuition')) {
    const accepted = out.applications.some((a) => a.hangeulId === s.hangeul_student_id && a.status === 'accepted');
    const flagged = out.flags.some((f) => f.hangeulId === s.hangeul_student_id && f.kind === 'stage_skipped');
    assert.equal(flagged, !accepted);
  }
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
  const stage = Object.fromEntries(out.students.map((s) => [s.hangeul_student_id, s.stage]));
  const firstTen = out.payments.filter((p) => p.listOrder <= 10).map((p) => stage[p.hangeulId]);
  assert.deepEqual(firstTen, Array(10).fill('documents'));
  const last = out.payments.find((p) => p.listOrder === 44);
  assert.equal(stage[last.hangeulId], 'offer_tuition');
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
