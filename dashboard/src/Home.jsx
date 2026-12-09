import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CalendarDays, ChevronDown } from 'lucide-react';
import { db, STAGES, STUDENT_LIST, stageName, flagName, taka, say, docName } from './lib.js';
import { loadCalendar, ItemRow, isLate, today, addDays } from './Calendar.jsx';

// Reminders: what is late, due today and due in the next 7 days, for this person (the owner sees everyone's).
function Reminders({ me }) {
  const [items, setItems] = useState(null);
  const load = () => loadCalendar().then((r) => setItems(r.items));
  useEffect(() => { load(); }, []);
  if (!items) return null;
  const t = today();
  const late = items.filter(isLate);
  const now = items.filter((it) => it.date === t);
  const soon = items.filter((it) => it.date > t && it.date <= addDays(t, 7));
  const show = [...late, ...now, ...soon].slice(0, 8);
  const more = late.length + now.length + soon.length - show.length;
  return (
    <section className="card p-5" aria-labelledby="rem-h">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id="rem-h" className="flex items-center gap-2 text-base font-semibold"><CalendarDays size={16} aria-hidden="true" />Reminders</h2>
        <span className={`chip ${late.length ? 'bg-rose-wash text-rose-text' : 'bg-slate-100 text-slate-500'}`}>{late.length} late</span>
        <span className="chip bg-gold-wash text-gold-deep">{now.length} today</span>
        <span className="chip bg-slate-100 text-slate-600">{soon.length} next 7 days</span>
        <a href="#/calendar" className="ml-auto text-sm font-medium text-cobalt hover:underline">Open calendar</a>
      </div>
      {show.length === 0 ? <p className="mt-3 text-sm text-slate-500">Nothing late, today or this week.</p>
        : <ul className="mt-1 divide-y divide-line">{show.map((it) => <ItemRow key={it.key} it={it} me={me} onChange={load} />)}</ul>}
      {more > 0 && <a href="#/calendar" className="mt-2 inline-block text-sm text-slate-500 hover:underline">+{more} more in the calendar</a>}
    </section>
  );
}

const TO_CHECK = ['checking', 'resubmitted', 'waiting_staff'];
const DAY = 86400000;
// Documents every student needs (same list as core_doc_types() in the database). The others (death certificates, trade licence, tax papers…) depend on the family.
const CORE_LABEL = { passport: 'Passport', picture: 'Photo', academic_cert: 'Academic certificates', birth_cert: 'Birth certificate', student_nid: 'Student NID', family_cert: 'Family certificate', bank_statement: 'Bank statement', personal_statement: 'Personal statement', recommendation: 'Recommendation' };
const CORE_DOCS = ['passport', 'picture', 'academic_cert', 'birth_cert', 'student_nid', 'family_cert', 'bank_statement', 'personal_statement', 'recommendation'];
// Stages where a missing document or a short passport can still hurt the application.
const OPEN_STAGES = ['lead', 'enrolled', 'documents', 'file_ready', 'applied', 'offer_tuition', 'vin', 'visa_filed'];
const PASSPORT_MONTHS = 6; // the passport must stay valid this many months after the intake starts
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const ymd = (d) => d.toISOString().slice(0, 10);
const nice = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
// "MARCH 2027" -> the last day the passport may expire on: 2027-09-01.
function passportCutoff(intake) {
  const m = /([A-Za-z]{3})[A-Za-z]*\s+(\d{4})/.exec(intake || '');
  const mi = m ? MONTHS.indexOf(m[1].toUpperCase()) : -1;
  return mi < 0 ? null : ymd(new Date(Date.UTC(Number(m[2]), mi + PASSPORT_MONTHS, 1)));
}
const daysAgo = (t) => Math.floor((Date.now() - new Date(t)) / DAY);

function Tile({ label, value, sub, href, tone }) {
  const body = (
    <>
      <p className="label">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tabular-nums ${tone || ''}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
    </>
  );
  return href ? <a href={href} className="card block p-4 hover:border-slate-300">{body}</a> : <div className="card p-4">{body}</div>;
}

// One kind of problem and the students it affects. Click to open the list.
function Attention({ title, rows, tone, note }) {
  const [open, setOpen] = useState(false);
  if (rows.length === 0) return null;
  return (
    <li className="py-2.5">
      <button className="flex w-full items-center gap-2 text-left text-sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className={`chip tabular-nums ${tone}`}>{rows.length}</span>
        <span className="flex-1 font-medium">{title}</span>
        <ChevronDown size={16} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {note && <p className="mt-0.5 text-xs text-slate-500">{note}</p>}
      {open && (
        <ul className="mt-2 space-y-1 pl-2">
          {rows.map((r) => (
            <li key={r.key} className="text-sm">
              {r.href ? <a href={r.href} className="font-medium text-cobalt hover:underline">{r.name}</a> : <span className="font-medium">{r.name}</span>}
              {r.detail && <span className="text-slate-500"> · {r.detail}</span>}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function Home({ me }) {
  const [students, setStudents] = useState(null);
  const [docs, setDocs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [late, setLate] = useState([]);
  const [staff, setStaff] = useState([]);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const staffView = ['owner', 'consultant'].includes(me.role);

  useEffect(() => {
    db.from('students').select(STUDENT_LIST).order('hangeul_student_id').then(({ data, error: e }) => (e ? setError(say(e)) : setStudents(data)));
    db.from('stage_events').select('id, from_stage, to_stage, reason, created_at, student:students(id, full_name)')
      .neq('reason', 'import').order('created_at', { ascending: false }).limit(8).then(({ data }) => setEvents(data || []));
    if (!staffView) return;
    db.from('documents').select('student_id, doc_type, label, status, reason, storage_path, reviewed_at, updated_at').then(({ data }) => setDocs(data || []));
    db.from('consult_requests').select('id, full_name, status, consultant_id, created_at').eq('status', 'new').then(({ data }) => setRequests(data || []));
    db.from('deadlines').select('id, assigned_to').is('done_at', null).lt('due_on', today()).then(({ data }) => setLate(data || []));
    if (me.role === 'owner') db.from('staff').select('id, full_name, active').eq('role', 'consultant').order('full_name').then(({ data }) => setStaff(data || []));
  }, [staffView, me.role]);

  const view = useMemo(() => {
    if (!students) return null;
    const byId = Object.fromEntries(students.map((s) => [s.id, s]));
    const docsOf = (pred) => Object.entries(docs.filter(pred).reduce((m, d) => { (m[d.student_id] ||= []).push(d); return m; }, {}))
      .filter(([id]) => byId[id])
      .map(([id, list]) => ({ key: id, name: byId[id].full_name, href: `#/student/${id}`, n: list.length, list, consultant: byId[id].consultant?.id }));
    const apps = students.flatMap((s) => s.applications);
    const unis = Object.values(apps.reduce((m, a) => {
      const k = a.university?.name || 'Unknown';
      m[k] ||= { name: k, applied: 0, accepted: 0, rejected: 0, total: 0 };
      if (a.status in m[k]) m[k][a.status]++;
      m[k].total++;
      return m;
    }, {})).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
    return {
      toCheck: docsOf((d) => TO_CHECK.includes(d.status)),
      rejected: docsOf((d) => d.status === 'rejected')
        .map((r) => ({ ...r, days: Math.max(...r.list.map((d) => daysAgo(d.reviewed_at || d.updated_at))) }))
        .sort((a, b) => b.days - a.days),
      // A key document counts as missing when no row of that type has a file (or there is no row at all).
      noFile: students.filter((s) => OPEN_STAGES.includes(s.stage)).map((s) => {
        const have = new Set(docs.filter((d) => d.student_id === s.id && d.storage_path).map((d) => d.doc_type));
        const list = CORE_DOCS.filter((t) => !have.has(t));
        return { key: s.id, name: s.full_name, href: `#/student/${s.id}`, n: list.length, list: list.map((t) => ({ doc_type: t, label: CORE_LABEL[t] })) };
      }).filter((r) => r.n > 0),
      passportShort: students.filter((s) => OPEN_STAGES.includes(s.stage) && s.passport_expiry)
        .map((s) => ({ s, cut: passportCutoff(s.intake) }))
        .filter(({ s, cut }) => s.passport_expiry < ymd(new Date()) || (cut && s.passport_expiry < cut))
        .sort((a, b) => a.s.passport_expiry.localeCompare(b.s.passport_expiry))
        .map(({ s, cut }) => ({ key: s.id, name: s.full_name, href: `#/student/${s.id}`,
          detail: s.passport_expiry < ymd(new Date()) ? `expired ${nice(s.passport_expiry)}` : `expires ${nice(s.passport_expiry)}, needs to last until ${nice(cut)}` })),
      passportUnknown: students.filter((s) => OPEN_STAGES.includes(s.stage) && !s.passport_expiry),
      missing: docsOf((d) => d.status === 'missing'),
      pendingPay: students.filter((s) => s.payments.some((p) => p.status === 'pending')),
      noPay: students.filter((s) => s.payments.length === 0),
      flags: students.flatMap((s) => s.flags.filter((f) => !f.closed_at).map((f) => ({
        key: f.id, name: s.full_name, href: `#/student/${s.id}`, detail: `${flagName(f.kind)}${f.note ? ` · ${f.note.replace(/^import:\s*/, '')}` : ''}` }))),
      oldNew: requests.filter((r) => Date.now() - new Date(r.created_at) > DAY),
      noConsultant: students.filter((s) => !s.consultant),
      apps, unis,
    };
  }, [students, docs, requests]);

  if (error) return <p role="alert" className="text-sm text-rose-text">{error}</p>;
  if (!students || !view) return <p className="text-sm text-slate-500">Loading…</p>;

  const count = (k) => students.filter((s) => s.stage === k).length;
  const verifiers = Object.entries(students.flatMap((s) => s.payments).filter((p) => p.status === 'verified')
    .reduce((m, p) => { const k = p.verified_by || 'Not recorded'; m[k] = m[k] || { n: 0, sum: 0 }; m[k].n++; m[k].sum += Number(p.amount || 0); return m; }, {}));
  const phases = [...new Set(STAGES.map((s) => s.phase))];
  const max = Math.max(1, ...STAGES.map((s) => count(s.key)));
  const offers = view.apps.filter((a) => a.status === 'accepted').length;
  const docCount = (list) => list.reduce((n, r) => n + r.n, 0);
  const attention = view.flags.length + view.toCheck.length + view.rejected.length + view.noFile.length + view.passportShort.length + view.passportUnknown.length + view.pendingPay.length + view.oldNew.length + view.noConsultant.length;
  const th = 'py-1 text-right font-medium';
  const td = 'py-1.5 text-right tabular-nums';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Good to see you, {me.full_name}</h1>
        <p className="mt-1 text-sm text-slate-500">{students.length} students{me.role === 'consultant' ? ' of yours' : ''}. Each moves one stage at a time, only when that stage's proof is in.</p>
      </div>

      {staffView && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Tile label="Students" value={students.length} sub={`${count('documents') + count('file_ready')} still on their file`} href="#/students" />
          <Tile label="Documents to check" value={docCount(view.toCheck)} sub={`${view.toCheck.length} students`} tone={view.toCheck.length ? 'text-gold-deep' : ''} href="#/review" />
          <Tile label="Documents missing" value={docCount(view.missing)} sub={`${view.missing.length} students`} />
          <Tile label="Offers" value={offers} sub={`of ${view.apps.length} applications`} tone="text-teal-text" />
          <Tile label="Payments pending" value={view.pendingPay.length} sub={`${view.noPay.length} with no payment`} />
          <Tile label="Requests waiting" value={requests.length} sub={view.oldNew.length ? `${view.oldNew.length} over 24 hours` : 'none over 24 hours'} href="#/requests" tone={view.oldNew.length ? 'text-rose-text' : ''} />
        </div>
      )}

      {staffView && <Reminders me={me} />}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5" aria-labelledby="att-h">
          <h2 id="att-h" className="flex items-center gap-2 text-base font-semibold"><AlertTriangle size={16} className="text-gold-deep" aria-hidden="true" />Needs attention</h2>
          {attention === 0 ? <p className="mt-3 text-sm text-slate-500">Nothing needs attention.</p> : (
            <ul className="mt-1 divide-y divide-line">
              <Attention title="Requests not answered for over 24 hours" tone="bg-rose-wash text-rose-text"
                rows={view.oldNew.map((r) => ({ key: r.id, name: r.full_name, href: '#/requests', detail: new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }))} />
              <Attention title="Passport runs out too early" tone="bg-rose-wash text-rose-text"
                note={`It has to stay valid ${PASSPORT_MONTHS} months after the intake starts. The student needs to renew it.`} rows={view.passportShort} />
              <Attention title="Documents waiting for a staff check" tone="bg-gold-wash text-gold-deep" note="Uploaded or re-uploaded. Check them on the Review page."
                rows={view.toCheck.map((r) => ({ ...r, detail: r.list.map(docName).join(', ') }))} />
              <Attention title="Rejected documents, waiting on the student" tone="bg-rose-wash text-rose-text"
                note={view.rejected.some((r) => r.days >= 3) ? `${view.rejected.filter((r) => r.days >= 3).length} rejected 3 or more days ago and still not re-uploaded. Remind them.` : null}
                rows={view.rejected.map((r) => ({ ...r, detail: `${r.list.map((d) => `${docName(d)}${d.reason ? ` (${d.reason})` : ''}`).join(', ')} · ${r.days === 0 ? 'today' : `${r.days} day${r.days === 1 ? '' : 's'} ago`}` }))} />
              <Attention title="Key documents with no file yet" tone="bg-gold-wash text-gold-deep" note="Passport, photo, certificates, NID, family and bank papers, statement and recommendation."
                rows={view.noFile.map((r) => ({ ...r, detail: r.list.map(docName).join(', ') }))} />
              <Attention title="No passport expiry date recorded" tone="bg-slate-100 text-slate-700" note="Add it in the student's file so ASTRON can warn you in time."
                rows={view.passportUnknown.map((s) => ({ key: s.id, name: s.full_name, href: `#/student/${s.id}` }))} />
              <Attention title="Open flags" tone="bg-gold-wash text-gold-deep" rows={view.flags} />
              <Attention title="Payments not yet verified" tone="bg-slate-100 text-slate-700" rows={view.pendingPay.map((s) => ({ key: s.id, name: s.full_name, href: `#/student/${s.id}` }))} />
              <Attention title="Students with no consultant" tone="bg-slate-100 text-slate-700" rows={view.noConsultant.map((s) => ({ key: s.id, name: s.full_name, href: `#/student/${s.id}` }))} />
            </ul>
          )}
        </section>

        <section className="card p-5" aria-labelledby="stages-h">
          <h2 id="stages-h" className="text-base font-semibold">Pipeline</h2>
          <div className="mt-3 space-y-3">
            {phases.map((ph) => (
              <div key={ph}>
                <p className="label uppercase tracking-wide">{ph}</p>
                <ul className="mt-1 space-y-0.5">
                  {STAGES.filter((s) => s.phase === ph).map((s) => (
                    <li key={s.key}>
                      <a href={`#/students?stage=${s.key}`} onClick={() => sessionStorage.setItem('stage', s.key)}
                        className="grid grid-cols-[9rem_1fr_2rem] items-center gap-3 rounded-lg px-2 py-1 text-sm hover:bg-slate-100">
                        <span className="truncate text-slate-700">{s.order}. {s.name}</span>
                        <span className="h-2 rounded-full bg-slate-100" aria-hidden="true"><span className="block h-2 rounded-full bg-ink" style={{ width: `${(count(s.key) / max) * 100}%` }} /></span>
                        <span className={`text-right font-semibold tabular-nums ${count(s.key) ? 'text-ink' : 'text-slate-300'}`}>{count(s.key)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      {staffView && (
        <section className="card p-5" aria-labelledby="uni-h">
          <h2 id="uni-h" className="text-base font-semibold">Applications by university</h2>
          {view.unis.length === 0 ? <p className="mt-3 text-sm text-slate-500">No applications yet.</p> : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[30rem] text-sm">
                <thead><tr className="text-left text-slate-500"><th className="py-1 font-medium">University</th><th className={th}>Applied</th><th className={th}>Offer</th><th className={th}>Rejected</th><th className={th}>Other</th><th className={th}>Total</th></tr></thead>
                <tbody>{view.unis.map((u) => (
                  <tr key={u.name} className="border-t border-line">
                    <td className="py-1.5">{u.name}</td>
                    <td className={td}>{u.applied || '—'}</td>
                    <td className={`${td} font-medium text-teal-text`}>{u.accepted || '—'}</td>
                    <td className={`${td} text-rose-text`}>{u.rejected || '—'}</td>
                    <td className={`${td} text-slate-500`}>{u.total - u.applied - u.accepted - u.rejected || '—'}</td>
                    <td className={`${td} font-semibold`}>{u.total}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {me.role === 'owner' && staff.length > 0 && (
        <section className="card p-5" aria-labelledby="team-h">
          <h2 id="team-h" className="text-base font-semibold">Consultants</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-sm">
              <thead><tr className="text-left text-slate-500"><th className="py-1 font-medium">Name</th><th className={th}>Students</th><th className={th}>Docs to check</th><th className={th}>Rejected docs</th><th className={th}>Late deadlines</th><th className={th}>Requests waiting</th></tr></thead>
              <tbody>{staff.map((c) => {
                const mine = (list) => list.filter((r) => r.consultant === c.id).length;
                const lateN = late.filter((d) => d.assigned_to === c.id).length;
                return (
                  <tr key={c.id} className="border-t border-line">
                    <td className="py-1.5">{c.full_name}{!c.active && <span className="text-xs text-slate-400"> (off)</span>}</td>
                    <td className={td}>{students.filter((s) => s.consultant?.id === c.id).length}</td>
                    <td className={td}>{mine(view.toCheck) || '—'}</td>
                    <td className={td}>{mine(view.rejected) || '—'}</td>
                    <td className={`${td} ${lateN ? 'font-semibold text-rose-text' : ''}`}>{lateN || '—'}</td>
                    <td className={td}>{requests.filter((r) => r.consultant_id === c.id).length || '—'}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5" aria-labelledby="pay-h">
          <h2 id="pay-h" className="text-base font-semibold">Payments verified</h2>
          <table className="mt-3 w-full text-sm">
            <thead><tr className="text-left text-slate-500"><th className="py-1 font-medium">By</th><th className={th}>Students</th><th className={th}>Amount</th></tr></thead>
            <tbody>{verifiers.map(([who, v]) => (
              <tr key={who} className="border-t border-line"><td className="py-1.5">{who}</td><td className={td}>{v.n}</td><td className={td}>{taka(v.sum)}</td></tr>
            ))}</tbody>
          </table>
        </section>

        <section className="card p-5" aria-labelledby="moves-h">
          <h2 id="moves-h" className="text-base font-semibold">Latest stage moves</h2>
          {events.length === 0 ? <p className="mt-3 text-sm text-slate-500">No moves since the import.</p> : (
            <ul className="mt-3 space-y-2 text-sm">
              {events.map((e) => (
                <li key={e.id}><a href={`#/student/${e.student?.id}`} className="font-medium hover:underline">{e.student?.full_name}</a>
                  <span className="text-slate-500"> · {stageName(e.from_stage)} → {stageName(e.to_stage)} · {new Date(e.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
