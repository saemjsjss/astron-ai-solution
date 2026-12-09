import { useCallback, useEffect, useMemo, useState } from 'react';
import { db, say, stageName } from './lib.js';

// Owner only: who did what and when. Built from activity_log (every change, with old and new values)
// and view_log (who opened a student's details or passport). Row security returns nothing to anyone else.

const PAGE = 300;
const RANGES = [['1', 'Today'], ['7', 'Last 7 days'], ['30', 'Last 30 days'], ['all', 'Everything']];
const AREAS = [
  ['documents', 'Documents'], ['students,stage_events,student_checklist', 'Students and stages'], ['payments', 'Payments'],
  ['consult_requests', 'Requests'], ['deadlines,admission_windows', 'Calendar'], ['applications,visa_cases', 'Applications and visa'],
  ['flags,notes', 'Flags and notes'], ['staff', 'Staff'], ['views', 'Opened details or passport'],
];
const TABLE = { documents: 'document', students: 'student', stage_events: 'stage', student_checklist: 'checklist item', payments: 'payment', consult_requests: 'request',
  deadlines: 'deadline', admission_windows: 'admission window', applications: 'application', visa_cases: 'visa record', flags: 'flag', notes: 'note', staff: 'staff member' };
const nice = (s) => String(s ?? '').replace(/_/g, ' ');
const clean = (s) => nice(s).replace(/\s*\(PLACEHOLDER.*$/, '').replace(/\s+(Resubmitted|Uploaded|Checking|Approved|Rejected)$/i, '');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const short = (v, nameOf) => { if (typeof v === 'string' && UUID.test(v) && nameOf(v)) return nameOf(v); if (typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v)) return new Date(v).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); const s = v == null || v === '' ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v); return s.length > 60 ? s.slice(0, 57) + '…' : s; };
const startOf = (days) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (Number(days) - 1)); return d.toISOString(); };
const dayLabel = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const timeLabel = (t) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

// One plain sentence for a log entry. Returns null for entries that repeat another one.
function describe(e, staffName) {
  const c = e.changes || {};
  const keys = Object.keys(c);
  const to = (k) => c[k]?.[1];
  const subj = clean(e.subject);
  const q = (what) => (subj ? `“${subj}”` : `a ${what}`);
  const fields = (ks) => ks.map(nice).join(', ');
  if (e.kind === 'view') return e.what === 'passport' ? 'opened the passport of' : 'opened the details of';
  switch (e.table_name) {
    case 'documents':
      if (e.action === 'INSERT') return `added the document ${subj ? `“${subj}”` : ''} for`;
      if (e.action === 'DELETE') return `deleted ${q('document')}${e.student_id ? ' of' : ''}`;
      if (c.status) {
        const s = to('status');
        if (s === 'approved') return `approved ${q('document')} of`;
        if (s === 'rejected') return `rejected ${q('document')}${to('reason') ? ` (“${to('reason')}”)` : ''} of`;
        if (['resubmitted', 'checking'].includes(s) && c.storage_path) return `uploaded ${q('document')} for`;
        return `set ${q('document')} to ${nice(s)} for`;
      }
      if (c.storage_path) return `uploaded a new file for ${q('document')} of`;
      return keys.length ? `changed ${fields(keys)} of ${q('document')} for` : `changed ${q('document')} of`;
    case 'students':
      if (e.action === 'INSERT') return 'added the student';
      if (e.action === 'DELETE') return `deleted the student ${subj}`;
      if (keys.length && keys.every((k) => /stage/.test(k))) return null;   // the stage entry says it
      if (c.consultant_id) return `gave ${to('consultant_id') ? staffName(to('consultant_id')) : 'nobody'} the student`;
      if (c.user_id) return to('user_id') ? 'made a portal login for' : 'removed the portal login of';
      return keys.length ? `edited ${fields(keys.filter((k) => !/stage/.test(k)))} of` : 'edited';
    case 'stage_events':
      return e.action === 'INSERT' ? `moved to ${stageName(e.subject)}:` : `changed stage history of`;
    case 'payments':
      if (c.status) return `${to('status') === 'verified' ? 'verified' : to('status') === 'rejected' ? 'rejected' : `set to ${nice(to('status'))}`} the ${subj || 'payment'} of`;
      if (e.action === 'INSERT') return `added a payment (${subj}) for`;
      return e.action === 'DELETE' ? 'deleted a payment of' : `changed ${fields(keys)} of a payment of`;
    case 'consult_requests':
      if (e.action === 'INSERT') return `received a consultation request from ${subj}`;
      if (c.status) return `marked the request of ${subj} as ${nice(to('status'))}`;
      if (c.consultant_id) return `gave the request of ${subj} to ${staffName(to('consultant_id')) || 'nobody'}`;
      if (c.remarks) return `wrote a remark on the request of ${subj}`;
      return `${e.action === 'DELETE' ? 'deleted' : 'changed'} the request of ${subj}`;
    case 'deadlines':
      if (e.action === 'INSERT') return `added the deadline “${subj}”${e.student_id ? ' for' : ''}`;
      if (e.action === 'DELETE') return `deleted ${q('deadline')}${e.student_id ? ' for' : ''}`;
      if (c.done_at) return `${to('done_at') ? 'ticked done' : 'reopened'} “${subj}”${e.student_id ? ' for' : ''}`;
      if (c.assigned_to) return `gave “${subj}” to ${staffName(to('assigned_to'))}`;
      return `changed the deadline “${subj}”`;
    case 'staff':
      if (e.action === 'INSERT') return `added ${subj} to the staff`;
      if (e.action === 'DELETE') return `removed ${subj} from the staff`;
      if (c.role) return `changed ${subj}'s role to ${nice(to('role'))}`;
      if (c.active) return `${to('active') ? 'turned on' : 'turned off'} ${subj}'s login`;
      return `changed ${fields(keys)} of ${subj}`;
    default: {
      const what = TABLE[e.table_name] || nice(e.table_name);
      const verb = e.action === 'INSERT' ? 'added' : e.action === 'DELETE' ? 'deleted' : 'changed';
      return `${verb} ${subj ? `the ${what} “${subj}”` : `a ${what}`}${keys.length && e.action === 'UPDATE' ? ` (${fields(keys)})` : ''}${e.student_id ? ' for' : ''}`;
    }
  }
}

export default function Activity() {
  const [rows, setRows] = useState(null);
  const [more, setMore] = useState(false);
  const [staff, setStaff] = useState([]);
  const [students, setStudents] = useState([]);
  const [range, setRange] = useState('7');
  const [who, setWho] = useState('');
  const [area, setArea] = useState('');
  const [student, setStudent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    db.from('staff').select('id, full_name, role').order('full_name').then(({ data }) => setStaff(data || []));
    db.from('students').select('id, full_name').order('full_name').then(({ data }) => setStudents(data || []));
  }, []);

  const load = useCallback(async (append) => {
    setError('');
    const offset = append ? (rows || []).filter((r) => r.kind !== 'view').length : 0;
    const tables = area && area !== 'views' ? area.split(',') : null;
    let q = db.from('activity_log').select('id, actor, actor_student, table_name, row_id, action, at, student_id, subject, changes').order('at', { ascending: false }).range(offset, offset + PAGE - 1);
    if (range !== 'all') q = q.gte('at', startOf(range));
    if (tables) q = q.in('table_name', tables);
    if (who === 'students') q = q.not('actor_student', 'is', null);
    else if (who === 'system') q = q.is('actor', null).is('actor_student', null);
    else if (who) q = q.eq('actor', who);
    if (student) q = q.eq('student_id', student);
    const wantLog = area !== 'views';
    const wantViews = !append && (!area || area === 'views') && who !== 'students' && who !== 'system';
    let v = db.from('view_log').select('id, actor, student_id, what, at').order('at', { ascending: false }).limit(PAGE);
    if (range !== 'all') v = v.gte('at', startOf(range));
    if (who) v = v.eq('actor', who);
    if (student) v = v.eq('student_id', student);
    const [a, b] = await Promise.all([wantLog ? q : { data: [] }, wantViews ? v : { data: [] }]);
    if (a.error || b.error) return setError(say(a.error || b.error));
    const got = [...(a.data || []), ...(b.data || []).map((x) => ({ ...x, kind: 'view' }))];
    setMore(wantLog && (a.data || []).length === PAGE);
    setRows((old) => [...(append ? old : []), ...got].sort((x, y) => (x.at < y.at ? 1 : -1)));
  }, [range, who, area, student, rows]);
  // Reload when a filter changes (not when rows change).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(false); }, [range, who, area, student]);

  const staffName = useCallback((id) => staff.find((s) => s.id === id)?.full_name || 'someone', [staff]);
  const studentName = (id) => students.find((s) => s.id === id)?.full_name;
  const nameOf = (id) => staff.find((s) => s.id === id)?.full_name || studentName(id);
  const days = useMemo(() => {
    const out = [];
    for (const r of rows || []) {
      const text = describe(r, staffName);
      if (!text) continue;
      const day = dayLabel(r.at);
      if (!out.length || out[out.length - 1].day !== day) out.push({ day, items: [] });
      const items = out[out.length - 1].items;
      const last = items[items.length - 1];
      // The same thing done again and again in a row (opening one file six times) shows once, ×6.
      if (last && !r.changes && !last.changes && last.text === text && last.actor === r.actor && last.student_id === r.student_id) { last.times = (last.times || 1) + 1; continue; }
      items.push({ ...r, text });
    }
    return out;
  }, [rows, staffName]);
  const count = days.reduce((n, d) => n + d.items.length, 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Activity</h1>
        <p className="text-sm text-slate-500">Who did what in ASTRON, newest first. Only you can see this page.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <label><span className="sr-only">When</span>
          <select className="field w-40 py-1.5 text-sm" value={range} onChange={(e) => setRange(e.target.value)}>
            {RANGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label><span className="sr-only">Who</span>
          <select className="field w-44 py-1.5 text-sm" value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">Everyone</option>
            {staff.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
            <option value="students">Students (portal)</option>
            <option value="system">System and imports</option></select></label>
        <label><span className="sr-only">What</span>
          <select className="field w-52 py-1.5 text-sm" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">Everything</option>
            {AREAS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label><span className="sr-only">Student</span>
          <select className="field w-56 py-1.5 text-sm" value={student} onChange={(e) => setStudent(e.target.value)}>
            <option value="">All students</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}</select></label>
      </div>

      {error && <p role="alert" className="rounded-lg bg-rose-wash px-3 py-2 text-sm text-rose-text">{error}</p>}
      {!rows ? <p className="text-sm text-slate-500">Loading…</p>
        : count === 0 ? <div className="card p-8 text-center text-sm text-slate-500">Nothing in this period.</div>
        : (
          <div className="space-y-4">
            {days.map((d) => (
              <section key={d.day} className="card p-4" aria-label={d.day}>
                <h2 className="text-sm font-semibold text-slate-600">{d.day} <span className="font-normal text-slate-400">· {d.items.reduce((n, x) => n + (x.times || 1), 0)}</span></h2>
                <ul className="mt-2 divide-y divide-line">
                  {d.items.map((r) => {
                    const by = r.actor ? staffName(r.actor) : r.actor_student ? 'Student' : 'System';
                    const name = r.student_id && studentName(r.student_id);
                    const extra = r.kind !== 'view' && r.action === 'UPDATE' && r.changes ? Object.entries(r.changes) : [];
                    return (
                      <li key={(r.kind || 'a') + r.id} className="flex gap-3 py-2 text-sm">
                        <span className="w-12 shrink-0 pt-px text-xs tabular-nums text-slate-400">{timeLabel(r.at)}</span>
                        <div className="min-w-0 flex-1">
                          <p><span className={`font-medium ${by === 'System' ? 'text-slate-500' : ''}`}>{by}</span> {r.text}{' '}
                            {name ? <a href={`#/student/${r.student_id}`} className="font-medium text-cobalt hover:underline">{name}</a> : r.student_id && /(of|for|student)$/.test(r.text) ? <span className="text-slate-500">(deleted student)</span> : null}
                            {r.times > 1 && <span className="ml-1 text-xs text-slate-400">×{r.times}</span>}</p>
                          {extra.length > 0 && (
                            <details className="mt-0.5 text-xs text-slate-500">
                              <summary className="cursor-pointer select-none">What changed</summary>
                              <ul className="mt-1 space-y-0.5">
                                {extra.map(([k, [o, n]]) => <li key={k}><span className="text-slate-600">{nice(k)}</span>: {short(o, nameOf)} → {short(n, nameOf)}</li>)}
                              </ul>
                            </details>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
            {more && <button className="btn-line" onClick={() => load(true)}>Show older</button>}
          </div>
        )}
    </div>
  );
}
