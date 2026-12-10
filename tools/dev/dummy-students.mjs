// LOCAL ONLY. Owner's request (2026-12-11): 30 made-up students to try every screen with, named
// "Dummy 1" to "Dummy 30": 1–10 KLP, 11–20 EAP, 21–30 Bachelor's. Spread over all 11 stages and split
// between the two consultants (odd numbers MUNIM, even numbers ANTORA). Each one gets what its stage
// needs: documents (with a one-page "DUMMY" PDF as the file), payments, applications, checklist ticks,
// visa case, stage history, notes, flags, calendar items, sent files and a portal login.
// Running it again first removes every student whose ID starts with DUMMY-, then makes them fresh.
// Their logins (one shared password) go to C:\ALL AI\ASTRON\private\dummy-logins.txt, outside the repo.
//   node tools/dev/dummy-students.mjs           make (or remake) the 30
//   node tools/dev/dummy-students.mjs --remove  remove them all
import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
process.loadEnvFile(new URL('../import/.env.local', import.meta.url));
const url = process.env.SUPABASE_URL_LOCAL;
if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(url || '')) { console.error('Refused: local only.'); process.exit(2); }
const c = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY_LOCAL, { auth: { persistSession: false } });
const must = ({ data, error }, what) => { if (error) throw new Error(`${what}: ${error.message}`); return data; };

const STAGES = ['lead', 'enrolled', 'documents', 'file_ready', 'applied', 'offer_tuition', 'vin', 'visa_filed', 'visa_decided', 'departure', 'completed'];
const at = (s) => STAGES.indexOf(s);
const KEY = [['passport', 'Passport'], ['picture', 'Photo'], ['academic_cert', 'Academic Cert'], ['birth_cert', 'Birth Cert'],
  ['student_nid', 'Student NID'], ['family_cert', 'Family Cert'], ['bank_statement', 'Bank Statement'],
  ['personal_statement', 'Personal Statement & Study Plan'], ['recommendation', 'Recommendation Letter']];
const PROGRAMS = [
  { name: 'KLP', intakes: ['MARCH 2027', 'JUNE 2027'], eng: ['TOPIK', 'Level 1'], korean: 'Beginner' },
  { name: 'EAP', intakes: ['MARCH 2027'], eng: ['IELTS', '5.5'], korean: 'None' },
  { name: "BACHELOR'S DEGREE", intakes: ['MARCH 2027', 'SEPTEMBER 2027'], eng: ['IELTS', '6.0'], korean: 'None' }
];
const DISTRICTS = ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh', 'Cumilla', 'Gazipur'];
const METHODS = ['bKash', 'Cash', 'Bank Transfer'];
const DAY = 86400000;
const now = Date.now();
const ago = (d) => new Date(now - d * DAY);
const isoDay = (d) => new Date(now + d * DAY).toISOString().slice(0, 10);
const hangeulTime = (d) => ago(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Dhaka' });

// A one-page PDF that says plainly it is not a real document.
function pdf(text) {
  const t = text.replace(/[()\\]/g, '');
  const stream = `BT /F1 20 Tf 60 760 Td (DUMMY - NOT A REAL DOCUMENT) Tj 0 -36 Td /F1 14 Tf (${t}) Tj ET`;
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`];
  let out = '%PDF-1.4\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}
async function put(studentId, name, text) {
  const key = `${studentId}/${name}`;
  must(await c.storage.from('student-files').upload(key, pdf(text), { contentType: 'application/pdf', upsert: true }), `upload ${key}`);
  return key;
}

// ---- remove the old dummies -------------------------------------------------------------------------
const old = must(await c.from('students').select('id, user_id').like('hangeul_student_id', 'DUMMY-%'), 'find dummies');
for (const s of old) {
  const files = must(await c.storage.from('student-files').list(s.id, { limit: 1000 }), 'list files');
  const sent = must(await c.storage.from('student-files').list(`${s.id}/sent`, { limit: 1000 }), 'list sent');
  const keys = [...files.filter((f) => f.id).map((f) => `${s.id}/${f.name}`), ...sent.filter((f) => f.id).map((f) => `${s.id}/sent/${f.name}`)];
  if (keys.length) must(await c.storage.from('student-files').remove(keys), 'remove files');
}
if (old.length) {
  const ids = old.map((s) => s.id);
  must(await c.from('deadlines').delete().in('student_id', ids), 'remove deadlines');
  must(await c.from('students').delete().in('id', ids), 'remove students');
  for (const s of old) if (s.user_id) await c.auth.admin.deleteUser(s.user_id);
  must(await c.from('activity_log').delete().in('student_id', ids), 'remove activity');
}
// Logins left over from a run that stopped half way
for (let page = 1; ; page++) {
  const { users } = must(await c.auth.admin.listUsers({ page, perPage: 200 }), 'list logins');
  for (const u of users) if (/^dummy\d+@astron\.local$/.test(u.email || '')) await c.auth.admin.deleteUser(u.id);
  if (users.length < 200) break;
}
console.log(`removed ${old.length} old dummy students`);
if (process.argv.includes('--remove')) process.exit(0);

// ---- who and where -----------------------------------------------------------------------------------
const agency = process.env.AGENCY_ID_LOCAL;
const staff = must(await c.from('staff').select('id, full_name, role').eq('agency_id', agency).eq('active', true), 'staff');
const munim = staff.find((s) => s.full_name === 'MUNIM'), antora = staff.find((s) => s.full_name === 'ANTORA');
const owner = staff.find((s) => s.role === 'owner');
if (!munim || !antora || !owner) throw new Error('MUNIM, ANTORA and the owner must exist in this agency');
const unis = must(await c.from('universities').select('id, name').eq('agency_id', agency).order('name'), 'universities');
const items = must(await c.from('stage_checklist_items').select('id, stage, label, position').eq('agency_id', agency).order('position'), 'checklist');
const password = `Dummy-${randomBytes(6).toString('base64url')}`;
const logins = [];

for (let n = 1; n <= 30; n++) {
  const p = PROGRAMS[Math.floor((n - 1) / 10)];
  const i = (n - 1) % 10;
  const stage = STAGES[(i + Math.floor((n - 1) / 10)) % STAGES.length];
  const k = at(stage);
  const cons = n % 2 ? munim : antora;
  const uni = unis[n % unis.length], uni2 = unis[(n + 7) % unis.length];
  const id2 = String(n).padStart(2, '0');
  const started = 3 + k * 14;                            // days since the file was opened
  const email = `dummy${n}@astron.local`;

  // Portal login
  const made = must(await c.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { kind: 'student' } }), `login ${n}`);
  logins.push(`Dummy ${n}`.padEnd(10) + `${email}`);

  const s = must(await c.from('students').insert({
    agency_id: agency, hangeul_student_id: `DUMMY-${id2}`, consultant_id: cons.id, user_id: made.user.id,
    full_name: `Dummy ${n}`, given_name: 'Dummy', surname: String(n), date_of_birth: `${2003 + (n % 4)}-${String((n % 12) + 1).padStart(2, '0')}-${String((n % 27) + 1).padStart(2, '0')}`,
    gender: n % 3 ? 'Male' : 'Female', mobile: `010000000${id2}`, email, guardian_whatsapp: `010000001${id2}`,
    district: DISTRICTS[n % DISTRICTS.length], address: `House ${n}, Road ${n % 9 + 1}, ${DISTRICTS[n % DISTRICTS.length]} (dummy address)`,
    father_name: `Dummy Father ${n}`, mother_name: `Dummy Mother ${n}`, father_occupation: ['Business', 'Service', 'Farmer', 'Teacher'][n % 4],
    passport_number: k >= 1 ? `DUMMY${id2}0${id2}` : null,
    passport_expiry: k >= 1 ? (n === 13 || n === 24 ? isoDay(150) : isoDay(900 + n * 20)) : null,
    passport_status: k >= 1 ? 'Has passport' : 'Applying',
    ssc_year: 2019 + (n % 3), ssc_gpa: (4 + (n % 10) / 10).toFixed(2), ssc_group: n % 2 ? 'Science' : 'Business Studies', ssc_school: `Dummy High School ${n % 5 + 1}`,
    hsc_year: 2021 + (n % 3), hsc_gpa: (3.5 + (n % 15) / 10).toFixed(2), hsc_group: n % 2 ? 'Science' : 'Business Studies', hsc_college: `Dummy College ${n % 5 + 1}`,
    study_status: 'HSC passed', program: p.name, intake: p.intakes[n % p.intakes.length],
    chosen_university_id: k >= at('applied') ? uni.id : null, preferred_university: uni.name, final_university: k >= at('offer_tuition') ? uni.name : null,
    field: p.name === 'KLP' ? 'Korean language' : ['Computer Science', 'Business Administration', 'Mechanical Engineering', 'Tourism'][n % 4],
    korean_level: p.korean, english_test_type: n % 5 === 0 ? 'NONE' : p.eng[0], english_test_score: n % 5 === 0 ? null : p.eng[1],
    english_test_raw: n % 5 === 0 ? 'None yet' : `${p.eng[0]} ${p.eng[1]}`, sponsor_relation: 'Father', sponsor_occupation: 'Business',
    bank_solvency: k >= at('documents') ? 'BDT 30,00,000' : null, source: 'Dummy data (for trying ASTRON)', stage,
    created_at: ago(started).toISOString()
  }).select('id').single(), `student ${n}`);
  const sid = s.id;
  const base = { agency_id: agency, student_id: sid };

  // Stage history: Lead, then each stage in turn up to today's.
  const evs = [];
  for (let j = 1; j <= k; j++) evs.push({ ...base, from_stage: STAGES[j - 1], to_stage: STAGES[j], by_staff: j === 1 ? owner.id : cons.id, reason: 'dummy data', created_at: ago(started - j * (started - 2) / (k + 0.5)).toISOString() });
  if (evs.length) must(await c.from('stage_events').insert(evs), 'stage events');

  // Documents. The database added the empty key list when the student landed on Enrolled/Documents; start clean.
  must(await c.from('documents').delete().eq('student_id', sid), 'clear docs');
  const docs = [];
  const doc = async (type, label, status, extra = {}) => {
    const has = status !== 'missing';
    docs.push({ ...base, doc_type: type, label, status, required: true, source: 'astron',
      storage_path: has ? await put(sid, `${type}.pdf`, `Dummy ${n} - ${label}`) : null,
      uploaded_at: has ? hangeulTime(started - 3) : null,
      reviewed_by: status === 'approved' || status === 'rejected' ? cons.id : null,
      reviewed_at: status === 'approved' || status === 'rejected' ? ago(Math.max(0.5, started - 5)).toISOString() : null, ...extra });
  };
  if (k === 0) {
    if (n % 2) await doc('passport', 'Passport', 'checking');
    else docs.push({ ...base, doc_type: 'passport', label: 'Passport', status: 'missing', required: true, source: 'astron' });
    docs.push({ ...base, doc_type: 'payment_receipt', label: 'Payment receipt', status: 'missing', required: true, source: 'astron' });
  } else {
    await doc('payment_receipt', 'Payment receipt', k === 1 ? 'checking' : 'approved');
    if (k === 1) {
      await doc('passport', 'Passport', 'approved');
      for (const [t, l] of KEY.slice(1)) docs.push({ ...base, doc_type: t, label: l, status: 'missing', required: true, source: 'astron' });
    } else if (k === 2) {
      // On Documents: a realistic mix of done, waiting to be checked, sent back and not sent yet.
      const plan = ['approved', 'approved', 'checking', 'approved', 'rejected', 'resubmitted', 'missing', 'checking', 'missing'];
      for (const [j, [t, l]] of KEY.entries()) {
        const st = plan[(j + n) % plan.length];
        if (st === 'missing') docs.push({ ...base, doc_type: t, label: l, status: 'missing', required: true, source: 'astron' });
        else await doc(t, l, st, st === 'rejected' ? { reason: 'Photo is blurry; please scan it again in colour.' }
          : st === 'resubmitted' ? { previous_reason: 'The stamp was cut off. Please upload the full page.' } : {});
      }
    } else {
      for (const [t, l] of KEY) await doc(t, l, 'approved');
      if (k >= at('applied')) await doc('ielts_cert', p.eng[0] === 'TOPIK' ? 'TOPIK certificate' : 'IELTS certificate', 'approved', { required: false });
    }
  }
  must(await c.from('documents').insert(docs), `documents ${n}`);

  // Payments
  const pays = [];
  if (k >= 1) pays.push({ ...base, kind: 'Service charge (1st part)', amount: 8000, method: METHODS[n % 3], status: k === 1 ? 'pending' : 'verified',
    verified_by: k === 1 ? null : 'Owner', verified_by_staff: k === 1 ? null : owner.id, verified_at: k === 1 ? null : isoDay(-(started - 4)) });
  if (k >= at('departure')) pays.push({ ...base, kind: 'Service charge (final part)', amount: 22000, method: 'Bank Transfer',
    status: k === at('completed') ? 'verified' : 'pending', verified_by: k === at('completed') ? 'Owner' : null,
    verified_by_staff: k === at('completed') ? owner.id : null, verified_at: k === at('completed') ? isoDay(-3) : null });
  if (pays.length) must(await c.from('payments').insert(pays), 'payments');

  // Applications
  if (k >= at('applied')) must(await c.from('applications').insert([
    { ...base, university_id: uni.id, program: p.name, status: k === at('applied') ? (n % 3 ? 'applied' : 'pending') : 'accepted' },
    { ...base, university_id: uni2.id, program: p.name, status: k === at('applied') ? 'applied' : 'rejected' }
  ]), 'applications');

  // Checklist ticks: Offer & tuition partly done while on it, all done after; Departure the same.
  const ticks = [];
  for (const it of items) {
    const done = (it.stage === 'offer_tuition' && (k > at('offer_tuition') || (k === at('offer_tuition') && it.position <= 2 + (n % 4))))
      || (it.stage === 'departure' && (k > at('departure') || (k === at('departure') && it.position <= 1)));
    if (done) ticks.push({ ...base, item_id: it.id, done: true, done_by: cons.id, done_at: ago(Math.max(1, started / 3)).toISOString() });
  }
  if (ticks.length) must(await c.from('student_checklist').insert(ticks), 'checklist');

  // Files sent to the student (COA etc.), with the matching ticks already made above.
  if (k >= at('offer_tuition')) {
    const sent = [['coa', 'Certificate of Admission (COA)'], ['tuition_invoice', 'Tuition invoice']];
    if (k > at('offer_tuition')) sent.push(['admission_letter', 'Admission letter']);
    if (k >= at('departure')) sent.push(['visa', 'Visa copy']);
    for (const [kind, title] of sent) {
      const path = await put(sid, `sent/${kind}.pdf`, `Dummy ${n} - ${title}`);
      must(await c.from('sent_files').insert({ ...base, kind, title, storage_path: path, file_name: `${kind}.pdf`, sent_by: cons.id,
        sent_at: ago(Math.max(1, started / 3)).toISOString(), seen_at: n % 2 ? ago(1).toISOString() : null }), 'sent file');
    }
  }

  // Visa case
  if (k >= at('offer_tuition')) must(await c.from('visa_cases').insert({ ...base,
    vin_status: k === at('offer_tuition') ? 'Not Started' : k === at('vin') ? 'Pending' : 'Issued',
    embassy_date: k >= at('visa_filed') ? isoDay(k === at('visa_filed') ? -4 : -20) : null,
    result: k >= at('visa_decided') ? 'granted' : 'pending' }), 'visa case');

  // Notes and flags
  const notes = [{ ...base, by_staff: cons.id, body: `First call done. Dummy ${n} wants ${p.name} for ${p.intakes[n % p.intakes.length]}.`, created_at: ago(started - 1).toISOString() }];
  if (k === at('documents')) notes.push({ ...base, by_staff: cons.id, body: 'Asked for the missing papers on WhatsApp.', created_at: ago(2).toISOString() });
  if (k === at('visa_filed')) notes.push({ ...base, by_staff: cons.id, body: 'File submitted at the embassy. Waiting for the result.', created_at: ago(4).toISOString() });
  must(await c.from('notes').insert(notes), 'notes');
  const flags = [];
  if (k === 0) flags.push({ ...base, kind: 'needs_action', note: 'Call back: wants to know the fees.', opened_by: cons.id });
  if (k === at('documents')) flags.push({ ...base, kind: 'waiting_on_student', note: 'Waiting for the missing documents.', opened_by: cons.id });
  if (n === 17) flags.push({ ...base, kind: 'moved_intake', note: 'Asked to move to the next intake (dummy).', opened_by: cons.id });
  if (flags.length) must(await c.from('flags').insert(flags), 'flags');

  // Calendar
  const dl = [];
  const add = (kind, title, due, show = false) => dl.push({ ...base, kind, title, due_on: isoDay(due), assigned_to: cons.id, show_student: show });
  if (k === 0) add('reminder', `Call Dummy ${n} back`, n % 3 === 0 ? -1 : 1);
  if (k === 1) add('payment', 'Check the first payment', 2);
  if (k === at('documents')) add('document', 'Send the missing documents', 5 + (n % 4), true);
  if (k === at('applied')) add('interview', `${uni.name} online interview`, 6 + (n % 5), true);
  if (k === at('offer_tuition')) add('payment', 'Pay the tuition (invoice sent)', 9, true);
  if (k === at('visa_filed')) add('visa', 'Visa result expected', 10);
  if (k === at('departure')) add('departure', 'Flight to Korea', 18 + n % 7, true);
  if (dl.length) must(await c.from('deadlines').insert(dl), 'deadlines');

  // The import-style "activity" rows these inserts made are not real staff actions: drop them.
  must(await c.from('activity_log').delete().eq('student_id', sid), 'clear activity');
  console.log(`Dummy ${String(n).padEnd(2)}  ${p.name.padEnd(18)} ${stage.padEnd(13)} ${cons.full_name}`);
}

writeFileSync('C:\\ALL AI\\ASTRON\\private\\dummy-logins.txt',
  `ASTRON dummy student logins (made ${new Date().toISOString().slice(0, 16).replace('T', ' ')}). Made-up students for trying the portal.\n` +
  `Password for all of them: ${password}\n\n${logins.join('\n')}\n`);
console.log('30 dummy students made. Logins: C:\\ALL AI\\ASTRON\\private\\dummy-logins.txt');
