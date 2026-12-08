import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transform, parseEnglish } from '../transform.js';
const run = JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8'));

test('44 rows and stage totals', () => {
  const out = transform(run);
  assert.equal(out.students.length, 44);
  const t = out.students.reduce((m, s) => ((m[s.stage] = (m[s.stage] || 0) + 1), m), {});
  assert.deepEqual(t, { documents: 11, file_ready: 2, applied: 7, offer_tuition: 24 });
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
