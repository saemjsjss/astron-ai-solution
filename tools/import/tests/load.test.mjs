import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { transform } from '../transform.js';
import { load, parseVerifiers, verifierFor } from '../load.js';
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
test('upsert is idempotent', { skip: !url && 'start local Supabase and export SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY' }, async () => {
  const c = createClient(url, key);
  const { data: ag } = await c.from('agencies').insert({ name: 'Invented Import Test' }).select().single();
  const out = transform(JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8')));
  const verifiers = parseVerifiers('Invented Accounts One:10,Invented Accounts Two');
  const first = await load(c, ag.id, out, { verifiers });
  const second = await load(c, ag.id, out, { verifiers });
  assert.equal(first.students, 44);
  const { count } = await c.from('students').select('*', { count: 'exact', head: true }).eq('agency_id', ag.id);
  assert.equal(count, 44);
  assert.equal(second.students, 44);
});

test('first 10 payments go to the first verifier, the rest to the second', () => {
  const v = parseVerifiers('A:10,B');
  assert.equal(verifierFor(1, v), 'A'); assert.equal(verifierFor(10, v), 'A');
  assert.equal(verifierFor(11, v), 'B'); assert.equal(verifierFor(44, v), 'B');
});
test('payments are verified by the right person in the database', { skip: !url && 'needs local Supabase' }, async () => {
  const c = createClient(url, key);
  const { data: ag } = await c.from('agencies').insert({ name: 'Invented Verifier Test' }).select().single();
  const out = transform(JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8')));
  out.students.forEach((s) => (s.hangeul_student_id += '-V'));
  [out.applications, out.flags, out.payments, out.documents, out.visa].forEach((xs) => xs.forEach((x) => (x.hangeulId += '-V')));
  await load(c, ag.id, out, { verifiers: parseVerifiers('Invented Accounts One:10,Invented Accounts Two') });
  const { data } = await c.from('payments').select('verified_by, status').eq('agency_id', ag.id);
  const t = data.reduce((m, p) => ((m[p.verified_by] = (m[p.verified_by] || 0) + 1), m), {});
  assert.deepEqual(t, { 'Invented Accounts One': 10, 'Invented Accounts Two': 34 });
  assert.ok(data.every((p) => p.status === 'verified'));
});
