// LOCAL ONLY: creates the local "Hangeul Bangladesh" agency and an owner login for the dashboard on this PC.
// The password is random and written to C:\ALL AI\ASTRON\private\local-login.txt (outside the repo).
// Never run this against the test or live project.
import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
import { writeFileSync, readFileSync } from 'node:fs';
process.loadEnvFile(new URL('../import/.env.local', import.meta.url));
const url = process.env.SUPABASE_URL_LOCAL;
if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(url || '')) { console.error('Refused: local only.'); process.exit(2); }
const c = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY_LOCAL, { auth: { persistSession: false } });
const AGENCY = 'Hangeul Bangladesh (local)';
let { data: ag } = await c.from('agencies').select('id').eq('name', AGENCY).maybeSingle();
if (!ag) ({ data: ag } = await c.from('agencies').insert({ name: AGENCY }).select('id').single());
// The real work inside two stages, ticked one by one (spec section 3).
const CHECKLIST = {
  offer_tuition: ['COA received', 'Tuition invoice received', 'Tuition paid', 'SWIFT copy received', 'SWIFT copy renamed', 'Originals sent by DHL', 'Admission letter received'],
  departure: ['Air ticket bought (student pays the airline)', 'Pre-departure briefing done', 'Service charge paid']
};
const { count } = await c.from('stage_checklist_items').select('*', { count: 'exact', head: true }).eq('agency_id', ag.id);
if (!count) await c.from('stage_checklist_items').insert(Object.entries(CHECKLIST).flatMap(([stage, labels]) => labels.map((label, i) => ({ agency_id: ag.id, stage, label, position: i + 1 }))));
const email = 'owner@hangeul-local.test';
const password = randomBytes(12).toString('base64url');
const { data: list } = await c.auth.admin.listUsers();
let user = list.users.find((u) => u.email === email);
if (user) await c.auth.admin.updateUserById(user.id, { password });
else ({ data: { user } } = await c.auth.admin.createUser({ email, password, email_confirm: true }));
const { data: st } = await c.from('staff').select('id').eq('user_id', user.id).maybeSingle();
if (!st) await c.from('staff').insert({ agency_id: ag.id, user_id: user.id, full_name: 'Owner', role: 'owner' });
const anon = process.env.SUPABASE_ANON_KEY_LOCAL;
if (anon) writeFileSync(new URL('../../dashboard/.env.local', import.meta.url), `VITE_SUPABASE_URL=${url}
VITE_SUPABASE_ANON_KEY=${anon}
`);
writeFileSync('C:/ALL AI/ASTRON/private/local-login.txt', `Local ASTRON dashboard (this PC only)\nEmail: ${email}\nPassword: ${password}\n`);
// point the local import at this agency
const envPath = new URL('../import/.env.local', import.meta.url);
const env = readFileSync(envPath, 'utf8').replace(/^AGENCY_ID_LOCAL=.*$/m, `AGENCY_ID_LOCAL=${ag.id}`);
writeFileSync(envPath, env);
console.log('agency ready; owner login written to the private folder');
