import { useCallback, useEffect, useState } from 'react';
import { db, say } from './lib.js';

const ROLES = { owner: 'Owner', ceo: 'CEO (totals only)', consultant: 'Consultant', accounts: 'Accounts' };

// Owner only: the team, their roles, and one-time login links (the person chooses their own password).
export default function Staff({ me }) {
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState(null);
  const [links, setLinks] = useState({});
  const [emails, setEmails] = useState({});
  const [busy, setBusy] = useState(null);
  const [add, setAdd] = useState({ full_name: '', role: 'consultant', email: '' });

  const load = useCallback(async () => {
    const { data, error } = await db.from('staff').select('id, full_name, role, active, email, user_id').order('role').order('full_name');
    if (error) setMsg({ bad: true, text: say(error) }); else setRows(data);
  }, []);
  useEffect(() => { load(); }, [load]);

  const makeLink = async (s) => {
    setBusy(s.id); setMsg(null);
    const email = (emails[s.id] ?? s.email ?? '').trim();
    const { data, error } = await db.functions.invoke('portal-invite', { body: { staff_id: s.id, email, redirect_to: `${window.location.origin}/?setpw=1` } });
    setBusy(null);
    if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch { /* keep */ } setMsg({ bad: true, text: m }); return; }
    setLinks({ ...links, [s.id]: data.link }); load();
  };
  const toggle = async (s) => {
    const { error } = await db.from('staff').update({ active: !s.active }).eq('id', s.id);
    if (error) setMsg({ bad: true, text: say(error) }); else load();
  };
  const create = async (e) => {
    e.preventDefault(); setMsg(null);
    const { error } = await db.from('staff').insert({ agency_id: me.agency_id, full_name: add.full_name.trim(), role: add.role, email: add.email.trim() || null });
    if (error) setMsg({ bad: true, text: say(error) }); else { setAdd({ full_name: '', role: 'consultant', email: '' }); setMsg({ text: 'Added. Make their login link below.' }); load(); }
  };

  if (!rows) return <p className="text-sm text-slate-500">{msg?.text || 'Loading…'}</p>;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Staff</h1>
        <p className="mt-1 text-sm text-slate-500">Each person gets a one-time link and chooses their own password. Switch off a leaver at once; their history stays.</p>
      </div>
      {msg && <p role={msg.bad ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${msg.bad ? 'bg-rose-wash text-rose-text' : 'bg-teal-wash text-teal-text'}`}>{msg.text}</p>}

      <ul className="space-y-2">
        {rows.map((s) => (
          <li key={s.id} className={`card p-4 ${s.active ? '' : 'opacity-60'}`}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="font-medium">{s.full_name}</span>
              <span className="chip bg-slate-100 text-slate-600">{ROLES[s.role]}</span>
              <span className="text-xs text-slate-500">{s.user_id ? (s.email ? `login: ${s.email}` : 'has a login') : 'no login yet'}</span>
              {s.id !== me.id && <button className="btn-line ml-auto px-2.5 py-1 text-xs" onClick={() => toggle(s)}>{s.active ? 'Switch off' : 'Switch on'}</button>}
            </div>
            {s.id !== me.id && s.active && (
              <div className="mt-3 flex flex-wrap items-end gap-2">
                <label className="block grow sm:grow-0"><span className="label">Email for login</span>
                  <input className="field mt-1 sm:w-72" type="email" value={emails[s.id] ?? s.email ?? ''} onChange={(e) => setEmails({ ...emails, [s.id]: e.target.value })} placeholder="name@office.example" /></label>
                <button className="btn-dark px-3 py-2 text-xs" disabled={busy === s.id} onClick={() => makeLink(s)}>{busy === s.id ? 'Making…' : s.user_id ? 'New one-time link' : 'Make login'}</button>
              </div>
            )}
            {links[s.id] && (
              <div className="mt-2 space-y-2">
                <input readOnly className="field text-xs" value={links[s.id]} onFocus={(e) => e.target.select()} aria-label={`One-time link for ${s.full_name}`} />
                <div className="flex flex-wrap gap-2">
                  <button className="btn-line px-2.5 py-1 text-xs" onClick={() => navigator.clipboard.writeText(links[s.id])}>Copy link</button>
                  <a className="btn-line px-2.5 py-1 text-xs" href={`https://wa.me/?text=${encodeURIComponent('Your ASTRON login: open this link once (on the office Wi-Fi) and choose your password. ' + links[s.id])}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>
                </div>
                <p className="text-xs text-slate-500">Works once. After that they sign in with {emails[s.id] ?? s.email} and their own password.</p>
              </div>
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={create} className="card grid gap-3 p-4 sm:grid-cols-4 sm:items-end">
        <label className="block sm:col-span-2"><span className="label">Add a person: full name</span>
          <input className="field mt-1" value={add.full_name} onChange={(e) => setAdd({ ...add, full_name: e.target.value })} required minLength={2} /></label>
        <label className="block"><span className="label">Role</span>
          <select className="field mt-1" value={add.role} onChange={(e) => setAdd({ ...add, role: e.target.value })}>
            {Object.entries(ROLES).filter(([k]) => k !== 'owner').map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <button className="btn-dark">Add</button>
      </form>
    </div>
  );
}
