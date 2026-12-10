import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { db, STAGES, stageName, taka, say, docName } from './lib.js';

// Weekly report (owner): one printable page on what happened in a 7-day week and what is still open.
const DAY = 86400000;
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const nice = (s) => new Date(`${s}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const start = (s) => new Date(`${s}T00:00:00`).toISOString();

function Section({ title, children, note }) {
  return (
    <section className="card break-inside-avoid p-5 print:border-0 print:p-0 print:shadow-none">
      <h2 className="text-base font-semibold">{title}</h2>
      {note && <p className="text-xs text-slate-500">{note}</p>}
      <div className="mt-2">{children}</div>
    </section>
  );
}
const Stat = ({ n, label, tone }) => (
  <div className="card p-3 print:border print:shadow-none"><p className={`text-2xl font-semibold tabular-nums ${tone || ''}`}>{n}</p><p className="text-xs text-slate-500">{label}</p></div>
);
const th = 'py-1 text-right font-medium';
const td = 'py-1 text-right tabular-nums';

export default function Report() {
  const [end, setEnd] = useState(iso(new Date()));
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  const from = iso(new Date(new Date(`${end}T00:00:00`).getTime() - 6 * DAY));
  const to = iso(new Date(new Date(`${end}T00:00:00`).getTime() + DAY)); // exclusive

  useEffect(() => {
    setD(null);
    const a = start(from), b = start(to);
    Promise.all([
      db.from('students').select('id, full_name, stage, consultant_id'),
      db.from('staff').select('id, full_name, role'),
      db.from('stage_events').select('student_id, from_stage, to_stage, by_staff, created_at').neq('reason', 'import').gte('created_at', a).lt('created_at', b).order('created_at'),
      // uploaded_at is text in Hangeul's style ("04 Dec 2026, 00:28"), so the week is picked out below.
      db.from('documents').select('student_id, doc_type, label, status, uploaded_at, reviewed_at, reviewed_by').or(`uploaded_at.not.is.null,reviewed_at.gte.${a}`).limit(5000),
      db.from('documents').select('status, storage_path').in('status', ['checking', 'resubmitted', 'waiting_staff', 'rejected']),
      db.from('consult_requests').select('id, status, consultant_id, created_at, first_contact_at').or(`and(created_at.gte.${a},created_at.lt.${b}),and(first_contact_at.gte.${a},first_contact_at.lt.${b}),status.eq.new`),
      db.from('payments').select('student_id, kind, amount, status, verified_by, verified_at').gte('verified_at', from).lt('verified_at', to),
      db.from('deadlines').select('id, title, due_on, assigned_to').is('done_at', null).lt('due_on', iso(new Date())),
    ]).then((rs) => {
      const bad = rs.find((r) => r.error);
      if (bad) { setError(say(bad.error)); return; }
      const [st, sf, ev, dc, open, rq, pay, late] = rs.map((r) => r.data || []);
      setD({ st, sf, ev, dc, open, rq, pay, late });
    });
  }, [from, to]);

  if (error) return <p role="alert" className="text-sm text-rose-text">{error}</p>;

  const head = (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex-1">
        <h1 className="text-2xl font-semibold">Weekly report</h1>
        <p className="mt-1 text-sm text-slate-500">{nice(from)} – {nice(end)} · Hangeul Bangladesh · all programs</p>
      </div>
      <label className="text-sm print:hidden">Week ending
        <input type="date" value={end} max={iso(new Date())} onChange={(e) => e.target.value && setEnd(e.target.value)} className="input ml-2 w-auto" />
      </label>
      <button className="btn print:hidden" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />Print or save as PDF</button>
    </div>
  );
  if (!d) return <div className="space-y-6">{head}<p className="text-sm text-slate-500">Loading…</p></div>;

  const name = Object.fromEntries([...d.sf.map((s) => [s.id, s.full_name]), ...d.st.map((s) => [s.id, s.full_name])]);
  const inWeek = (t) => t && t >= start(from) && t < start(to);
  const when = (t) => { const n = Date.parse(String(t || '').replace(',', '')); return Number.isNaN(n) ? null : new Date(n).toISOString(); };
  const uploads = d.dc.filter((x) => inWeek(when(x.uploaded_at)));
  const reviewed = d.dc.filter((x) => inWeek(x.reviewed_at) && ['approved', 'rejected'].includes(x.status));
  const newReq = d.rq.filter((r) => inWeek(r.created_at));
  const answered = d.rq.filter((r) => inWeek(r.first_contact_at));
  const waiting = d.rq.filter((r) => r.status === 'new');
  const paid = d.pay.filter((p) => p.status === 'verified');
  const count = (k) => d.st.filter((s) => s.stage === k).length;
  const consultants = d.sf.filter((s) => s.role === 'consultant');
  const per = (list, key, id) => list.filter((x) => x[key] === id).length;
  const studentOf = Object.fromEntries(d.st.map((s) => [s.id, s.consultant_id]));
  const moved = (id) => d.ev.filter((e) => studentOf[e.student_id] === id).length;
  const toCheck = d.open.filter((x) => x.status !== 'rejected' && x.storage_path).length;
  const rejectedOpen = d.open.filter((x) => x.status === 'rejected').length;

  return (
    <div className="space-y-6 print:space-y-4">
      {head}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat n={d.ev.length} label="stage moves" />
        <Stat n={uploads.length} label="documents uploaded" />
        <Stat n={reviewed.length} label="documents checked" />
        <Stat n={newReq.length} label="new requests" />
        <Stat n={paid.length} label={`payments verified · ${taka(paid.reduce((n, p) => n + Number(p.amount || 0), 0))}`} />
        <Stat n={d.late.length} label="deadlines late now" tone={d.late.length ? 'text-rose-text' : ''} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 print:grid-cols-2">
        <Section title="Students by stage" note={`${d.st.length} students today`}>
          <table className="w-full text-sm"><tbody>
            {STAGES.map((s) => (
              <tr key={s.key} className="border-t border-line"><td className="py-1">{s.order}. {s.name}</td><td className={`${td} ${count(s.key) ? 'font-semibold' : 'text-slate-300'}`}>{count(s.key)}</td></tr>
            ))}
          </tbody></table>
        </Section>

        <Section title="Consultants this week">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-slate-500"><th className="py-1 font-medium">Name</th><th className={th}>Students</th><th className={th}>Moves</th><th className={th}>Docs checked</th><th className={th}>Requests answered</th></tr></thead>
            <tbody>{[...consultants, ...d.sf.filter((s) => s.role === 'owner')].map((c) => (
              <tr key={c.id} className="border-t border-line">
                <td className="py-1">{c.full_name}</td>
                <td className={td}>{c.role === 'owner' ? '—' : per(d.st, 'consultant_id', c.id)}</td>
                <td className={td}>{c.role === 'owner' ? '—' : moved(c.id) || '—'}</td>
                <td className={td}>{per(reviewed, 'reviewed_by', c.id) || '—'}</td>
                <td className={td}>{per(answered, 'consultant_id', c.id) || '—'}</td>
              </tr>
            ))}</tbody>
          </table>
          <p className="mt-3 text-sm text-slate-600">Still open now: <b>{toCheck}</b> documents to check, <b>{rejectedOpen}</b> rejected and waiting on students, <b>{waiting.length}</b> requests not answered.</p>
        </Section>
      </div>

      <Section title="Stage moves" note="Who moved where this week (the import is left out).">
        {d.ev.length === 0 ? <p className="text-sm text-slate-500">No stage moves this week.</p> : (
          <ul className="space-y-1 text-sm">{d.ev.map((e, i) => (
            <li key={i}><span className="text-slate-500 tabular-nums">{new Date(e.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span> · <a href={`#/student/${e.student_id}`} className="font-medium hover:underline">{name[e.student_id] || 'Student'}</a> · {stageName(e.from_stage)} → {stageName(e.to_stage)}{e.by_staff && <span className="text-slate-500"> · by {name[e.by_staff]}</span>}</li>
          ))}</ul>
        )}
      </Section>

      <div className="grid gap-6 lg:grid-cols-2 print:grid-cols-2">
        <Section title="Documents checked" note={`${reviewed.filter((x) => x.status === 'approved').length} approved, ${reviewed.filter((x) => x.status === 'rejected').length} rejected`}>
          {reviewed.length === 0 ? <p className="text-sm text-slate-500">None this week.</p> : (
            <ul className="space-y-0.5 text-sm">{reviewed.map((x, i) => (
              <li key={i}><span className={x.status === 'approved' ? 'text-teal-text' : 'text-rose-text'}>{x.status === 'approved' ? 'Approved' : 'Rejected'}</span> · {docName(x)} · {name[x.student_id]}{x.reviewed_by && <span className="text-slate-500"> · {name[x.reviewed_by]}</span>}</li>
            ))}</ul>
          )}
        </Section>
        <Section title="Payments verified">
          {paid.length === 0 ? <p className="text-sm text-slate-500">None this week.</p> : (
            <table className="w-full text-sm"><tbody>{paid.map((p, i) => (
              <tr key={i} className="border-t border-line"><td className="py-1">{name[p.student_id]}</td><td className="py-1 text-slate-500">{p.kind}{p.verified_by ? ` · ${p.verified_by}` : ''}</td><td className={td}>{taka(p.amount)}</td></tr>
            ))}</tbody></table>
          )}
        </Section>
      </div>

      {d.late.length > 0 && (
        <Section title="Late deadlines">
          <ul className="space-y-0.5 text-sm">{d.late.map((x) => (
            <li key={x.id}><span className="text-rose-text tabular-nums">{nice(x.due_on)}</span> · {x.title}{x.assigned_to && <span className="text-slate-500"> · {name[x.assigned_to]}</span>}</li>
          ))}</ul>
        </Section>
      )}
      <p className="hidden text-xs text-slate-400 print:block">Printed {new Date().toLocaleString('en-GB')} from ASTRON. Contains student names; keep it inside the office.</p>
    </div>
  );
}
