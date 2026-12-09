import { useCallback, useEffect, useMemo, useState } from 'react';
import { Copy } from 'lucide-react';
import { db, say } from './lib.js';
import { changed } from './Notify.jsx';

export const PROGRAMS = ["Master's Degree", "Bachelor's Degree", 'KLP', 'EAP', 'PhD Program'];
const STATUS = { new: 'New', no_answer: 'No answer', wrong_number: 'Wrong number', consulted: 'Consulted', file_opened: 'File opened', closed: 'Closed' };
const hours = (t) => (Date.now() - new Date(t).getTime()) / 36e5;
const ago = (t) => { const h = hours(t); return h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : h < 48 ? `${Math.round(h)} h` : `${Math.round(h / 24)} days`; };

// Consultation requests from the public form. The owner sees all and decides who takes each program;
// a consultant sees only their own. A new request not answered in 24 hours turns red.
export default function Requests({ me }) {
  const owner = me.role === 'owner';
  const [rows, setRows] = useState(null);
  const [staff, setStaff] = useState([]);
  const [rot, setRot] = useState([]);
  const [status, setStatus] = useState('open');
  const [who, setWho] = useState('');
  const [msg, setMsg] = useState(null);
  const [notes, setNotes] = useState({});

  const load = useCallback(async () => {
    const r = await db.from('consult_requests').select('*').order('created_at', { ascending: false }).limit(500);
    if (r.error) return setMsg({ bad: true, text: say(r.error) });
    setRows(r.data);
    if (owner) {
      const s = await db.from('staff').select('id, full_name, role, active').eq('active', true).in('role', ['consultant', 'owner']).order('full_name');
      setStaff(s.data || []);
      const t = await db.from('consult_rotation').select('program, staff_id');
      setRot(t.data || []);
    }
  }, [owner]);
  useEffect(() => { load(); }, [load]);

  const act = async (fn, ok) => { setMsg(null); const { error } = await fn(); if (error) setMsg({ bad: true, text: say(error) }); else { if (ok) setMsg({ text: ok }); load(); changed(); } };
  const name = (id) => staff.find((s) => s.id === id)?.full_name || (id === me.id ? me.full_name : '—');
  const shown = useMemo(() => (rows || []).filter((r) => (status === 'open' ? ['new', 'no_answer', 'consulted'].includes(r.status) : !status || r.status === status) && (!who || r.consultant_id === who)), [rows, status, who]);
  const late = (rows || []).filter((r) => r.status === 'new' && hours(r.created_at) > 24).length;

  const ticked = (p, id) => rot.some((x) => x.program === p && x.staff_id === id);
  const tick = (p, id) => act(() => (ticked(p, id)
    ? db.from('consult_rotation').delete().match({ program: p, staff_id: id })
    : db.from('consult_rotation').insert({ agency_id: me.agency_id, program: p, staff_id: id })));
  // Who is next: fewest new requests for the program, then longest since the last one (same rule as the database).
  const nextFor = (p) => {
    const pool = staff.filter((s) => ticked(p, s.id));
    const list = pool.length ? pool : staff.filter((s) => s.role === 'consultant');
    const stat = (id) => { const mine = (rows || []).filter((r) => r.program === p && r.consultant_id === id && !r.repeat_of); return [mine.length, Math.max(0, ...mine.map((r) => +new Date(r.assigned_at || r.created_at)))]; };
    return [...list].sort((a, b) => stat(a.id)[0] - stat(b.id)[0] || stat(a.id)[1] - stat(b.id)[1])[0];
  };
  const formLink = `${window.location.origin}/#/apply`;

  if (!rows) return <p className="text-sm text-slate-500">{msg?.text || 'Loading…'}</p>;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Consultation requests</h1>
          <p className="mt-1 text-sm text-slate-500">{owner ? 'Everyone\'s requests. New ones are shared out in turn per program.' : 'Requests given to you.'} {late > 0 && <span className="font-medium text-rose-text">{late} waiting over 24 h.</span>}</p>
        </div>
        <button className="btn-line text-xs" onClick={() => { navigator.clipboard.writeText(formLink); setMsg({ text: 'Form link copied: ' + formLink }); }}><Copy size={14} aria-hidden="true" />Copy public form link</button>
      </div>
      {msg && <p role={msg.bad ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${msg.bad ? 'bg-rose-wash text-rose-text' : 'bg-teal-wash text-teal-text'}`}>{msg.text}</p>}

      {owner && (
        <details className="card p-4">
          <summary className="cursor-pointer text-sm font-semibold">Who gets new requests</summary>
          <p className="mt-2 text-xs text-slate-500">Tick the consultants for each program. Each new person goes to the ticked consultant with the fewest so far (ties: longest since the last). The same person asking again within 90 days stays with their consultant. Nobody ticked: every consultant takes turns.</p>
          <div className="mt-3 space-y-3">
            {PROGRAMS.map((p) => (
              <div key={p}>
                <p className="text-sm font-medium">{p} <span className="font-normal text-slate-500">· next: {nextFor(p)?.full_name || 'no consultant yet'}</span></p>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                  {staff.map((s) => (
                    <label key={s.id} className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={ticked(p, s.id)} onChange={() => tick(p, s.id)} />{s.full_name}</label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </details>
      )}

      <div className="card grid gap-3 p-4 sm:grid-cols-2">
        <label className="block"><span className="label">Status</span>
          <select className="field mt-1" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="open">Still open</option><option value="">All</option>{Object.entries(STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        {owner && <label className="block"><span className="label">Consultant</span>
          <select className="field mt-1" value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">Everyone</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}</select></label>}
      </div>

      <p className="text-sm text-slate-500" aria-live="polite">{shown.length} shown</p>
      <ul className="space-y-2">
        {shown.map((r) => {
          const red = r.status === 'new' && hours(r.created_at) > 24;
          return (
            <li key={r.id} className={`card p-4 ${red ? 'border-rose-text/40' : ''}`}>
              <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
                <div className="min-w-0">
                  <p className="font-medium">{r.full_name} {r.repeat_of && <span className="chip bg-slate-100 text-slate-600">asked again</span>}</p>
                  <p className="text-sm text-slate-600">{r.program}{r.intake ? ` · ${r.intake}` : ''}{r.city ? ` · ${r.city}` : ''}</p>
                  <p className="text-sm"><a className="text-cobalt underline" href={`tel:${r.phone}`}>{r.phone}</a>{r.email ? ` · ${r.email}` : ''}</p>
                </div>
                <div className="ml-auto text-right text-xs">
                  <p className={red ? 'font-semibold text-rose-text' : 'text-slate-500'}>{ago(r.created_at)} ago</p>
                  <p className="text-slate-500">{owner ? '' : 'yours'}</p>
                </div>
              </div>
              {(r.education || r.english_test || r.message) && <p className="mt-2 text-xs text-slate-600">{[r.education, r.english_test && `English: ${r.english_test}`, r.message].filter(Boolean).join(' · ')}</p>}
              <div className="mt-3 flex flex-wrap items-end gap-2">
                {owner && <label className="block"><span className="label">Consultant</span>
                  <select className="field mt-1 w-44 py-1 text-xs" value={r.consultant_id || ''} onChange={(e) => act(() => db.from('consult_requests').update({ consultant_id: e.target.value || null, assigned_at: new Date().toISOString() }).eq('id', r.id), 'Reassigned.')}>
                    <option value="">Nobody</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}</select></label>}
                {!owner && <span className="text-xs text-slate-500">Consultant: {name(r.consultant_id)}</span>}
                <label className="block"><span className="label">Status</span>
                  <select className="field mt-1 w-36 py-1 text-xs" value={r.status} disabled={r.status === 'file_opened'} onChange={(e) => act(() => db.from('consult_requests').update({ status: e.target.value }).eq('id', r.id))}>
                    {Object.entries(STATUS).filter(([k]) => k !== 'file_opened' || r.status === 'file_opened').map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
                <label className="block grow"><span className="label">Remark</span>
                  <input className="field mt-1 py-1 text-xs" value={notes[r.id] ?? r.remarks ?? ''} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} placeholder="What they said, next call…" /></label>
                <button className="btn-line px-2.5 py-1.5 text-xs" onClick={() => act(() => db.from('consult_requests').update({ remarks: notes[r.id] ?? r.remarks }).eq('id', r.id), 'Remark saved.')}>Save</button>
                {r.student_id
                  ? <a className="btn-line px-2.5 py-1.5 text-xs" href={`#/student/${r.student_id}`}>Open student file</a>
                  : <button className="btn-dark px-2.5 py-1.5 text-xs" onClick={async () => { const { data, error } = await db.rpc('open_file_from_request', { p_request: r.id }); if (error) setMsg({ bad: true, text: say(error) }); else window.location.hash = `#/student/${data}`; }}>Open a student file</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
