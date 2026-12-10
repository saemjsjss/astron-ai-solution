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

import { canMove, missingProof } from '../stages.js';
test('real life: the student starts by uploading passport and payment receipt', () => {
  assert.deepEqual(missingProof('lead', { docs: [] }), ['passport not uploaded', 'payment receipt not uploaded']);
  const docs = [{ type: 'passport', status: 'checking' }, { type: 'payment_receipt', status: 'checking' }];
  assert.deepEqual(canMove('lead', 'enrolled', { docs }), { ok: true, missing: [] });
});
test('no stage is ever skipped', () => {
  const r = canMove('lead', 'documents', { docs: [{ type: 'passport', status: 'approved' }, { type: 'payment_receipt', status: 'approved' }] });
  assert.equal(r.ok, false);
  assert.match(r.missing[0], /no stage is skipped/);
  assert.equal(canMove('departure', 'completed', { checklist: { departure: [{ done: true }] } }).ok, true);
});
test('each stage needs its proof', () => {
  assert.equal(canMove('enrolled', 'documents', { payments: [{ status: 'pending' }] }).ok, false);
  assert.equal(canMove('enrolled', 'documents', { payments: [{ status: 'verified' }] }).ok, true);
  assert.equal(canMove('applied', 'offer_tuition', { applications: [{ status: 'applied' }] }).ok, false);
  assert.equal(canMove('vin', 'visa_filed', { visa: { vin_status: 'Issued' } }).ok, true);
  assert.equal(canMove('visa_decided', 'departure', { visa: { result: 'refused' } }).ok, false);
});

import { deriveStage, CORE_DOC_TYPES } from '../stages.js';
test('import walks from Lead and stops at the first missing proof', () => {
  const docs = [{ type: 'passport', status: 'checking' }, { type: 'payment_receipt', status: 'approved' }];
  assert.deepEqual(deriveStage({ docs: [{ type: 'payment_receipt', status: 'approved' }], payments: [{ status: 'verified' }] }), { stage: 'lead', missing: ['passport not uploaded'] });
  assert.equal(deriveStage({ docs, payments: [{ status: 'verified' }] }).stage, 'documents');
  const full = [...docs, ...CORE_DOC_TYPES.filter((t) => t !== 'passport').map((type) => ({ type, status: 'approved', file: true })), { type: 'passport', status: 'approved', file: true }];
  const far = deriveStage({ docs: full, payments: [{ status: 'verified' }], applications: [{ status: 'accepted' }], confirmedThrough: new Set(['file_ready']) });
  assert.deepEqual(far, { stage: 'offer_tuition', missing: ['checklist not complete'] });
  // A person confirming Documents no longer skips it: the key documents must really be there.
  assert.equal(deriveStage({ docs, payments: [{ status: 'verified' }], applications: [{ status: 'accepted' }], confirmedThrough: new Set(['documents', 'file_ready']) }).stage, 'documents');
});

test('documents: every key document approved with its file, same as the database', () => {
  const all = CORE_DOC_TYPES.map((type) => ({ type, status: 'approved', file: true }));
  assert.deepEqual(missingProof('documents', { docs: all }), []);
  assert.deepEqual(missingProof('documents', { docs: all.map((d) => (d.type === 'passport' ? { ...d, file: false } : d)) }), ['passport not approved']);
  assert.deepEqual(missingProof('documents', { docs: all.filter((d) => d.type !== 'bank_statement') }), ['bank statement not approved']);
  assert.deepEqual(missingProof('documents', { docs: [...all, { type: 'ielts_cert', status: 'checking', required: true, file: true }] }), ['ielts cert not approved']);
  assert.equal(missingProof('documents', { docs: [], confirmed: true }).length, 9);
});
