import test from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, mapHangeulStage, evidenceFlags, canAutoFileReady } from '../stages.js';

test('ten stages in order', () => {
  assert.deepEqual(STAGES.map((s) => s.key), ['lead', 'enrolled', 'documents', 'file_ready', 'applied', 'offer_tuition', 'vin', 'visa_filed', 'visa_decided', 'departure']);
  assert.deepEqual(STAGES.map((s) => s.order), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
test('master mappings', () => {
  const m = (s) => mapHangeulStage(s).stage;
  assert.equal(m('Payment Verified'), 'documents');
  assert.equal(m('Documents Under Review'), 'documents');
  assert.equal(m('Documents Verified'), 'file_ready');
  assert.equal(m('University Applied'), 'applied');
  assert.equal(m('Admission & Tuition'), 'offer_tuition');
});
test('side states and unknowns are never guessed', () => {
  assert.deepEqual(mapHangeulStage('Documents Requested'), { stage: 'documents', flags: ['waiting_on_student'], needsOwner: false });
  assert.deepEqual(mapHangeulStage('Payment Rejected').flags, ['payment_rejected']);
  assert.equal(mapHangeulStage('Admitted / Completed').needsOwner, true);
  assert.deepEqual(mapHangeulStage('Something New'), { stage: null, flags: [], needsOwner: true });
});
test('evidence check flags, never moves', () => {
  assert.deepEqual(evidenceFlags({ stage: 'offer_tuition', applications: [{ status: 'applied' }], docsSummary: { missingAll: false, rejected: 0 } }), ['stage_skipped']);
  assert.deepEqual(evidenceFlags({ stage: 'offer_tuition', applications: [{ status: 'accepted' }], docsSummary: { missingAll: false, rejected: 0 } }), []);
  assert.deepEqual(evidenceFlags({ stage: 'file_ready', applications: [], docsSummary: { missingAll: true, rejected: 0 } }), ['stage_skipped']);
});
test('auto File ready only with a required list', () => {
  const docs = [{ required: true, status: 'approved' }];
  assert.equal(canAutoFileReady(docs, false), false);
  assert.equal(canAutoFileReady(docs, true), true);
  assert.equal(canAutoFileReady([...docs, { required: true, status: 'failed' }], true), false);
});
