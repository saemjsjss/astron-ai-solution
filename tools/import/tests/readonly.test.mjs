import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('extractor only reads the page', () => {
  const src = readFileSync(new URL('../extract-in-browser.js', import.meta.url), 'utf8');
  for (const bad of ['.click(', 'submit(', 'requestSubmit', '.value =', "method: 'POST'", 'method:"POST"']) assert.ok(!src.includes(bad), bad);
});
