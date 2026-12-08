import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { transform } from '../transform.js';
import { load } from '../load.js';
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
test('upsert is idempotent', { skip: !url && 'start local Supabase and export SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY' }, async () => {
  const c = createClient(url, key);
  const { data: ag } = await c.from('agencies').insert({ name: 'Invented Import Test' }).select().single();
  const out = transform(JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8')));
  const first = await load(c, ag.id, out);
  const second = await load(c, ag.id, out);
  assert.equal(first.students, 44);
  const { count } = await c.from('students').select('*', { count: 'exact', head: true }).eq('agency_id', ag.id);
  assert.equal(count, 44);
  assert.equal(second.students, 44);
});
