import { useEffect, useState } from 'react';
import { AlertTriangle, CalendarDays } from 'lucide-react';
import { db, STAGES, STUDENT_LIST, stageName, flagName, taka, say } from './lib.js';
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

export default function Home({ me }) {
  const [students, setStudents] = useState(null);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    db.from('students').select(STUDENT_LIST).order('hangeul_student_id').then(({ data, error: e }) => (e ? setError(say(e)) : setStudents(data)));
    db.from('stage_events').select('id, from_stage, to_stage, reason, created_at, student:students(id, full_name)')
      .neq('reason', 'import').order('created_at', { ascending: false }).limit(8).then(({ data }) => setEvents(data || []));
  }, []);

  if (error) return <p role="alert" className="text-sm text-rose-text">{error}</p>;
  if (!students) return <p className="text-sm text-slate-500">Loading…</p>;

  const count = (k) => students.filter((s) => s.stage === k).length;
  const openFlags = students.flatMap((s) => s.flags.filter((f) => !f.closed_at).map((f) => ({ ...f, student: s })));
  const verifiers = Object.entries(students.flatMap((s) => s.payments).filter((p) => p.status === 'verified')
    .reduce((m, p) => { const k = p.verified_by || 'Not recorded'; m[k] = m[k] || { n: 0, sum: 0 }; m[k].n++; m[k].sum += Number(p.amount || 0); return m; }, {}));
  const phases = [...new Set(STAGES.map((s) => s.phase))];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Good to see you, {me.full_name}</h1>
        <p className="mt-1 text-sm text-slate-500">{students.length} students. Each moves one stage at a time, only when that stage's proof is in.</p>
      </div>

      {['owner', 'consultant'].includes(me.role) && <Reminders me={me} />}

      <section className="card p-5" aria-labelledby="stages-h">
        <h2 id="stages-h" className="text-base font-semibold">Students per stage</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {phases.map((ph) => (
            <div key={ph}>
              <p className="label uppercase tracking-wide">{ph}</p>
              <ul className="mt-2 space-y-1.5">
                {STAGES.filter((s) => s.phase === ph).map((s) => (
                  <li key={s.key}>
                    <a href={`#/students?stage=${s.key}`} onClick={() => sessionStorage.setItem('stage', s.key)}
                      className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-slate-100">
                      <span className="text-slate-700">{s.order}. {s.name}</span>
                      <span className={`tabular-nums font-semibold ${count(s.key) ? 'text-ink' : 'text-slate-300'}`}>{count(s.key)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5" aria-labelledby="flags-h">
          <h2 id="flags-h" className="flex items-center gap-2 text-base font-semibold"><AlertTriangle size={16} className="text-gold-deep" aria-hidden="true" />Needs a look ({openFlags.length})</h2>
          {openFlags.length === 0 ? <p className="mt-3 text-sm text-slate-500">Nothing open.</p> : (
            <ul className="mt-3 divide-y divide-line">
              {openFlags.map((f) => (
                <li key={f.id} className="py-2.5">
                  <a href={`#/student/${f.student.id}`} className="text-sm font-medium hover:underline">{f.student.full_name}</a>
                  <span className="ml-2 chip bg-gold-wash text-gold-deep">{flagName(f.kind)}</span>
                  {f.note && <p className="mt-0.5 text-xs text-slate-500">{f.note.replace(/^import:\s*/, '')}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="card p-5" aria-labelledby="pay-h">
            <h2 id="pay-h" className="text-base font-semibold">Payments verified</h2>
            <table className="mt-3 w-full text-sm">
              <thead><tr className="text-left text-slate-500"><th className="py-1 font-medium">By</th><th className="py-1 text-right font-medium">Students</th><th className="py-1 text-right font-medium">Amount</th></tr></thead>
              <tbody>{verifiers.map(([who, v]) => (
                <tr key={who} className="border-t border-line"><td className="py-1.5">{who}</td><td className="py-1.5 text-right tabular-nums">{v.n}</td><td className="py-1.5 text-right tabular-nums">{taka(v.sum)}</td></tr>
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
    </div>
  );
}
