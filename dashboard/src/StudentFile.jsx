import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Check, ArrowRight } from 'lucide-react';
import { db, stageName, flagName, taka, dash, say, docName, SENT_KINDS } from './lib.js';
import { changed } from './Notify.jsx';
import { StudentDeadlines } from './Calendar.jsx';
import StageBar from './StageBar.jsx';

const SELECT = `*, consultant:staff!students_consultant_id_fkey(full_name), chosen:universities!students_chosen_university_id_fkey(name),
  applications(id, status, program, university:universities(id, name)), flags(id, kind, note, closed_at, created_at),
  payments(*), documents(*), visa_cases(*), sent_files(*, by:staff!sent_files_sent_by_fkey(full_name)), student_checklist(item_id, done),
  notes(id, body, created_at, by:staff!notes_by_staff_fkey(full_name)),
  stage_events(id, from_stage, to_stage, reason, skipped, created_at, by:staff!stage_events_by_staff_fkey(full_name))`;

const TABS = ['Now', 'Deadlines', 'Details', 'Documents', 'Send files', 'Applications', 'Payments', 'Visa', 'History', 'Notes', 'Hangeul record'];
// Same names as Hangeul's documents, so an added document counts toward the key-document list.
const DOC_LABEL = { passport: 'Passport', picture: 'Photo', academic_cert: 'Academic certificates', birth_cert: 'Birth certificate',
  student_nid: 'Student NID', father_nid: 'Father NID', mother_nid: 'Mother NID', family_cert: 'Family certificate',
  bank_statement: 'Bank statement', personal_statement: 'Personal statement & study plan', recommendation: 'Recommendation letter',
  id_card_cv: 'ID card / CV', ielts_cert: 'IELTS / TOPIK', affidavit: 'Affidavit', eca: 'ECA', income_tax: 'Income tax papers',
  trade_license: 'Trade licence', father_death_cert: 'Father death certificate', mother_death_cert: 'Mother death certificate',
  payment_receipt: 'Payment receipt', other: 'Other' };
const DOC_TYPES = Object.keys(DOC_LABEL);
const DOC_STATUS = ['missing', 'checking', 'waiting_staff', 'approved', 'rejected', 'resubmitted'];
const nice = (s) => String(s || '').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
const when = (t) => new Date(t).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

// What proof each stage asks for, and which tab supplies it.
const HELP = {
  lead: ['The student uploads their passport and payment receipt.', 'Documents'],
  enrolled: ['Staff verify the payment.', 'Payments'],
  documents: ['Every key document (passport, photo, certificates, NID, family and bank papers, statement, recommendation) is approved with its file.', 'Documents'],
  file_ready: ['A person confirms the complete file is ready to send to universities.', null],
  applied: ['At least one university accepts the student.', 'Applications'],
  offer_tuition: ['Tick every item: COA, invoice, tuition, SWIFT, originals by DHL, admission letter.', null],
  vin: ['The VIN is issued.', 'Visa'],
  visa_filed: ['The embassy or e-Visa submission date is recorded.', 'Visa'],
  visa_decided: ['The visa is granted.', 'Visa'],
  departure: ['Tick every item: air ticket, pre-departure briefing, service charge.', null]
};

export default function StudentFile({ id, me }) {
  const [s, setS] = useState(null);
  const [next, setNext] = useState(null);
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState('Now');
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const { data, error } = await db.from('students').select(SELECT).eq('id', id).maybeSingle();
    if (error || !data) { setMsg({ bad: true, text: error ? say(error) : 'Student not found, or not one of yours.' }); return; }
    setS(data);
    const n = await db.rpc('student_next_step', { p_student: id });
    setNext(n.data);
    const it = await db.from('stage_checklist_items').select('id, stage, label, position').order('position');
    setItems(it.data || []);
  }, [id]);

  // Every opening of a student file is written to the view log (only the owner can read it).
  useEffect(() => { load(); db.rpc('log_view', { p_student: id, p_what: 'details' }).then(() => {}); }, [id, load]);

  const act = async (fn, ok) => {
    setMsg(null);
    const { error } = await fn();
    if (error) setMsg({ bad: true, text: say(error) }); else { if (ok) setMsg({ text: ok }); await load(); changed(); }
  };

  if (!s) return msg ? <p role="alert" className="text-sm text-rose-text">{msg.text}</p> : <p className="text-sm text-slate-500">Loading…</p>;
  const visa = Array.isArray(s.visa_cases) ? s.visa_cases[0] : s.visa_cases;
  const openFlags = s.flags.filter((f) => !f.closed_at);

  return (
    <div className="space-y-5">
      <a href="#/students" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink"><ArrowLeft size={15} aria-hidden="true" />All students</a>

      <header className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold sm:text-2xl">{s.full_name}</h1>
            <p className="mt-1 text-sm text-slate-500">{s.hangeul_student_id} · {s.program} · {s.intake} · {s.consultant?.full_name || 'No consultant'}</p>
            <p className="text-sm text-slate-500">Chosen university: {s.chosen?.name || '—'}</p>
          </div>
          <div className="w-full sm:w-72"><StageBar stage={s.stage} /></div>
        </div>
        <PortalLink s={s} me={me} />
        <Remind s={s} me={me} act={act} />
        {openFlags.length > 0 && (
          <ul className="mt-4 space-y-2">
            {openFlags.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-gold-wash px-3 py-2 text-sm">
                <span className="font-medium text-gold-deep">{flagName(f.kind)}</span>
                {f.note && <span className="text-slate-600">{f.note.replace(/^import:\s*/, '')}</span>}
                <button className="btn-line ml-auto px-2.5 py-1 text-xs" onClick={() => act(() => db.rpc('close_flag', { p_flag: f.id }), 'Flag closed.')}>Mark fixed</button>
              </li>
            ))}
          </ul>
        )}
      </header>

      {msg && <p role={msg.bad ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${msg.bad ? 'bg-rose-wash text-rose-text' : 'bg-teal-wash text-teal-text'}`}>{msg.text}</p>}

      <div role="tablist" aria-label="Student file" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${tab === t ? 'bg-ink text-paper' : 'text-slate-600 hover:bg-slate-100'}`}>{t}</button>
        ))}
      </div>

      <section role="tabpanel" aria-label={tab} className="card p-5">
        {tab === 'Now' && <Now s={s} next={next} items={items} act={act} setTab={setTab} />}
        {tab === 'Deadlines' && <StudentDeadlines s={s} me={me} />}
        {tab === 'Details' && <Details s={s} />}
        {tab === 'Documents' && <Documents s={s} act={act} />}
        {tab === 'Send files' && <SendFiles s={s} act={act} />}
        {tab === 'Applications' && <Applications s={s} act={act} />}
        {tab === 'Payments' && <Payments s={s} me={me} act={act} />}
        {tab === 'Visa' && <Visa s={s} visa={visa} act={act} />}
        {tab === 'History' && <History s={s} />}
        {tab === 'Notes' && <Notes s={s} act={act} />}
        {tab === 'Hangeul record' && <HangeulRecord s={s} />}
      </section>
    </div>
  );
}

// The student's one-time link to set their own password. Staff copy it or send it on WhatsApp.
function PortalLink({ s, me }) {
  const [link, setLink] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!['owner', 'consultant'].includes(me.role)) return null;
  const make = async () => {
    setBusy(true); setErr(''); setLink(null);
    const { data, error } = await db.functions.invoke('portal-invite', { body: { student_id: s.id, redirect_to: `${window.location.origin}/?setpw=1` } });
    setBusy(false);
    if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch { /* keep message */ } setErr(m); } else setLink(data.link);
  };
  const phone = String(s.mobile || '').replace(/\D/g, '').replace(/^0/, '880');
  const text = `ASTRON student portal: open this link once to choose your password. / একবার এই লিংক খুলে আপনার পাসওয়ার্ড দিন: ${link}`;
  return (
    <div className="mt-4 rounded-lg border border-line px-3 py-2.5 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">Student portal</span>
        <span className="text-slate-500">{s.user_id ? 'has a login' : `no login yet${s.email ? ` · ${s.email}` : ' · no email on file'}`}</span>
        <button className="btn-line ml-auto px-2.5 py-1 text-xs" onClick={make} disabled={busy || (!s.email && !s.user_id)}>{busy ? 'Making…' : s.user_id ? 'New one-time link' : 'Make one-time link'}</button>
      </div>
      {err && <p role="alert" className="mt-2 text-xs text-rose-text">{err}</p>}
      {link && (
        <div className="mt-2 space-y-2">
          <input readOnly className="field text-xs" value={link} onFocus={(e) => e.target.select()} aria-label="One-time link" />
          <div className="flex flex-wrap gap-2">
            <button className="btn-line px-2.5 py-1 text-xs" onClick={() => navigator.clipboard.writeText(link)}>Copy link</button>
            {phone && <a className="btn-line px-2.5 py-1 text-xs" href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>}
          </div>
          <p className="text-xs text-slate-500">Works once. The student chooses their own password; nobody else sees it. On this PC-only setup the link opens only on this computer.</p>
        </div>
      )}
    </div>
  );
}

// Key documents, plus anything marked required, that the student still has to upload or fix.
const KEY_DOCS = ['passport', 'picture', 'academic_cert', 'birth_cert', 'student_nid', 'family_cert', 'bank_statement', 'personal_statement', 'recommendation'];
function docsToAsk(docs) {
  const bad = (d) => ['missing', 'rejected', 'failed'].includes(d.status);
  const have = (t) => docs.some((d) => d.doc_type === t && !bad(d));
  const out = docs.filter((d) => bad(d) && (KEY_DOCS.includes(d.doc_type) || d.required) && !have(d.doc_type));
  KEY_DOCS.filter((t) => !docs.some((d) => d.doc_type === t)).forEach((t) => out.push({ doc_type: t, label: DOC_LABEL[t], status: 'missing' }));
  return out.filter((d, i) => out.findIndex((x) => x.doc_type === d.doc_type) === i);
}

// A ready-made WhatsApp message asking the student for what is still missing. Staff read it, then send it themselves.
function Remind({ s, me, act }) {
  const ask = docsToAsk(s.documents);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  if (!['owner', 'consultant'].includes(me.role) || ask.length === 0) return null;
  const phone = String(s.mobile || '').replace(/\D/g, '').replace(/^0/, '880');
  const draft = () => {
    const lines = ask.map((d) => `- ${docName(d)}${d.status === 'rejected' || d.status === 'failed' ? ` (needs fixing${d.reason ? `: ${d.reason}` : ''})` : ''}`);
    return `Dear ${s.full_name},\nThis is ASTRON (Hangeul Bangladesh). Please upload these documents in your student portal (${import.meta.env.VITE_OFFICE_URL || window.location.origin}):\n${lines.join('\n')}\n\nপ্রিয় ${s.full_name},\nঅনুগ্রহ করে আপনার স্টুডেন্ট পোর্টালে উপরের ডকুমেন্টগুলো আপলোড করুন। কোনো প্রশ্ন থাকলে আমাদের জানান। ধন্যবাদ।`;
  };
  const record = () => act(() => db.from('notes').insert({ agency_id: s.agency_id, student_id: s.id, body: `Reminder sent to the student for: ${ask.map(docName).join(', ')}` }), 'Reminder saved in Notes.');
  return (
    <div className="mt-3 rounded-lg border border-line px-3 py-2.5 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">Waiting on the student</span>
        <span className="text-slate-500">{ask.length} document{ask.length > 1 ? 's' : ''}: {ask.map(docName).join(', ')}</span>
        <button className="btn-line ml-auto px-2.5 py-1 text-xs" onClick={() => { setText(draft()); setOpen(!open); }}>{open ? 'Close' : 'Remind student'}</button>
      </div>
      {open && (
        <div className="mt-2 space-y-2">
          <label className="block"><span className="sr-only">Reminder message</span>
            <textarea className="field text-xs" rows={8} value={text} onChange={(e) => setText(e.target.value)} /></label>
          <div className="flex flex-wrap gap-2">
            {phone
              ? <a className="btn-dark px-2.5 py-1 text-xs" href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" onClick={() => { record(); setOpen(false); }}>Send on WhatsApp</a>
              : <span className="text-xs text-slate-500">No mobile number on file.</span>}
            <button className="btn-line px-2.5 py-1 text-xs" onClick={() => { navigator.clipboard.writeText(text); record(); setOpen(false); }}>Copy message</button>
          </div>
          <p className="text-xs text-slate-500">You can change the text first. WhatsApp opens with the message ready; you press send. A line is saved in Notes.</p>
        </div>
      )}
    </div>
  );
}

function Now({ s, next, items, act, setTab }) {
  if (!next) return <p className="text-sm text-slate-500">Loading…</p>;
  if (s.stage === 'completed') return <p className="text-sm">Completed. Nothing left to do.</p>;
  const [help, proofTab] = HELP[s.stage];
  const canMove = next.missing.length === 0;
  const canConfirm = !canMove && ['documents', 'file_ready'].includes(s.stage) && next.missing_if_confirmed.length === 0;
  const stageItems = items.filter((i) => i.stage === s.stage);
  const done = (itemId) => s.student_checklist.some((c) => c.item_id === itemId && c.done);
  const move = (confirmed) => act(() => db.rpc('move_stage', { p_student: s.id, p_to: next.next, p_confirmed: confirmed }), `Moved to ${stageName(next.next)}.`);

  return (
    <div className="space-y-4">
      <div>
        <p className="label uppercase tracking-wide">Now: {stageName(s.stage)}</p>
        <p className="mt-1 text-sm text-slate-700">To move on: {help}</p>
      </div>

      {stageItems.length > 0 && (
        <ul className="space-y-1.5">
          {stageItems.map((i) => (
            <li key={i.id}><label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4" checked={done(i.id)}
                onChange={(e) => act(() => db.from('student_checklist').upsert({ agency_id: s.agency_id, student_id: s.id, item_id: i.id, done: e.target.checked, done_at: e.target.checked ? new Date().toISOString() : null }, { onConflict: 'student_id,item_id' }))} />
              {i.label}</label></li>
          ))}
        </ul>
      )}

      {canMove ? <p className="flex items-center gap-2 text-sm text-teal-text"><Check size={16} aria-hidden="true" />Proof is in for this stage.</p> : (
        <div>
          <p className="text-sm font-medium">Still missing</p>
          <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">{next.missing.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button className="btn-dark" disabled={!canMove} onClick={() => move(false)}>Move to {stageName(next.next)}<ArrowRight size={15} aria-hidden="true" /></button>
        {canConfirm && <button className="btn-line" onClick={() => move(true)}>I checked the complete file: move to {stageName(next.next)}</button>}
        {proofTab && !canMove && <button className="btn-line" onClick={() => setTab(proofTab)}>Open {proofTab}</button>}
      </div>
      <p className="text-xs text-slate-500">Students only move to the next stage. No stage is skipped, and every move is recorded.</p>
    </div>
  );
}

const GROUPS = [
  ['Personal', [['Full name', 'full_name'], ['Surname', 'surname'], ['Given name', 'given_name'], ['Date of birth', 'date_of_birth'], ['Gender', 'gender'], ['Mobile', 'mobile'], ['Email', 'email'], ['Guardian WhatsApp', 'guardian_whatsapp'], ['District', 'district'], ['Address', 'address'], ['Father', 'father_name'], ['Father occupation', 'father_occupation'], ['Mother', 'mother_name']]],
  ['Passport', [['Passport number', 'passport_number'], ['Passport status', 'passport_status'], ['Passport expiry', 'passport_expiry']]],
  ['Education', [['Study status', 'study_status'], ['SSC year', 'ssc_year'], ['SSC GPA', 'ssc_gpa'], ['SSC group', 'ssc_group'], ['SSC school', 'ssc_school'], ['HSC year', 'hsc_year'], ['HSC GPA', 'hsc_gpa'], ['HSC group', 'hsc_group'], ['HSC college', 'hsc_college'], ['University', 'bachelor_university'], ['Subject', 'bachelor_subject'], ['Degree', 'bachelor_degree'], ['CGPA', 'bachelor_cgpa']]],
  ['Study plan', [['Program', 'program'], ['Intake', 'intake'], ['Field', 'field'], ['Preferred university', 'preferred_university'], ['Final university', 'final_university'], ['Korean level', 'korean_level'], ['English test (as written)', 'english_test_raw'], ['English test type', 'english_test_type'], ['English test score', 'english_test_score']]],
  ['Background', [['Applied to Korea before', 'applied_korea_before'], ['Visa rejection history', 'visa_rejection_history'], ['Sponsor', 'sponsor_relation'], ['Sponsor occupation', 'sponsor_occupation'], ['Bank solvency', 'bank_solvency'], ['How they heard', 'source'], ['Applied on', 'applied_on']]]
];
function Details({ s }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {GROUPS.map(([g, fields]) => (
        <div key={g}>
          <h3 className="label uppercase tracking-wide">{g}</h3>
          <dl className="mt-2 divide-y divide-line text-sm">
            {fields.map(([l, k]) => (
              <div key={k} className="grid grid-cols-[9rem_1fr] gap-2 py-1.5"><dt className="text-slate-500">{l}</dt><dd className="break-words">{dash(s[k])}</dd></div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

const STATUS_CHIP = { approved: 'bg-teal-wash text-teal-text', rejected: 'bg-rose-wash text-rose-text', missing: 'bg-slate-100 text-slate-500', resubmitted: 'bg-gold-wash text-gold-deep', checking: 'bg-gold-wash text-gold-deep', waiting_staff: 'bg-gold-wash text-gold-deep' };

// The tab opens on the click itself (so browsers don't block it as a pop-up), then loads a 2-minute link.
async function openFile(path) {
  const w = window.open('', '_blank');
  const { data, error } = await db.storage.from('student-files').createSignedUrl(path, 120);
  if (error) { w?.close(); return error; }
  if (w) { w.opener = null; w.location.href = data.signedUrl; } else window.location.href = data.signedUrl;
  return null;
}

function Documents({ s, act }) {
  const [type, setType] = useState('passport');
  const [required, setRequired] = useState(false);
  const order = { rejected: 0, missing: 1, resubmitted: 2, checking: 3, waiting_staff: 3, approved: 4 };
  const docs = [...s.documents].sort((a, b) => (order[a.status] ?? 5) - (order[b.status] ?? 5));
  const addable = DOC_TYPES.filter((t) => t === 'other' || !s.documents.some((d) => d.doc_type === t));
  const upload = (d) => async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const key = `${s.id}/${Date.now()}_${f.name.replace(/[^\w.\-]+/g, '_')}`;
    await act(async () => {
      const up = await db.storage.from('student-files').upload(key, f, { contentType: f.type || undefined });
      if (up.error) return up;
      return db.from('documents').update({ storage_path: key, status: 'checking', uploaded_at: new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }).eq('id', d.id);
    }, 'File uploaded. Status set to Checking.');
    e.target.value = '';
  };
  const counts = docs.reduce((m, d) => ((m[d.status] = (m[d.status] || 0) + 1), m), {});
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        {Object.entries(counts).map(([k, n]) => `${n} ${nice(k).toLowerCase()}`).join(' · ') || 'No documents yet.'}
        {s.hangeul_record?.list?.docs && <> · On Hangeul: {s.hangeul_record.list.docs}</>}
      </p>
      <ul className="divide-y divide-line">
        {docs.map((d) => (
          <li key={d.id} className="py-2.5 text-sm">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="min-w-[11rem] font-medium">{docName(d)}</span>
              <span className={`chip ${STATUS_CHIP[d.status] || STATUS_CHIP.checking}`}>{nice(d.status)}</span>
              {d.uploaded_at && <span className="text-xs text-slate-500">{d.uploaded_at}</span>}
              {d.required && <span className="chip bg-slate-100 text-slate-600">Required</span>}
              <span className="ml-auto flex flex-wrap items-center gap-2">
                {d.storage_path
                  ? <button type="button" className="btn-line px-2.5 py-1 text-xs" onClick={async () => { const err = await openFile(d.storage_path); if (err) act(async () => ({ error: err })); }}>Open file</button>
                  : d.hangeul_file ? <span className="text-xs text-slate-400">File not copied yet</span> : null}
                <label className="btn-line cursor-pointer px-2.5 py-1 text-xs">Upload<input type="file" className="sr-only" onChange={upload(d)} /></label>
                <label><span className="sr-only">Status of {docName(d)}</span>
                  <select className="field w-36 py-1 text-xs" value={d.status} onChange={(e) => { const status = e.target.value; let reason; if (status === 'rejected') { reason = window.prompt('Why is it rejected? The student sees this.', d.reason || ''); if (!reason?.trim()) return; } act(() => db.from('documents').update(status === 'rejected' ? { status, reason: reason.trim() } : { status }).eq('id', d.id), 'Document updated.'); }}>
                    {DOC_STATUS.map((o) => <option key={o} value={o}>{nice(o)}</option>)}</select></label>
              </span>
            </div>
            {d.reason && <p className="mt-1 text-xs text-rose-text">Rejected: {d.reason}</p>}
            {d.previous_reason && <p className="mt-1 text-xs text-slate-500">Was rejected before: {d.previous_reason}</p>}
          </li>
        ))}
      </ul>
      {addable.length > 0 && <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); const t = addable.includes(type) ? type : addable[0]; act(() => db.from('documents').insert({ agency_id: s.agency_id, student_id: s.id, doc_type: t, label: DOC_LABEL[t], required, status: 'missing' }), 'Document added. Upload its file from the list.'); }}>
        <label className="block"><span className="label">Add document</span>
          <select className="field mt-1 w-56" value={addable.includes(type) ? type : addable[0]} onChange={(e) => setType(e.target.value)}>{addable.map((t) => <option key={t} value={t}>{DOC_LABEL[t]}</option>)}</select></label>
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} />Required</label>
        <button className="btn-line">Add</button>
      </form>}
    </div>
  );
}

// Files staff send to this student (COA, invoice, SWIFT copy, admission letter…). The student opens them in
// their portal. Sending a COA, invoice, SWIFT copy or admission letter also ticks its Offer & tuition item.
function SendFiles({ s, act }) {
  const [kind, setKind] = useState('swift');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const list = [...(s.sent_files || [])].sort((a, b) => b.sent_at.localeCompare(a.sent_at));
  const send = async (e) => {
    e.preventDefault(); if (!file) return;
    setBusy(true);
    await act(async () => {
      const key = `${s.id}/sent/${Date.now()}_${file.name.replace(/[^\w.\-]+/g, '_')}`;
      const up = await db.storage.from('student-files').upload(key, file, { contentType: file.type || undefined });
      if (up.error) return up;
      return db.from('sent_files').insert({ agency_id: s.agency_id, student_id: s.id, kind, title: title.trim() || null, storage_path: key, file_name: file.name });
    }, `Sent to ${s.full_name}. They see it in their portal.`);
    setBusy(false); setTitle(''); setFile(null); e.target.reset();
  };
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">Files you send here go only to {s.full_name}. {s.user_id ? 'They open them in their portal.' : 'They have no portal login yet, so they cannot see them until they get one.'}</p>
      <form className="flex flex-wrap items-end gap-2" onSubmit={send}>
        <label className="block"><span className="label">What is it</span>
          <select className="field mt-1 w-48" value={kind} onChange={(e) => setKind(e.target.value)}>{Object.entries(SENT_KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="block"><span className="label">Note for the student (optional)</span>
          <input className="field mt-1 w-64" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Jungwon University COA" /></label>
        <label className="block"><span className="label">File</span>
          <input type="file" required className="field mt-1 w-64 py-1.5 text-xs" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} /></label>
        <button className="btn-dark" disabled={busy || !file}>{busy ? 'Sending…' : 'Send to student'}</button>
      </form>
      {list.length === 0 ? <p className="text-sm text-slate-500">Nothing sent yet.</p> : (
        <ul className="divide-y divide-line">
          {list.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
              <span className="min-w-[11rem] font-medium">{SENT_KINDS[f.kind] || f.kind}</span>
              <span className="text-slate-600">{f.title || f.file_name}</span>
              <span className="text-xs text-slate-500">{when(f.sent_at)}{f.by?.full_name ? ` · ${f.by.full_name}` : ''}</span>
              <span className={`chip ${f.seen_at ? 'bg-teal-wash text-teal-text' : 'bg-slate-100 text-slate-600'}`}>{f.seen_at ? `Opened ${when(f.seen_at)}` : 'Not opened yet'}</span>
              <span className="ml-auto flex gap-2">
                <button type="button" className="btn-line px-2.5 py-1 text-xs" onClick={async () => { const err = await openFile(f.storage_path); if (err) act(async () => ({ error: err })); }}>Open file</button>
                <button type="button" className="btn-line px-2.5 py-1 text-xs" onClick={() => { if (window.confirm('Take this file back? The student will no longer see it.')) act(() => db.from('sent_files').delete().eq('id', f.id), 'File taken back.'); }}>Take back</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Applications({ s, act }) {
  const [uni, setUni] = useState('');
  const add = async (e) => {
    e.preventDefault();
    const name = uni.trim(); if (!name) return;
    await act(async () => {
      let { data: u } = await db.from('universities').select('id').ilike('name', name).maybeSingle();
      if (!u) { const r = await db.from('universities').insert({ agency_id: s.agency_id, name }).select('id').single(); if (r.error) return r; u = r.data; }
      return db.from('applications').insert({ agency_id: s.agency_id, student_id: s.id, university_id: u.id, program: s.program, status: 'applied' });
    }, 'Application added.');
    setUni('');
  };
  return (
    <div className="space-y-4">
      <ul className="divide-y divide-line">
        {s.applications.length === 0 && <li className="py-2 text-sm text-slate-500">No applications yet.</li>}
        {s.applications.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
            <span className="font-medium">{a.university?.name}</span><span className="text-slate-500">{a.program}</span>
            <label className="ml-auto"><span className="sr-only">Status at {a.university?.name}</span>
              <select className="field w-36 py-1" value={a.status} onChange={(e) => act(() => db.from('applications').update({ status: e.target.value }).eq('id', a.id), 'Application updated.')}>
                {['pending', 'applied', 'accepted', 'rejected'].map((o) => <option key={o} value={o}>{nice(o)}</option>)}</select></label>
          </li>
        ))}
      </ul>
      <form className="flex flex-wrap items-end gap-2" onSubmit={add}>
        <label className="block grow sm:grow-0"><span className="label">Apply to a university</span>
          <input className="field mt-1 sm:w-72" value={uni} onChange={(e) => setUni(e.target.value)} placeholder="University name" /></label>
        <button className="btn-line">Add</button>
      </form>
    </div>
  );
}

function Payments({ s, me, act }) {
  const verify = (p) => act(() => db.from('payments').update({ status: 'verified', verified_by: me.full_name, verified_by_staff: me.id, verified_at: new Date().toISOString().slice(0, 10) }).eq('id', p.id), 'Payment verified.');
  return (
    <ul className="divide-y divide-line">
      {s.payments.length === 0 && <li className="py-2 text-sm text-slate-500">No payments recorded.</li>}
      {s.payments.map((p) => (
        <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-sm">
          <span className="font-medium tabular-nums">{taka(p.amount)}</span>
          <span className="text-slate-500">{p.method || 'Method not recorded'}</span>
          <span className={`chip ${p.status === 'verified' ? 'bg-teal-wash text-teal-text' : p.status === 'rejected' ? 'bg-rose-wash text-rose-text' : 'bg-gold-wash text-gold-deep'}`}>{nice(p.status)}</span>
          {p.verified_by && <span className="text-slate-500">by {p.verified_by}</span>}
          {p.hangeul_verified_by && <span className="text-xs text-slate-400">(on Hangeul: {p.hangeul_verified_by})</span>}
          {p.status !== 'verified' && ['owner', 'accounts'].includes(me.role) && <button className="btn-line ml-auto px-2.5 py-1 text-xs" onClick={() => verify(p)}>Verify</button>}
        </li>
      ))}
    </ul>
  );
}

function Visa({ s, visa, act }) {
  const [f, setF] = useState({ vin_status: visa?.vin_status || 'Not Started', embassy_date: visa?.embassy_date || '', result: visa?.result || 'pending' });
  const save = (e) => { e.preventDefault(); act(() => db.from('visa_cases').upsert({ agency_id: s.agency_id, student_id: s.id, vin_status: f.vin_status, embassy_date: f.embassy_date || null, result: f.result }, { onConflict: 'student_id' }), 'Visa details saved.'); };
  return (
    <form className="grid max-w-xl gap-3 sm:grid-cols-3" onSubmit={save}>
      <label className="block"><span className="label">VIN status</span>
        <select className="field mt-1" value={f.vin_status} onChange={(e) => setF({ ...f, vin_status: e.target.value })}>
          {['Not Started', 'Pending', 'Applied', 'Submitted', 'Under Review', 'Issued', 'Rejected', 'Not Required'].map((o) => <option key={o}>{o}</option>)}</select></label>
      <label className="block"><span className="label">Submission date</span>
        <input type="date" className="field mt-1" value={f.embassy_date} onChange={(e) => setF({ ...f, embassy_date: e.target.value })} /></label>
      <label className="block"><span className="label">Visa result</span>
        <select className="field mt-1" value={f.result} onChange={(e) => setF({ ...f, result: e.target.value })}>
          {['pending', 'granted', 'refused'].map((o) => <option key={o} value={o}>{nice(o)}</option>)}</select></label>
      <div className="sm:col-span-3"><button className="btn-dark">Save</button></div>
    </form>
  );
}

function History({ s }) {
  const ev = [...s.stage_events].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return (
    <ol className="space-y-2 text-sm">
      {ev.map((e) => (
        <li key={e.id} className="flex flex-wrap gap-x-2">
          <span className="text-slate-500">{when(e.created_at)}</span>
          <span>{e.reason === 'import' ? `Imported at ${stageName(e.to_stage)} (from Hangeul's portal, by proof)` : `${stageName(e.from_stage)} → ${stageName(e.to_stage)}`}</span>
          {e.by?.full_name && <span className="text-slate-500">by {e.by.full_name}</span>}
        </li>
      ))}
    </ol>
  );
}

function Notes({ s, act }) {
  const [body, setBody] = useState('');
  const notes = [...s.notes].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); if (!body.trim()) return; act(() => db.from('notes').insert({ agency_id: s.agency_id, student_id: s.id, body: body.trim() }), 'Note saved.'); setBody(''); }}>
        <label className="block"><span className="label">Add a note</span>
          <textarea className="field mt-1" rows={3} value={body} onChange={(e) => setBody(e.target.value)} /></label>
        <button className="btn-dark mt-2">Save note</button>
      </form>
      <ul className="space-y-3">
        {notes.map((n) => <li key={n.id} className="text-sm"><p className="whitespace-pre-wrap">{n.body}</p><p className="text-xs text-slate-500">{n.by?.full_name || 'Staff'} · {when(n.created_at)}</p></li>)}
      </ul>
    </div>
  );
}

function HangeulRecord({ s }) {
  const r = s.hangeul_record || {};
  const block = (title, obj) => obj && (
    <div>
      <h3 className="label uppercase tracking-wide">{title}</h3>
      <dl className="mt-2 divide-y divide-line text-sm">
        {Object.entries(obj).map(([k, v]) => (
          <div key={k} className="grid grid-cols-[11rem_1fr] gap-2 py-1.5"><dt className="text-slate-500">{k}</dt><dd className="break-words">{typeof v === 'object' ? JSON.stringify(v) : dash(v)}</dd></div>
        ))}
      </dl>
    </div>
  );
  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500">Exactly as Hangeul's portal had it on import. Hangeul's stage was "{r.list?.stage || '—'}". ASTRON's stage comes from the proof.</p>
      <div className="grid gap-6 md:grid-cols-2">{block('Full Details', r.detail)}{block('Export', r.export)}</div>
    </div>
  );
}
