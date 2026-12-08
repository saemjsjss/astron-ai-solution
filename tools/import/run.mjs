import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { validate, MASTERS_EXPECTED } from './validate.js';
import { transform } from './transform.js';
import { load, parseVerifiers } from './load.js';
process.loadEnvFile(new URL('./.env.local', import.meta.url));
const [file, , target = 'local'] = process.argv.slice(2);
if (target === 'live' && process.env.ASTRON_LIVE_CONFIRM !== 'yes') { console.error('Live import needs ASTRON_LIVE_CONFIRM=yes, set by the owner.'); process.exit(2); }
const run = JSON.parse(readFileSync(file, 'utf8'));
const v = validate(run, MASTERS_EXPECTED);
if (!v.ok) { console.error('Stopped. Problems:\n' + v.problems.join('\n')); process.exit(1); }
const out = transform(run);
console.log(`review list (${out.review.length}):\n` + out.review.join('\n'));
const url = process.env[`SUPABASE_URL_${target.toUpperCase()}`], key = process.env[`SUPABASE_SERVICE_ROLE_KEY_${target.toUpperCase()}`];
const c = createClient(url, key);
const agencyId = process.env[`AGENCY_ID_${target.toUpperCase()}`];
if (target === 'live') {
  const { count } = await c.from('import_runs').select('*', { count: 'exact', head: true }).eq('agency_id', agencyId);
  if (count > 0 && process.env.ASTRON_LIVE_REIMPORT !== 'I_UNDERSTAND') { console.error('A live import already ran. Re-importing would overwrite staff work. Stopped.'); process.exit(3); }
  if (count > 0) {
    const { count: now } = await c.from('students').select('*', { count: 'exact', head: true }).eq('agency_id', agencyId);
    console.log(`Re-import would update ${out.students.length} students (now ${now}) and replace their applications and import flags.`);
    const rl = (await import('node:readline/promises')).createInterface({ input: process.stdin, output: process.stdout });
    const ok = (await rl.question('Type REIMPORT to continue: ')) === 'REIMPORT'; rl.close();
    if (!ok) process.exit(4);
  }
}
const counts = await load(c, agencyId, out, { verifiers: parseVerifiers(process.env.PAYMENT_VERIFIERS) });
await c.from('import_runs').insert({ agency_id: agencyId, source: run.page, counts, checks_passed: true });
console.log('loaded', counts);
