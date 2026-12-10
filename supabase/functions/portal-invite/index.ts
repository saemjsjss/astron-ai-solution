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
    const { student_id, staff_id, email: givenEmail, redirect_to } = await req.json();

    const { data: role } = await caller.rpc('app_role');
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const linkFor = async (email: string) => {
      const gen = await admin.auth.admin.generateLink({ type: 'recovery', email, options: { redirectTo: redirect_to } });
      if (gen.error) throw gen.error;
      const action = new URL(gen.data.properties.action_link);
      return `${new URL(redirect_to).origin}/sb${action.pathname}${action.search}`;
    };

    // Staff login: only the owner makes one, for staff of their own agency.
    if (staff_id) {
      if (role !== 'owner') return reply(403, { error: 'Only the owner can make staff logins.' });
      const { data: sf } = await caller.from('staff').select('id, email, user_id, role').eq('id', staff_id).maybeSingle();
      if (!sf) return reply(403, { error: 'Not a member of your staff.' });
      const email = String(givenEmail || sf.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400, { error: 'Give a valid email address for this person.' });
      let uid = sf.user_id as string | null;
      if (!uid) {
        const made = await admin.auth.admin.createUser({ email, password: crypto.randomUUID() + crypto.randomUUID(), email_confirm: true, user_metadata: { kind: 'staff' } });
        if (made.error) return reply(409, { error: 'This email already has a login.' });
        uid = made.data.user.id;
      }
      const up = await admin.from('staff').update({ user_id: uid, email }).eq('id', sf.id);
      if (up.error) return reply(500, { error: up.error.message });
      return reply(200, { link: await linkFor(email), email });
    }

    if (role !== 'owner' && role !== 'consultant') return reply(403, { error: 'Only the owner or the student\'s consultant can make a portal link.' });
    // The caller's own access rules decide whether they may see this student.
    const { data: st } = await caller.from('students').select('id, email, user_id').eq('id', student_id).maybeSingle();
    if (!st) return reply(403, { error: 'Not one of your students.' });
    let userId = st.user_id as string | null;
    // A student who already has a login: the link is for that login's own email (it may not be the student's email).
    if (userId) {
      const u = await admin.auth.admin.getUserById(userId);
      if (u.error || !u.data.user?.email) return reply(500, { error: "Could not find this student's login." });
      return reply(200, { link: await linkFor(u.data.user.email), email: u.data.user.email });
    }
    if (!st.email) return reply(400, { error: 'This student has no email address. Add one first.' });
    if (!userId) {
      const pw = crypto.randomUUID() + crypto.randomUUID(); // never shown to anyone; the student sets their own
      const made = await admin.auth.admin.createUser({ email: st.email, password: pw, email_confirm: true, user_metadata: { kind: 'student' } });
      if (made.error) return reply(409, { error: 'This email already has a login. Ask the owner to check it.' });
      userId = made.data.user.id;
      const link = await admin.from('students').update({ user_id: userId }).eq('id', st.id);
      if (link.error) return reply(500, { error: link.error.message });
    }
    // The link goes through the ASTRON app's own address (same as redirect_to), so it opens on phones too.
    return reply(200, { link: await linkFor(st.email), email: st.email });
  } catch (e) {
    return reply(500, { error: String(e?.message ?? e) });
  }
});
