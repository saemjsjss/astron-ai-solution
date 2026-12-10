import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { db, STAGES, FLAGS, STUDENT_LIST, flagName, say } from './lib.js';
import StageBar from './StageBar.jsx';

const pill = { accepted: 'bg-teal-wash text-teal-text', applied: 'bg-slate-100 text-slate-700', pending: 'bg-gold-wash text-gold-deep', rejected: 'bg-rose-wash text-rose-text' };

export default function Students() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [stage, setStage] = useState(() => { const s = sessionStorage.getItem('stage') || ''; sessionStorage.removeItem('stage'); return s; });
  const [consultant, setConsultant] = useState('');
  const [flag, setFlag] = useState('');
  const [program, setProgram] = useState('');

  useEffect(() => {
    db.from('students').select(STUDENT_LIST).order('hangeul_student_id', { ascending: false }).then(({ data, error: e }) => (e ? setError(say(e)) : setRows(data)));
  }, []);

  const programs = useMemo(() => [...new Set((rows || []).map((r) => r.program).filter(Boolean))].sort(), [rows]);
  const consultants = useMemo(() => [...new Set((rows || []).map((r) => r.consultant?.full_name).filter(Boolean))].sort(), [rows]);
  const shown = useMemo(() => (rows || []).filter((r) => {
    const hay = [r.full_name, r.hangeul_student_id, r.passport_number, r.mobile, r.email, r.consultant?.full_name].join(' ').toLowerCase();
    return (!q || hay.includes(q.toLowerCase())) && (!stage || r.stage === stage) && (!consultant || r.consultant?.full_name === consultant) && (!program || r.program === program)
      && (!flag || r.flags.some((f) => !f.closed_at && f.kind === flag));
  }), [rows, q, stage, consultant, flag, program]);

  if (error) return <p role="alert" className="text-sm text-rose-text">{error}</p>;
  if (!rows) return <p className="text-sm text-slate-500">Loading…</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-2xl font-semibold">Students</h1>
        <p className="text-sm text-slate-500" aria-live="polite">{shown.length} of {rows.length}</p>
      </div>

      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="block sm:col-span-2 lg:col-span-1"><span className="label">Search</span>
          <span className="relative mt-1 block"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
            <input className="field pl-8" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, ID, passport, phone, email" /></span></label>
        <label className="block"><span className="label">Stage</span>
          <select className="field mt-1" value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="">All stages</option>{STAGES.map((s) => <option key={s.key} value={s.key}>{s.order}. {s.name}</option>)}</select></label>
        <label className="block"><span className="label">Program</span>
          <select className="field mt-1" value={program} onChange={(e) => setProgram(e.target.value)}>
            <option value="">All programs</option>{programs.map((p) => <option key={p}>{p}</option>)}</select></label>
        <label className="block"><span className="label">Consultant</span>
          <select className="field mt-1" value={consultant} onChange={(e) => setConsultant(e.target.value)}>
            <option value="">All consultants</option>{consultants.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="block"><span className="label">Flag</span>
          <select className="field mt-1" value={flag} onChange={(e) => setFlag(e.target.value)}>
            <option value="">Any</option>{FLAGS.map((f) => <option key={f.key} value={f.key}>{f.name}</option>)}</select></label>
      </div>

      <ul className="space-y-2">
        {shown.map((r) => {
          const open = r.flags.filter((f) => !f.closed_at);
          const pay = r.payments[0];
          return (
            <li key={r.id}>
              <a href={`#/student/${r.id}`} className="card grid gap-3 p-4 hover:border-slate-300 md:grid-cols-[1.4fr_1.4fr_1fr_0.9fr] md:items-center">
                <div className="min-w-0">
                  <p className="truncate font-medium">{r.full_name}</p>
                  <p className="text-xs text-slate-500">{r.hangeul_student_id} · {r.program} · {r.consultant?.full_name || 'No consultant'}</p>
                  {open.length > 0 && <p className="mt-1 flex flex-wrap gap-1">{open.map((f) => <span key={f.id} className="chip bg-gold-wash text-gold-deep">{flagName(f.kind)}</span>)}</p>}
                </div>
                <div className="min-w-0 text-sm">
                  <p className="truncate text-slate-700">{r.chosen?.name || '—'}</p>
                  <p className="mt-1 flex flex-wrap gap-1">{r.applications.map((a, i) => (
                    <span key={i} className={`chip ${pill[a.status] || pill.applied}`}>{a.status[0].toUpperCase() + a.status.slice(1)}: {a.university?.name}</span>))}</p>
                </div>
                <StageBar stage={r.stage} compact />
                <div className="text-xs text-slate-500">
                  <p>Docs: {r.docs_summary || '—'}</p>
                  <p>Payment: {pay ? `${pay.status}${pay.verified_by ? ' by ' + pay.verified_by : ''}` : '—'}</p>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
