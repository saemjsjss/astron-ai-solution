import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, CalendarDays, AlertTriangle } from 'lucide-react';
import { db, say } from './lib.js';

// ---------- dates (always the office's local day, as YYYY-MM-DD) ----------
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => iso(new Date());
export const addDays = (day, n) => { const d = new Date(`${day}T00:00`); d.setDate(d.getDate() + n); return iso(d); };
const daysFrom = (a, b) => Math.round((new Date(`${b}T00:00`) - new Date(`${a}T00:00`)) / 86400000);
export const niceDay = (day) => new Date(`${day}T00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', ...(day.slice(0, 4) !== today().slice(0, 4) && { year: 'numeric' }) });
export const when = (day) => {
  const n = daysFrom(today(), day);
  if (n === 0) return 'today'; if (n === 1) return 'tomorrow'; if (n === -1) return 'yesterday';
  if (n > 60) return `in ${Math.round(n / 30.4)} months`;
  return n < 0 ? `${-n} days late` : `in ${n} days`;
};

export const KINDS = {
  admission: { name: 'Admission', chip: 'bg-cobalt/10 text-cobalt' },
  document: { name: 'Document', chip: 'bg-gold-wash text-gold-deep' },
  payment: { name: 'Payment', chip: 'bg-teal-wash text-teal-text' },
  interview: { name: 'Interview', chip: 'bg-slate-800 text-paper' },
  visa: { name: 'Visa', chip: 'bg-rose-wash text-rose-text' },
  departure: { name: 'Departure', chip: 'bg-jade/15 text-teal-text' },
  reminder: { name: 'Reminder', chip: 'bg-slate-100 text-slate-700' },
  passport: { name: 'Passport expires', chip: 'bg-gold text-ink' },
  window: { name: 'University window', chip: 'bg-cobalt text-paper' },
};

const DEADLINE = 'id, kind, title, due_on, due_time, note, done_at, show_student, student_id, assigned_to, student:students(id, full_name, hangeul_student_id), assignee:staff!deadlines_assigned_to_fkey(id, full_name)';

// Everything with a date, as one list: deadlines, university windows opening/closing, passports running out, embassy dates.
export async function loadCalendar({ withDone = false } = {}) {
  const t = today();
  let dq = db.from('deadlines').select(DEADLINE).order('due_on').order('due_time', { nullsFirst: true });
  if (!withDone) dq = dq.is('done_at', null);
  const [d, w, p, v] = await Promise.all([
    dq,
    db.from('admission_windows').select('id, program, intake, opens_on, closes_on, note, university:universities(id, name)').order('closes_on'),
    db.from('students').select('id, full_name, hangeul_student_id, passport_expiry').not('passport_expiry', 'is', null).lte('passport_expiry', addDays(t, 365)),
    db.from('visa_cases').select('id, embassy_date, student:students(id, full_name, hangeul_student_id)').not('embassy_date', 'is', null).gte('embassy_date', addDays(t, -30)),
  ]);
  const error = d.error || w.error || p.error || v.error;
  const items = [
    ...(d.data || []).map((x) => ({ key: `d${x.id}`, date: x.due_on, time: x.due_time, kind: x.kind, title: x.title, student: x.student, who: x.assignee, done: !!x.done_at, deadline: x })),
    ...(w.data || []).flatMap((x) => [
      { key: `wo${x.id}`, date: x.opens_on, kind: 'window', title: `${x.university?.name} opens (${x.intake})`, fyi: true },
      { key: `wc${x.id}`, date: x.closes_on, kind: 'window', title: `${x.university?.name} closes (${x.intake})`, closing: true },
    ]),
    ...(p.data || []).map((x) => ({ key: `p${x.id}`, date: x.passport_expiry, kind: 'passport', title: `Passport expires: ${x.full_name}`, student: x })),
    ...(v.data || []).map((x) => ({ key: `v${x.id}`, date: x.embassy_date, kind: 'visa', title: `Embassy date: ${x.student?.full_name}`, student: x.student, fyi: true })),
  ].sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  return { items, windows: w.data || [], error };
}

// Late = past and not done. Things that only inform (a window opening, a past embassy date) are never late.
export const isLate = (it) => it.date < today() && !it.done && !it.fyi;

export function ItemRow({ it, me, onChange, showDate = true }) {
  const dl = it.deadline;
  const late = isLate(it);
  const tick = async () => {
    const { error } = await db.from('deadlines').update({ done_at: it.done ? null : new Date().toISOString() }).eq('id', dl.id);
    onChange?.(error ? say(error) : null);
  };
  const remove = async () => {
    if (!window.confirm(`Delete "${dl.title}"?`)) return;
    const { error } = await db.from('deadlines').delete().eq('id', dl.id);
    onChange?.(error ? say(error) : null);
  };
  return (
    <li className="flex items-start gap-2.5 py-2.5">
      {dl ? <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-ink" checked={it.done} onChange={tick} aria-label={`Done: ${it.title}`} />
        : <span className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <div className="min-w-0 flex-1">
        <p className={`text-sm ${it.done ? 'text-slate-400 line-through' : 'font-medium'}`}>{it.title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span className={`chip ${KINDS[it.kind]?.chip}`}>{KINDS[it.kind]?.name}</span>
          {showDate && <span className={late ? 'font-semibold text-rose-text' : ''}>{niceDay(it.date)}{it.time ? ` ${it.time.slice(0, 5)}` : ''} · {when(it.date)}</span>}
          {!showDate && it.time && <span>{it.time.slice(0, 5)}</span>}
          {it.student && !it.title.includes(it.student.full_name) && <a href={`#/student/${it.student.id}`} className="text-cobalt hover:underline">{it.student.full_name}</a>}
          {it.who && <span>for {it.who.full_name}</span>}
          {dl?.show_student && <span>· student sees it</span>}
        </p>
        {dl?.note && <p className="mt-0.5 text-xs text-slate-500">{dl.note}</p>}
      </div>
      {dl && me?.role === 'owner' && <button className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-text" onClick={remove} aria-label={`Delete ${it.title}`}><Trash2 size={15} aria-hidden="true" /></button>}
    </li>
  );
}

// Add a deadline. The owner can give it to anyone; a consultant gives it to themself.
export function DeadlineForm({ me, student, onSaved, onCancel, day }) {
  const [f, setF] = useState({ title: '', kind: student ? 'document' : 'reminder', due_on: day || addDays(today(), 7), due_time: '', student_id: student?.id || '', assigned_to: student?.consultant_id || me.id, show_student: false, note: '' });
  const [students, setStudents] = useState([]);
  const [staff, setStaff] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!student) db.from('students').select('id, full_name, hangeul_student_id, consultant_id').order('full_name').then(({ data }) => setStudents(data || []));
    if (me.role === 'owner') db.from('staff').select('id, full_name, role').eq('active', true).in('role', ['owner', 'consultant']).order('full_name').then(({ data }) => setStaff(data || []));
  }, [student, me.role]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const pickStudent = (e) => {
    const s = students.find((x) => x.id === e.target.value);
    setF((x) => ({ ...x, student_id: e.target.value, assigned_to: me.role === 'owner' && s?.consultant_id ? s.consultant_id : x.assigned_to, show_student: e.target.value ? x.show_student : false }));
  };
  const save = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const row = { agency_id: me.agency_id, title: f.title.trim(), kind: f.kind, due_on: f.due_on, due_time: f.due_time || null, student_id: f.student_id || null,
      assigned_to: me.role === 'owner' ? f.assigned_to || null : me.id, show_student: !!f.student_id && f.show_student, note: f.note.trim() || null };
    const { error } = await db.from('deadlines').insert(row);
    setBusy(false);
    if (error) setErr(say(error)); else onSaved?.();
  };
  return (
    <form onSubmit={save} className="space-y-3 rounded-xl border border-line bg-mist p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2"><span className="label">What has to happen</span>
          <input className="field mt-1" value={f.title} onChange={set('title')} placeholder="e.g. Bank solvency certificate to the office" required maxLength={200} /></label>
        <label className="block"><span className="label">Kind</span>
          <select className="field mt-1" value={f.kind} onChange={set('kind')}>
            {['document', 'payment', 'admission', 'interview', 'visa', 'departure', 'reminder'].map((k) => <option key={k} value={k}>{KINDS[k].name}</option>)}
          </select></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block"><span className="label">Date</span><input type="date" className="field mt-1" value={f.due_on} onChange={set('due_on')} required /></label>
          <label className="block"><span className="label">Time (optional)</span><input type="time" className="field mt-1" value={f.due_time} onChange={set('due_time')} /></label>
        </div>
        {!student && (
          <label className="block"><span className="label">Student (empty = office task)</span>
            <select className="field mt-1" value={f.student_id} onChange={pickStudent}>
              <option value="">— Office task —</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.full_name}{s.hangeul_student_id ? ` · ${s.hangeul_student_id}` : ''}</option>)}
            </select></label>
        )}
        {me.role === 'owner' ? (
          <label className="block"><span className="label">Who does it</span>
            <select className="field mt-1" value={f.assigned_to} onChange={set('assigned_to')}>
              {staff.map((s) => <option key={s.id} value={s.id}>{s.full_name}{s.id === me.id ? ' (me)' : ''}</option>)}
            </select></label>
        ) : <p className="self-end pb-2 text-xs text-slate-500">This goes on your own list.</p>}
        <label className="block sm:col-span-2"><span className="label">Note (optional)</span>
          <input className="field mt-1" value={f.note} onChange={set('note')} maxLength={500} /></label>
      </div>
      {f.student_id && (
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-ink" checked={f.show_student} onChange={set('show_student')} />
          Show this date to the student in their portal</label>
      )}
      {err && <p role="alert" className="text-sm text-rose-text">{err}</p>}
      <div className="flex gap-2">
        <button className="btn-dark" disabled={busy}>{busy ? 'Saving…' : 'Save deadline'}</button>
        {onCancel && <button type="button" className="btn-line" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

// The deadlines tab inside one student's file.
export function StudentDeadlines({ s, me }) {
  const [rows, setRows] = useState(null);
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState('');
  const load = useCallback(() => {
    db.from('deadlines').select(DEADLINE).eq('student_id', s.id).order('due_on').then(({ data, error }) => { if (error) setErr(say(error)); setRows(data || []); });
  }, [s.id]);
  useEffect(() => { load(); }, [load]);
  if (!rows) return <p className="text-sm text-slate-500">Loading…</p>;
  const items = rows.map((x) => ({ key: x.id, date: x.due_on, time: x.due_time, kind: x.kind, title: x.title, who: x.assignee, done: !!x.done_at, deadline: x }));
  if (s.passport_expiry) items.push({ key: 'pp', date: s.passport_expiry, kind: 'passport', title: 'Passport expires', fyi: true });
  items.sort((a, b) => Number(a.done) - Number(b.done) || a.date.localeCompare(b.date));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">Dates for this student. Tick when done; late ones turn red.</p>
        {!adding && <button className="btn-dark" onClick={() => setAdding(true)}><Plus size={15} aria-hidden="true" />Add deadline</button>}
      </div>
      {adding && <DeadlineForm me={me} student={s} onSaved={() => { setAdding(false); load(); }} onCancel={() => setAdding(false)} />}
      {err && <p role="alert" className="text-sm text-rose-text">{err}</p>}
      {items.length === 0 ? <p className="text-sm text-slate-500">No dates yet.</p>
        : <ul className="divide-y divide-line">{items.map((it) => <ItemRow key={it.key} it={it} me={me} onChange={(e) => (e ? setErr(e) : load())} />)}</ul>}
    </div>
  );
}

// Owner keeps each university's application window per intake.
function Windows({ me, windows, reload }) {
  const [unis, setUnis] = useState([]);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ university_id: '', intake: 'MARCH 2027', opens_on: '', closes_on: '', note: '' });
  const [err, setErr] = useState('');
  useEffect(() => { if (me.role === 'owner') db.from('universities').select('id, name').order('name').then(({ data }) => setUnis(data || [])); }, [me.role]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault(); setErr('');
    const { error } = await db.from('admission_windows').insert({ ...f, agency_id: me.agency_id, note: f.note.trim() || null });
    if (error) setErr(say(error)); else { setOpen(false); setF((x) => ({ ...x, opens_on: '', closes_on: '', note: '' })); reload(); }
  };
  const del = async (w) => {
    if (!window.confirm(`Delete the window for ${w.university?.name}?`)) return;
    const { error } = await db.from('admission_windows').delete().eq('id', w.id);
    if (error) setErr(say(error)); else reload();
  };
  const t = today();
  const status = (w) => (t < w.opens_on ? ['Not open yet', `opens ${when(w.opens_on)}`, 'bg-slate-100 text-slate-600']
    : t > w.closes_on ? ['Closed', niceDay(w.closes_on), 'bg-slate-100 text-slate-400']
      : daysFrom(t, w.closes_on) <= 7 ? ['Closing soon', `closes ${when(w.closes_on)}`, 'bg-rose-wash text-rose-text']
        : ['Open', `closes ${when(w.closes_on)}`, 'bg-teal-wash text-teal-text']);
  return (
    <section className="card p-5" aria-labelledby="win-h">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="win-h" className="text-base font-semibold">University admission windows</h2>
        {me.role === 'owner' && !open && <button className="btn-line" onClick={() => setOpen(true)}><Plus size={15} aria-hidden="true" />Add window</button>}
      </div>
      {open && (
        <form onSubmit={save} className="mt-3 grid gap-3 rounded-xl border border-line bg-mist p-4 sm:grid-cols-2">
          <label className="block sm:col-span-2"><span className="label">University</span>
            <select className="field mt-1" value={f.university_id} onChange={set('university_id')} required>
              <option value="">Choose…</option>{unis.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select></label>
          <label className="block"><span className="label">Intake</span><input className="field mt-1" value={f.intake} onChange={set('intake')} required /></label>
          <label className="block"><span className="label">Note (optional)</span><input className="field mt-1" value={f.note} onChange={set('note')} /></label>
          <label className="block"><span className="label">Opens</span><input type="date" className="field mt-1" value={f.opens_on} onChange={set('opens_on')} required /></label>
          <label className="block"><span className="label">Closes</span><input type="date" className="field mt-1" value={f.closes_on} min={f.opens_on || undefined} onChange={set('closes_on')} required /></label>
          <div className="flex gap-2 sm:col-span-2"><button className="btn-dark">Save window</button><button type="button" className="btn-line" onClick={() => setOpen(false)}>Cancel</button></div>
        </form>
      )}
      {err && <p role="alert" className="mt-2 text-sm text-rose-text">{err}</p>}
      {windows.length === 0 ? <p className="mt-3 text-sm text-slate-500">No windows yet.{me.role === 'owner' ? ' Add each university\'s application dates for the intake; closing dates then show on the calendar.' : ''}</p> : (
        <ul className="mt-3 divide-y divide-line">
          {windows.map((w) => { const [label, sub, cls] = status(w); return (
            <li key={w.id} className="flex flex-wrap items-center gap-2 py-2.5 text-sm">
              <span className="min-w-0 flex-1 font-medium">{w.university?.name} <span className="font-normal text-slate-500">· {w.intake}{w.note ? ` · ${w.note}` : ''}</span></span>
              <span className="text-xs text-slate-500">{niceDay(w.opens_on)} – {niceDay(w.closes_on)}</span>
              <span className={`chip ${cls}`}>{label}</span><span className="text-xs text-slate-500">{sub}</span>
              {me.role === 'owner' && <button className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-text" onClick={() => del(w)} aria-label={`Delete window for ${w.university?.name}`}><Trash2 size={15} aria-hidden="true" /></button>}
            </li>); })}
        </ul>
      )}
    </section>
  );
}

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Calendar({ me }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [day, setDay] = useState(today);
  const [mine, setMine] = useState(false);
  const [adding, setAdding] = useState(false);
  const load = useCallback(() => loadCalendar({ withDone: true }).then((r) => { setData(r); setErr(r.error ? say(r.error) : ''); }), []);
  useEffect(() => { load(); }, [load]);

  const items = useMemo(() => (data?.items || []).filter((it) => !mine || (it.deadline && it.who?.id === me.id)), [data, mine, me.id]);
  const byDay = useMemo(() => items.reduce((m, it) => { (m[it.date] ||= []).push(it); return m; }, {}), [items]);
  if (!data) return <p className="text-sm text-slate-500">{err || 'Loading…'}</p>;

  const t = today();
  const open = items.filter((it) => !it.done);
  const late = open.filter(isLate);
  const todayItems = open.filter((it) => it.date === t);
  const week = open.filter((it) => it.date > t && it.date <= addDays(t, 7));

  const first = new Date(`${month}-01T00:00`);
  const start = addDays(iso(first), -((first.getDay() + 6) % 7));
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const shift = (n) => { const d = new Date(`${month}-01T00:00`); d.setMonth(d.getMonth() + n); setMonth(iso(d).slice(0, 7)); };
  const changed = (e) => (e ? setErr(e) : load());
  const List = ({ title, list, tone, empty }) => (
    <section className="card p-4" aria-label={title}>
      <h2 className={`flex items-center gap-2 text-sm font-semibold ${tone || ''}`}>{title} <span className="tabular-nums text-slate-400">{list.length}</span></h2>
      {list.length === 0 ? <p className="mt-2 text-sm text-slate-500">{empty}</p>
        : <ul className="mt-1 divide-y divide-line">{list.map((it) => <ItemRow key={it.key} it={it} me={me} onChange={changed} />)}</ul>}
    </section>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-semibold"><CalendarDays size={22} aria-hidden="true" />Calendar</h1>
        <label className="ml-auto flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-ink" checked={mine} onChange={(e) => setMine(e.target.checked)} />Only mine</label>
        {!adding && <button className="btn-dark" onClick={() => setAdding(true)}><Plus size={15} aria-hidden="true" />Add deadline</button>}
      </div>
      {adding && <DeadlineForm me={me} day={day >= t ? day : undefined} onSaved={() => { setAdding(false); load(); }} onCancel={() => setAdding(false)} />}
      {err && <p role="alert" className="rounded-lg bg-rose-wash px-3 py-2 text-sm text-rose-text">{err}</p>}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="card p-4" aria-label="Month">
            <div className="flex items-center gap-2">
              <button className="btn-line px-2" onClick={() => shift(-1)} aria-label="Previous month"><ChevronLeft size={16} aria-hidden="true" /></button>
              <h2 className="min-w-36 text-center text-base font-semibold">{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2>
              <button className="btn-line px-2" onClick={() => shift(1)} aria-label="Next month"><ChevronRight size={16} aria-hidden="true" /></button>
              <button className="btn-line ml-auto px-3 py-1.5 text-xs" onClick={() => { setMonth(t.slice(0, 7)); setDay(t); }}>Today</button>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-line bg-line text-xs">
              {WEEK.map((w) => <div key={w} className="bg-mist py-1.5 text-center font-medium text-slate-500">{w}</div>)}
              {cells.map((c) => {
                const list = byDay[c] || [];
                const inMonth = c.slice(0, 7) === month;
                const hasLate = list.some(isLate);
                return (
                  <button key={c} onClick={() => setDay(c)} aria-pressed={day === c} aria-label={`${niceDay(c)}: ${list.length} item${list.length === 1 ? '' : 's'}`}
                    className={`flex min-h-[3.25rem] flex-col items-stretch gap-0.5 p-1 text-left sm:min-h-[5.5rem] ${inMonth ? 'bg-paper' : 'bg-mist text-slate-400'} ${day === c ? 'ring-2 ring-inset ring-ink' : 'hover:bg-slate-50'}`}>
                    <span className={`self-start rounded-full px-1.5 text-[11px] font-semibold ${c === t ? 'bg-ink text-paper' : ''}`}>{Number(c.slice(8))}</span>
                    <span className="hidden flex-col gap-0.5 sm:flex">
                      {list.slice(0, 3).map((it) => <span key={it.key} className={`truncate rounded px-1 py-px text-[10px] leading-tight ${it.done ? 'bg-slate-100 text-slate-400 line-through' : KINDS[it.kind]?.chip}`}>{it.title}</span>)}
                      {list.length > 3 && <span className="text-[10px] text-slate-500">+{list.length - 3} more</span>}
                    </span>
                    {list.length > 0 && <span className={`mx-auto mt-auto h-1.5 w-1.5 rounded-full sm:hidden ${hasLate ? 'bg-rose-text' : 'bg-ink'}`} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card p-4" aria-labelledby="day-h">
            <h2 id="day-h" className="text-sm font-semibold">{niceDay(day)} <span className="font-normal text-slate-500">· {when(day)}</span></h2>
            {(byDay[day] || []).length === 0 ? <p className="mt-2 text-sm text-slate-500">Nothing on this day.</p>
              : <ul className="mt-1 divide-y divide-line">{byDay[day].map((it) => <ItemRow key={it.key} it={it} me={me} onChange={changed} showDate={false} />)}</ul>}
          </section>
        </div>

        <div className="space-y-5">
          <List title="Late" list={late} tone="text-rose-text" empty="Nothing late." />
          <List title="Today" list={todayItems} empty="Nothing due today." />
          <List title="Next 7 days" list={week} empty="Nothing in the next 7 days." />
        </div>
      </div>

      <Windows me={me} windows={data.windows} reload={load} />
      <p className="flex items-center gap-1.5 text-xs text-slate-500"><AlertTriangle size={13} aria-hidden="true" />Passports that expire within a year and embassy dates are added automatically from the student files.</p>
    </div>
  );
}
