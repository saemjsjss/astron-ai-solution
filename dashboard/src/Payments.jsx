import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { db, stageName, taka, say } from './lib.js';

// Accounts staff and the owner: every payment with the student's name and ID only (no passport, family, documents).
export default function Payments({ me }) {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [msg, setMsg] = useState(null);
  const load = useCallback(async () => {
    const { data, error } = await db.from('accounts_payments').select('*').order('created_at', { ascending: false });
    if (error) setMsg({ bad: true, text: say(error) }); else setRows(data);
  }, []);
  useEffect(() => { load(); }, [load]);
  const shown = useMemo(() => (rows || []).filter((p) => (!status || p.status === status) && (!q || `${p.full_name} ${p.hangeul_student_id}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, status]);
  const verify = async (p) => {
    setMsg(null);
    const { error } = await db.rpc('verify_payment', { p_payment: p.id });
    if (error) setMsg({ bad: true, text: say(error) }); else { setMsg({ text: `Verified by ${me.full_name}.` }); load(); }
  };
  if (!rows) return <p className="text-sm text-slate-500">{msg?.text || 'Loading…'}</p>;
  const total = shown.filter((p) => p.status === 'verified').reduce((s, p) => s + Number(p.amount || 0), 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-2xl font-semibold">Payments</h1>
        <p className="text-sm text-slate-500">{shown.length} shown · verified {taka(total)}</p>
      </div>
      {msg && <p role={msg.bad ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${msg.bad ? 'bg-rose-wash text-rose-text' : 'bg-teal-wash text-teal-text'}`}>{msg.text}</p>}
      <div className="card grid gap-3 p-4 sm:grid-cols-2">
        <label className="block"><span className="label">Search</span>
          <span className="relative mt-1 block"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
            <input className="field pl-8" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or student ID" /></span></label>
        <label className="block"><span className="label">Status</span>
          <select className="field mt-1" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option><option value="pending">Waiting to verify</option><option value="verified">Verified</option><option value="rejected">Rejected</option></select></label>
      </div>
      <ul className="space-y-2">
        {shown.map((p) => (
          <li key={p.id} className="card flex flex-wrap items-center gap-x-4 gap-y-1 p-4 text-sm">
            <div className="min-w-0">
              <p className="font-medium">{p.full_name}</p>
              <p className="text-xs text-slate-500">{p.hangeul_student_id || '—'} · {stageName(p.stage)}</p>
            </div>
            <span className="tabular-nums font-medium">{taka(p.amount)}</span>
            <span className="text-slate-500">{p.method || 'method not recorded'}</span>
            <span className={`chip ${p.status === 'verified' ? 'bg-teal-wash text-teal-text' : p.status === 'rejected' ? 'bg-rose-wash text-rose-text' : 'bg-gold-wash text-gold-deep'}`}>{p.status}</span>
            {p.verified_by && <span className="text-xs text-slate-500">by {p.verified_by}</span>}
            {p.status !== 'verified' && <button className="btn-dark ml-auto px-2.5 py-1 text-xs" onClick={() => verify(p)}>Verify</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
