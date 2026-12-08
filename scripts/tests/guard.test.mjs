import test from 'node:test';
import assert from 'node:assert/strict';
import { findRealData } from '../guard-real-data.mjs';

// Every value below is built from parts at run time, so no line of this file looks like real data
// and the guard never needs to exempt this file (not by name, not by line).
const AT = '\x40';
const PHONE = ['0170', '000', '0001'].join('');
const PASSPORT = ['A', '123', '4567'].join('');
const email = (local, domain) => `${local}${AT}${domain}`;
const kinds = (text, path = 'a.js') => findRealData(text, path).map((h) => h.kind);

test('flags a Bangladeshi mobile number', () => {
  const hits = findRealData(`phone: ${PHONE}`, 'a.js');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].kind, 'bd-mobile');
});
test('flags a passport-like number and an email', () => {
  const k = kinds(`${PASSPORT} ${email('x', 'y.com')}`).sort();
  assert.deepEqual(k, ['email', 'passport']);
});
test('flags files from the import folders by path', () => {
  assert.equal(findRealData('{}', 'import-output/run.json')[0].kind, 'import-path');
  assert.equal(findRealData('{}', 'private/x.json')[0].kind, 'import-path');
});
test('import-folder path check is case-insensitive', () => {
  assert.equal(findRealData('{}', 'Private/x.txt')[0].kind, 'import-path');
  assert.equal(findRealData('{}', 'a/IMPORT-OUTPUT/x.txt')[0].kind, 'import-path');
});
test('skips lock files and built output', () => {
  assert.deepEqual(findRealData(`"integrity": "sha512-${['AB', '1234567'].join('')}xyz"`, 'tools/package-lock.json'), []);
  assert.deepEqual(findRealData(`${email('x', 'y.com')} ${PASSPORT}`, 'dist/assets/index.js'), []);
  assert.deepEqual(findRealData(`${email('x', 'y.com')}`, 'a/node_modules/p/i.js'), []);
});
test('skip list is anchored: lookalike paths are still checked', () => {
  assert.equal(kinds(`p ${PHONE}`, 'tools/import/fixtures/dist/s.json').length, 1);
  assert.equal(kinds(`p ${PHONE}`, 'package-lock.json.bak').length, 1);
  assert.equal(kinds(`p ${PHONE}`, 'src/mydist/x.js').length, 1);
});
test('allows the two known safe emails', () => {
  const t = `Co-Authored-By: Claude <${email('noreply', 'anthropic.com')}> ${email('131253259+saemjsjss', 'users.noreply.github.com')}`;
  assert.deepEqual(findRealData(t, 'NOTES.md'), []);
});
test('an allowed address followed by a sentence-ending dot is still allowed', () => {
  assert.deepEqual(findRealData(`Mail ${email('noreply', 'anthropic.com')}.`, 'NOTES.md'), []);
});
test('a real-looking address next to an allowed one is still flagged', () => {
  assert.deepEqual(kinds(`${email('noreply', 'anthropic.com')} ${email('a', 'gmail.com')}`), ['email']);
});
test('emails at reserved test domains (.test, .example, .invalid) are allowed per match', () => {
  for (const d of ['invented.test', 'x.example', 'y.invalid', 'a.b.TEST']) {
    assert.deepEqual(findRealData(`user ${email('owner', d)}`, 'seed.sql'), [], d);
  }
  assert.deepEqual(kinds(`${email('owner', 'invented.test')} ${email('a', 'gmail.com')}`), ['email']);
  assert.deepEqual(kinds(email('a', 'testing.com')), ['email']);
});
test('passes invented, clearly fake values', () => {
  assert.deepEqual(findRealData('phone: 01X-XXXX-XX45 passport: INV-0001', 'seed.sql'), []);
});
test('flags +880 / 880 prefixed and spaced or dashed mobile forms', () => {
  const forms = [
    `+880${PHONE.slice(1)}`, // plus-prefixed, no leading zero
    `880${PHONE.slice(1)}`, // prefixed, no plus
    `+880 ${PHONE.slice(1)}`,
    `+880-${PHONE.slice(1)}`,
    `${PHONE.slice(0, 5)}-${PHONE.slice(5)}`, // dashed after the operator code
    `${PHONE.slice(0, 3)} ${PHONE.slice(3, 7)} ${PHONE.slice(7)}` // spaced groups
  ];
  forms.push(['017', '0000', '0001'].join(' '));
  for (const f of forms) assert.deepEqual(kinds(`call ${f} now`), ['bd-mobile'], f);
});
test('does not flag digit runs that are too long or too short', () => {
  assert.deepEqual(kinds(`${PHONE}9`), []);
  assert.deepEqual(kinds(PHONE.slice(0, 10)), []);
});
test('blocks office, data and archive files everywhere', () => {
  for (const f of ['a.xlsx', 'b/c.XLS', 'x.csv', 'x.tsv', 'x.docx', 'x.doc', 'x.pdf', 'dist/x.zip', 'tools/import/fixtures/s.csv']) {
    assert.equal(findRealData('', f)[0]?.kind, 'data-file', f);
  }
  assert.deepEqual(findRealData('{}', 'x.json'), []);
});
