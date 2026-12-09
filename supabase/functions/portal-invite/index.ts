// Makes a student's one-time portal link. Staff never see or set the student's password: the link lets the
// student set it themselves. Only an owner or the student's consultant may make one.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { student_id, redirect_to } = await req.json();

    const { data: role } = await caller.rpc('app_role');
    if (role !== 'owner' && role !== 'consultant') return reply(403, { error: 'Only the owner or the student\'s consultant can make a portal link.' });
    // The caller's own access rules decide whether they may see this student.
    const { data: st } = await caller.from('students').select('id, email, user_id').eq('id', student_id).maybeSingle();
    if (!st) return reply(403, { error: 'Not one of your students.' });
    if (!st.email) return reply(400, { error: 'This student has no email address. Add one first.' });

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    let userId = st.user_id as string | null;
    if (!userId) {
      const pw = crypto.randomUUID() + crypto.randomUUID(); // never shown to anyone; the student sets their own
      const made = await admin.auth.admin.createUser({ email: st.email, password: pw, email_confirm: true, user_metadata: { kind: 'student' } });
      if (made.error) return reply(409, { error: 'This email already has a login. Ask the owner to check it.' });
      userId = made.data.user.id;
      const link = await admin.from('students').update({ user_id: userId }).eq('id', st.id);
      if (link.error) return reply(500, { error: link.error.message });
    }
    const gen = await admin.auth.admin.generateLink({ type: 'recovery', email: st.email, options: { redirectTo: redirect_to } });
    if (gen.error) return reply(500, { error: gen.error.message });
    // The link goes through the ASTRON app's own address (same as redirect_to), so it opens on phones too.
    const action = new URL(gen.data.properties.action_link);
    const app = new URL(redirect_to);
    const link = `${app.origin}/sb${action.pathname}${action.search}`;
    return reply(200, { link, email: st.email });
  } catch (e) {
    return reply(500, { error: String(e?.message ?? e) });
  }
});
