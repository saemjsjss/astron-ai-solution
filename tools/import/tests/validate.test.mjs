import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validate, MASTERS_EXPECTED } from '../validate.js';
const fixture = () => JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8'));

test('invented fixture passes', () => { assert.deepEqual(validate(fixture(), MASTERS_EXPECTED), { ok: true, problems: [] }); });
test('a missing student fails', () => { const f = fixture(); f.students.pop(); assert.match(validate(f, MASTERS_EXPECTED).problems.join('\n'), /44 students expected, found 43/); });
test('a changed stage fails', () => { const f = fixture(); f.students[0].list.stage = 'Visa Result Verified 1 Dec 2026'; assert.ok(!validate(f, MASTERS_EXPECTED).ok); });
test('a blank field fails unless marked empty', () => {
  const f = fixture(); const k = Object.keys(f.students[0].detail)[0];
  f.students[0].detail[k] = ''; assert.match(validate(f, MASTERS_EXPECTED).problems.join('\n'), /blank/);
  f.students[0].detail[k] = '(empty)'; assert.ok(validate(f, MASTERS_EXPECTED).ok);
});
test('an unknown label fails', () => { const f = fixture(); f.students[0].detail['New Field'] = 'x'; assert.match(validate(f, MASTERS_EXPECTED).problems.join('\n'), /unexpected label: New Field/); });
