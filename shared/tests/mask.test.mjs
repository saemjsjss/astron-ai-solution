import test from 'node:test';
import assert from 'node:assert/strict';
import { maskPassport, maskDob } from '../mask.js';
test('passport', () => { assert.equal(maskPassport('A12345678'), 'A1•••••78'); assert.equal(maskPassport(''), ''); });
test('date of birth', () => { assert.equal(maskDob('2001-04-09'), '•• ••• 2001'); assert.equal(maskDob(''), ''); });
