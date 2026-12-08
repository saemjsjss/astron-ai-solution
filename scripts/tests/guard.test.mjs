import test from 'node:test';
import assert from 'node:assert/strict';
import { findRealData } from '../guard-real-data.mjs';

test('flags a Bangladeshi mobile number', () => {
  const hits = findRealData('phone: 01712345678', 'a.js');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].kind, 'bd-mobile');
});
test('flags a passport-like number and an email', () => {
  const kinds = findRealData('A1234567 x@y.com', 'a.js').map((h) => h.kind).sort();
  assert.deepEqual(kinds, ['email', 'passport']);
});
test('flags files from the import folders by path', () => {
  assert.equal(findRealData('{}', 'import-output/run.json')[0].kind, 'import-path');
  assert.equal(findRealData('{}', 'private/x.json')[0].kind, 'import-path');
});
test('skips lock files and built output', () => {
  assert.deepEqual(findRealData('"integrity": "sha512-AB1234567xyz"', 'tools/package-lock.json'), []);
  assert.deepEqual(findRealData('x@y.com A1234567', 'dist/assets/index.js'), []);
});
test('allows the two known safe emails', () => {
  assert.deepEqual(findRealData('Co-Authored-By: Claude <noreply@anthropic.com> 131253259+saemjsjss@users.noreply.github.com', 'NOTES.md'), []);
});
test('passes invented, clearly fake values', () => {
  assert.deepEqual(findRealData('phone: 01X-XXXX-XX45 passport: INV-0001', 'seed.sql'), []);
});
