import React, { useState } from 'react';
import { Plus } from 'lucide-react';

// Owner & CEO screen for the public product preview. Invented people, sample amounts, one sample day.
export const TODAY = '2026-12-08';

const taka = (n) => '৳' + new Intl.NumberFormat('en-IN').format(n);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dayLabel = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${DAYS[dt.getUTCDay()]} ${d} ${MONTHS[m - 1]}${y !== 2026 ? ' ' + y : ''}`;
};
const isRealDate = (iso) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};

// ---- Finance (sample amounts; each agency sets its own fees) ----
export const FEES = { 'First payment': 25000, 'Second instalment': 40000, 'Service charge': 50000 };
// Payments collected 1-8 Dec: [consultant, type, count]
export const COLLECTED = [
  ['Nadia Islam', 'First payment', 1], ['Nadia Islam', 'Second instalment', 1], ['Nadia Islam', 'Service charge', 2],
  ['Imran Hossain', 'First payment', 2], ['Imran Hossain', 'Second instalment', 2],
  ['Tasnim Ara', 'First payment', 3], ['Tasnim Ara', 'Second instalment', 1],
  ['Karim Ahmed', 'First payment', 3]
];
export const DUE_WEEK = [['Second instalment', 5], ['Service charge', 2], ['First payment', 1]];
export const OVERDUE = [['Second instalment', 2], ['Service charge', 1]];
export const METHODS = [['bKash', 6], ['Bank transfer', 5], ['Cash', 4]];
const sumRows = (rows) => rows.reduce((s, r) => s + FEES[r[r.length - 2]] * r[r.length - 1], 0);
const countRows = (rows) => rows.reduce((s, r) => s + r[r.length - 1], 0);

// ---- Staff ----
export const STAFF = [
  { name: 'Rashed Chowdhury', role: 'Owner', students: null, waiting: 0, late: 0, today: 'Present · 09:05' },
  { name: 'Farzana Haque', role: 'CEO', students: null, waiting: 0, late: 0, today: 'No record yet' },
  { name: 'Nadia Islam', role: 'Consultant', students: 31, waiting: 1, late: 1, today: 'Present · 08:55' },
  { name: 'Imran Hossain', role: 'Consultant', students: 27, waiting: 1, late: 1, today: 'Present · 09:12' },
  { name: 'Tasnim Ara', role: 'Consultant', students: 24, waiting: 1, late: 0, today: 'On leave (approved)' },
  { name: 'Karim Ahmed', role: 'Consultant', students: 22, waiting: 0, late: 0, today: 'Present · 09:00' },
  { name: 'Rumana Akter', role: 'Accounts', students: null, waiting: 0, late: 0, today: 'Present · 09:20' }
];

// ---- Universities and deadlines ----
const START_UNIS = [
  { name: 'Hanyang University', programs: 'KLP', students: 38 },
  { name: 'Ajou University', programs: 'KLP, Master’s', students: 4 },
  { name: 'Sungkyul University', programs: 'Bachelor’s', students: 3 },
  { name: 'Mokwon University', programs: 'Bachelor’s', students: 2 },
  { name: 'Dankook University', programs: 'Bachelor’s', students: 2 },
  { name: 'Kyung Hee University', programs: 'KLP', students: 0 }
];
const TYPES = ['Application period', 'Documents', 'DHL to send', 'Tuition / SWIFT', 'VIN', 'Embassy', 'Office / holiday', 'Other'];
const START_DEADLINES = [
  { date: '2026-12-08', time: '17:00', type: 'Documents', title: 'Hanyang University KLP: documents for the March intake', uni: 'Hanyang University' },
  { date: '2026-12-09', time: '17:00', type: 'Application period', title: 'Sungkyul University Bachelor’s application', uni: 'Sungkyul University' },
  { date: '2026-12-09', time: '17:00', type: 'DHL to send', title: 'Sungkyul University: post the application papers', uni: 'Sungkyul University' },
  { date: '2026-12-11', time: '14:00', type: 'Application period', title: 'Ajou University KLP application', uni: 'Ajou University' },
  { date: '2026-12-13', time: '10:00', type: 'Embassy', title: 'Embassy submission for 1 student at VIN Application', uni: '' },
  { date: '2026-12-14', time: '16:00', type: 'Tuition / SWIFT', title: 'SWIFT copies due from 3 students at Admission & Tuition', uni: '' },
  { date: '2026-12-15', time: '14:00', type: 'Application period', title: 'Mokwon University Bachelor application', uni: 'Mokwon University' },
  { date: '2026-12-15', time: '14:00', type: 'Application period', title: 'Dankook University Bachelor application', uni: 'Dankook University' },
  { date: '2026-12-16', time: '', type: 'Office / holiday', title: 'Victory Day: office closed', uni: '' }
];

const box = 'bg-white rounded-[18px] ring-1 ring-line-warm p-5';
const input = 'h-11 w-full rounded-xl ring-1 ring-xd6d6d3 px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-jade';

const Finance = () => {
  const collected = sumRows(COLLECTED);
  const byConsultant = STAFF.filter((s) => s.role === 'Consultant').map((s) => [s.name, sumRows(COLLECTED.filter((r) => r[0] === s.name))]);
  const byType = Object.keys(FEES).map((t) => [t, countRows(COLLECTED.filter((r) => r[1] === t)), sumRows(COLLECTED.filter((r) => r[1] === t))]);
  const max = Math.max(...byConsultant.map((x) => x[1]));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          ['Collected, 1 to 8 Dec', collected, `${countRows(COLLECTED)} payments`, 'var(--color-teal-wash)', 'var(--color-teal-text)'],
          ['Due in the next 7 days', sumRows(DUE_WEEK), `${countRows(DUE_WEEK)} students`, 'var(--color-gold-wash)', 'var(--color-gold-text)'],
          ['Overdue', sumRows(OVERDUE), `${countRows(OVERDUE)} students`, 'var(--color-rose-wash)', 'var(--color-rose-text)']
        ].map(([label, amount, sub, bg, fg]) => (
          <div key={label} className="rounded-2xl p-4" style={{ background: bg }}>
            <div className="text-sm font-semibold" style={{ color: fg }}>{label}</div>
            <div className="ax-display text-[28px] font-bold mt-1">{taka(amount)}</div>
            <div className="text-xs text-grey-650">{sub}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className={box}>
          <h4 className="text-[17px] font-bold">Collected by consultant</h4>
          <div className="mt-3 space-y-2.5 text-sm">
            {byConsultant.map(([name, amount]) => (
              <div key={name}>
                <div className="flex justify-between"><span>{name}</span><strong>{taka(amount)}</strong></div>
                <div className="mt-1 h-2 rounded-full bg-xeef0f4"><div className="h-2 rounded-full bg-jade" style={{ width: `${Math.round((amount / max) * 100)}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
        <section className={box}>
          <h4 className="text-[17px] font-bold">Collected by type</h4>
          <div className="mt-3 text-sm divide-y divide-xeeeeec">
            {byType.map(([t, n, amount]) => (
              <div key={t} className="flex justify-between py-2"><span>{t} <span className="text-grey-650">× {n}</span></span><strong>{taka(amount)}</strong></div>
            ))}
            <div className="flex justify-between py-2 font-bold"><span>Total</span><span>{taka(collected)}</span></div>
          </div>
          <div className="mt-3 text-xs text-grey-650">Paid by {METHODS.map(([m, n]) => `${m} ${n}`).join(' · ')}. Sample fees; each agency sets its own.</div>
        </section>
      </div>
      <p className="text-[13px] text-grey-650">The CEO sees these totals only. Student names and receipts stay with the owner and accounts.</p>
    </div>
  );
};

const Staff = () => {
  const [staff, setStaff] = useState(STAFF);
  const [form, setForm] = useState({ name: '', role: 'Consultant' });
  const [msg, setMsg] = useState('');
  const add = (e) => {
    e.preventDefault();
    const name = form.name.trim().replace(/\s+/g, ' ');
    if (name.length < 3) return setMsg('Type the full name.');
    if (staff.some((s) => s.name.toLowerCase() === name.toLowerCase())) return setMsg(`${name} is already on the list.`);
    setStaff([...staff, { name, role: form.role, students: form.role === 'Consultant' ? 0 : null, waiting: 0, late: 0, today: 'Login link sent', added: true }]);
    setForm({ name: '', role: 'Consultant' });
    setMsg(`${name} added. They get a one-time link to set their password.`);
  };
  const consultants = staff.filter((s) => s.role === 'Consultant');
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['Staff', staff.length],
          ['Consultants', consultants.length],
          ['Present now', staff.filter((s) => s.today.startsWith('Present')).length],
          ['On leave today', staff.filter((s) => s.today.startsWith('On leave')).length]
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl p-4 bg-white ring-1 ring-line-warm"><div className="ax-display text-3xl font-bold">{v}</div><div className="text-sm font-semibold">{k}</div></div>
        ))}
      </div>
      <section className={box}>
        <h4 className="text-[17px] font-bold">Everyone in the office</h4>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[620px] text-sm text-left">
            <thead className="text-xs text-grey-650">
              <tr><th className="py-2 font-semibold">Name</th><th className="font-semibold">Role</th><th className="font-semibold">Students</th><th className="font-semibold">Requests waiting</th><th className="font-semibold">Today</th></tr>
            </thead>
            <tbody className="divide-y divide-xeeeeec">
              {staff.map((s) => (
                <tr key={s.name} style={s.added ? { background: 'var(--color-teal-wash)' } : undefined}>
                  <td className="py-2.5 font-semibold">{s.name}</td>
                  <td>{s.role}</td>
                  <td>{s.students ?? 'None'}</td>
                  <td>{s.waiting ? <span style={{ color: s.late ? 'var(--color-rose-text)' : 'var(--color-ink)' }}>{s.waiting}{s.late ? ' (over 24 h)' : ''}</span> : 'None'}</td>
                  <td>{s.today}{s.today.startsWith('On leave') && s.waiting ? <span className="block text-xs text-gold-text">Reassign {s.waiting} waiting request</span> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-2 text-xs text-grey-650">Office hours 09:00 to 18:00. “No record yet” is not the same as absent.</div>
      </section>
      <section className={box}>
        <h4 className="text-[17px] font-bold">Add staff</h4>
        <form onSubmit={add} className="mt-3 grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] gap-2.5 items-end">
          <label className="text-xs font-semibold text-grey-750">Full name
            <input className={`${input} mt-1`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sadia Rahman" />
          </label>
          <label className="text-xs font-semibold text-grey-750">Role
            <select className={`${input} mt-1`} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {['Consultant', 'Accounts', 'CEO'].map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <button className="h-11 px-4 rounded-xl bg-ink text-white text-sm font-semibold inline-flex items-center gap-1.5 justify-center"><Plus className="w-4 h-4" />Add</button>
        </form>
        {msg && <p className="mt-2 text-[13px] text-teal-text" role="status">{msg}</p>}
      </section>
    </div>
  );
};

const UnisAndDeadlines = () => {
  const [unis, setUnis] = useState(START_UNIS);
  const [deadlines, setDeadlines] = useState(START_DEADLINES);
  const [uForm, setUForm] = useState({ name: '', programs: 'KLP' });
  const [dForm, setDForm] = useState({ title: '', type: 'Application period', uni: '', date: '', time: '' });
  const [uMsg, setUMsg] = useState('');
  const [dMsg, setDMsg] = useState(['', false]);

  const addUni = (e) => {
    e.preventDefault();
    const name = uForm.name.trim().replace(/\s+/g, ' ');
    if (name.length < 3) return setUMsg('Type the university name.');
    if (unis.some((u) => u.name.toLowerCase() === name.toLowerCase())) return setUMsg(`${name} is already on the list.`);
    setUnis([...unis, { name, programs: uForm.programs, students: 0, added: true }]);
    setUForm({ name: '', programs: 'KLP' });
    setUMsg(`${name} added. It now appears in every student’s university list.`);
  };
  const addDeadline = (e) => {
    e.preventDefault();
    const title = dForm.title.trim();
    if (title.length < 3) return setDMsg(['Say what the deadline is for.', true]);
    if (!isRealDate(dForm.date)) return setDMsg(['Pick a date.', true]);
    if (dForm.date < TODAY) return setDMsg(['That date has already passed.', true]);
    const d = { ...dForm, title, added: true };
    setDeadlines([...deadlines, d].sort((a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99'))));
    setDForm({ title: '', type: 'Application period', uni: '', date: '', time: '' });
    setDMsg([`Added for ${dayLabel(d.date)}${d.uni ? `. Students at ${d.uni} are linked to it.` : '.'}`, false]);
  };
  const deadlinesFor = (name) => deadlines.filter((d) => d.uni === name && d.date >= TODAY);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      <section className={box}>
        <h4 className="text-[17px] font-bold">Universities</h4>
        <p className="text-[13px] text-grey-650 mt-1">One list for everyone, so names are never typed two ways.</p>
        <div className="mt-3 text-sm divide-y divide-xeeeeec">
          {unis.map((u) => {
            const next = deadlinesFor(u.name)[0];
            return (
              <div key={u.name} className="py-2.5 flex justify-between gap-3" style={u.added ? { background: 'var(--color-teal-wash)' } : undefined}>
                <span><strong>{u.name}</strong><span className="block text-xs text-grey-650">{u.programs} · {u.students} students</span></span>
                <span className="text-xs text-right text-grey-750">{next ? <>Next: {dayLabel(next.date)}{next.time ? ` ${next.time}` : ''}</> : 'No deadline yet'}</span>
              </div>
            );
          })}
        </div>
        <form onSubmit={addUni} className="mt-4 grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] gap-2.5 items-end">
          <label className="text-xs font-semibold text-grey-750">University name
            <input className={`${input} mt-1`} value={uForm.name} onChange={(e) => setUForm({ ...uForm, name: e.target.value })} placeholder="e.g. Sejong University" />
          </label>
          <label className="text-xs font-semibold text-grey-750">Program
            <select className={`${input} mt-1`} value={uForm.programs} onChange={(e) => setUForm({ ...uForm, programs: e.target.value })}>
              {['KLP', 'EAP', 'Bachelor’s', 'Master’s', 'PhD'].map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <button className="h-11 px-4 rounded-xl bg-ink text-white text-sm font-semibold inline-flex items-center gap-1.5 justify-center"><Plus className="w-4 h-4" />Add</button>
        </form>
        {uMsg && <p className="mt-2 text-[13px] text-teal-text" role="status">{uMsg}</p>}
      </section>

      <section className={box}>
        <h4 className="text-[17px] font-bold">Deadlines</h4>
        <p className="text-[13px] text-grey-650 mt-1">University dates, tuition, embassy, office holidays: anything with a date.</p>
        <div className="mt-3 text-sm divide-y divide-xeeeeec max-h-[360px] overflow-y-auto pr-1">
          {deadlines.map((d, i) => (
            <div key={d.date + d.title + i} className="py-2.5 flex gap-3" style={d.added ? { background: 'var(--color-teal-wash)' } : undefined}>
              <span className="w-[92px] shrink-0 text-xs font-semibold" style={{ color: d.date === TODAY ? 'var(--color-rose-text)' : 'var(--color-grey-750)' }}>
                {d.date === TODAY ? 'Today' : dayLabel(d.date)}{d.time ? <span className="block font-normal">{d.time}</span> : <span className="block font-normal">All day</span>}
              </span>
              <span className="min-w-0"><strong>{d.title}</strong><span className="block text-xs text-grey-650">{d.type}{d.uni ? ` · ${d.uni}` : ''}</span></span>
            </div>
          ))}
        </div>
        <form onSubmit={addDeadline} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="text-xs font-semibold text-grey-750 sm:col-span-2">What is it for?
            <input className={`${input} mt-1`} value={dForm.title} onChange={(e) => setDForm({ ...dForm, title: e.target.value })} placeholder="e.g. Kyung Hee University KLP application" />
          </label>
          <label className="text-xs font-semibold text-grey-750">Type
            <select className={`${input} mt-1`} value={dForm.type} onChange={(e) => setDForm({ ...dForm, type: e.target.value })}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold text-grey-750">University (if any)
            <select className={`${input} mt-1`} value={dForm.uni} onChange={(e) => setDForm({ ...dForm, uni: e.target.value })}>
              <option value="">None</option>
              {unis.map((u) => <option key={u.name}>{u.name}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold text-grey-750">Date
            <input type="date" min={TODAY} className={`${input} mt-1`} value={dForm.date} onChange={(e) => setDForm({ ...dForm, date: e.target.value })} />
          </label>
          <label className="text-xs font-semibold text-grey-750">Time (optional)
            <input type="time" className={`${input} mt-1`} value={dForm.time} onChange={(e) => setDForm({ ...dForm, time: e.target.value })} />
          </label>
          <button className="sm:col-span-2 h-11 rounded-xl bg-ink text-white text-sm font-semibold inline-flex items-center gap-1.5 justify-center"><Plus className="w-4 h-4" />Add deadline</button>
        </form>
        {dMsg[0] && <p className="mt-2 text-[13px]" style={{ color: dMsg[1] ? 'var(--color-rose-text)' : 'var(--color-teal-text)' }} role="status">{dMsg[0]}</p>}
      </section>
    </div>
  );
};

const PARTS = [['finance', 'Finance'], ['staff', 'Staff'], ['unis', 'Universities & deadlines']];

export const ExecView = () => {
  const [part, setPart] = useState('finance');
  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs font-medium text-grey-650">Sample day: Tuesday, 8 December 2026. Invented people and sample amounts.</div>
        <h3 className="ax-display text-2xl sm:text-[28px] font-semibold mt-1">Owner and CEO: money, people and dates</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {PARTS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setPart(id)}
            aria-pressed={part === id}
            className={`h-10 px-4 rounded-xl text-sm font-semibold ring-1 transition ${part === id ? 'bg-gold ring-gold text-ink' : 'bg-white ring-line-warm text-grey-700'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {part === 'finance' && <Finance />}
      {part === 'staff' && <Staff />}
      {part === 'unis' && <UnisAndDeadlines />}
    </div>
  );
};
