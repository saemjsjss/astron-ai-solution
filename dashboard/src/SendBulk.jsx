import { useEffect, useState } from 'react';
import { Upload, X, Check } from 'lucide-react';
import { db, say, SENT_KINDS } from './lib.js';

// Send many files at once (e.g. the SWIFT copies a university emails in one batch). Each file goes to one
// student. ASTRON suggests the student from the file name (HNG ID, passport number or full name); a person
// checks every row before sending. A file with no clear match is left for a person to choose.
const clean = (t) => String(t || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();

export function guessStudent(fileName, students) {
  const name = clean(fileName.replace(/\.[^.]+$/, ''));
  const flat = name.replace(/ /g, '');
  // 1. HNG ID: HNG-2026-310, HNG 2026 310, HNG2026310
  const byId = students.filter((s) => s.hangeul_student_id && flat.includes(clean(s.hangeul_student_id).replace(/ /g, '')));
  if (byId.length === 1) return { id: byId[0].id, how: 'HNG ID' };
  // 2. Passport number
  const byPp = students.filter((s) => s.passport_number && s.passport_number.length >= 6 && flat.includes(clean(s.passport_number).replace(/ /g, '')));
  if (byPp.length === 1) return { id: byPp[0].id, how: 'passport number' };
  // 3. Every word of the student's name appears in the file name
  const words = new Set(name.split(' '));
  const byName = students.filter((s) => { const w = clean(s.full_name).split(' ').filter(Boolean); return w.length > 0 && w.every((x) => words.has(x)); });
  if (byName.length === 1) return { id: byName[0].id, how: 'name' };
  return { id: '', how: byName.length > 1 ? `${byName.length} students match, choose one` : 'no match, choose the student' };
}

export default function SendBulk() {
  const [students, setStudents] = useState([]);
  const [kind, setKind] = useState('swift');
  const [note, setNote] = useState('');
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [over, setOver] = useState(false);

  useEffect(() => {
    db.from('students').select('id, full_name, hangeul_student_id, passport_number, agency_id, user_id').order('full_name')
      .then(({ data, error }) => (error ? setMsg({ bad: true, text: say(error) }) : setStudents(data)));
  }, []);

  const add = (files) => {
    const list = [...files].filter((f) => /pdf|image/.test(f.type) || /\.(pdf|jpe?g|png)$/i.test(f.name));
    setMsg(null);
    setRows((r) => [...r, ...list.map((f, i) => ({ key: `${Date.now()}_${i}_${f.name}`, file: f, ...guessStudent(f.name, students), state: 'ready' }))]);
  };
  const setRow = (key, patch) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const ready = rows.filter((r) => r.state !== 'sent');
  const unchosen = ready.filter((r) => !r.id).length;
  const repeated = new Set(ready.map((r) => r.id).filter((id, i, a) => id && a.indexOf(id) !== i));

  const sendAll = async () => {
    setBusy(true); setMsg(null);
    let ok = 0; let bad = 0;
    for (const r of ready) {
      const s = students.find((x) => x.id === r.id);
      setRow(r.key, { state: 'sending' });
      const key = `${s.id}/sent/${Date.now()}_${r.file.name.replace(/[^\w.\-]+/g, '_')}`;
      const up = await db.storage.from('student-files').upload(key, r.file, { contentType: r.file.type || undefined });
      const done = up.error ? up : await db.from('sent_files').insert({ agency_id: s.agency_id, student_id: s.id, kind, title: note.trim() || null, storage_path: key, file_name: r.file.name });
      if (done.error) { bad += 1; setRow(r.key, { state: 'failed', err: say(done.error) }); } else { ok += 1; setRow(r.key, { state: 'sent' }); }
    }
    setBusy(false);
    setMsg(bad ? { bad: true, text: `${ok} sent, ${bad} not sent. See the rows marked in red.` } : { text: `${ok} file${ok === 1 ? '' : 's'} sent. Each student sees only their own in their portal.` });
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Send files</h1>
        <p className="text-sm text-slate-500">Add many files at once, for example the SWIFT copies a university sent together. ASTRON suggests the student from each file name (HNG ID, passport number or full name). Check every row, then send. Each student sees only their own file.</p>
      </div>
      {msg && <p role={msg.bad ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${msg.bad ? 'bg-rose-wash text-rose-text' : 'bg-teal-wash text-teal-text'}`}>{msg.text}</p>}

      <section className="card space-y-4 p-5">
        <div className="flex flex-wrap items-end gap-3">
          <label className="block"><span className="label">What are these files</span>
            <select className="field mt-1 w-48" value={kind} onChange={(e) => setKind(e.target.value)} disabled={busy}>{Object.entries(SENT_KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label className="block"><span className="label">Note for every student (optional)</span>
            <input className="field mt-1 w-72" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Jungwon University SWIFT copy" disabled={busy} /></label>
        </div>
        <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
          className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-8 text-center text-sm ${over ? 'border-ink bg-slate-50' : 'border-line'}`}>
          <Upload size={20} aria-hidden="true" />
          <span className="font-medium">Drop files here, or click to choose</span>
          <span className="text-xs text-slate-500">PDF or pictures. Name each file with the student's HNG ID or full name for the best match.</span>
          <input type="file" multiple accept="image/*,application/pdf" className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ''; }} disabled={busy || students.length === 0} />
        </label>
      </section>

      {rows.length > 0 && (
        <section className="card p-5">
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.key} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                <span className="min-w-[14rem] flex-1 truncate font-medium" title={r.file.name}>{r.file.name}</span>
                <label><span className="sr-only">Student for {r.file.name}</span>
                  <select className={`field w-72 py-1 text-xs ${!r.id || repeated.has(r.id) ? 'border-rose-text' : ''}`} value={r.id} disabled={busy || r.state === 'sent'}
                    onChange={(e) => setRow(r.key, { id: e.target.value, how: 'chosen by you', state: 'ready', err: null })}>
                    <option value="">Choose the student…</option>
                    {students.map((s) => <option key={s.id} value={s.id}>{s.full_name} · {s.hangeul_student_id}{s.user_id ? '' : ' (no portal login)'}</option>)}
                  </select></label>
                <span className={`w-48 text-xs ${!r.id ? 'text-rose-text' : 'text-slate-500'}`}>
                  {r.state === 'sent' ? <span className="inline-flex items-center gap-1 text-teal-text"><Check size={14} aria-hidden="true" />Sent</span>
                    : r.state === 'sending' ? 'Sending…' : r.state === 'failed' ? <span className="text-rose-text">{r.err}</span>
                      : repeated.has(r.id) ? <span className="text-rose-text">Same student as another file</span> : `Matched by ${r.how}`.replace('Matched by no match', 'No match').replace(/Matched by (\d+ students)/, '$1')}
                </span>
                {r.state !== 'sent' && <button type="button" className="btn-line px-2 py-1" onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))} disabled={busy} aria-label={`Remove ${r.file.name}`}><X size={14} aria-hidden="true" /></button>}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className="btn-dark" onClick={sendAll} disabled={busy || ready.length === 0 || unchosen > 0}>
              {busy ? 'Sending…' : `Send ${ready.length} file${ready.length === 1 ? '' : 's'} as ${SENT_KINDS[kind]}`}</button>
            {unchosen > 0 && <span className="text-sm text-rose-text">{unchosen} file{unchosen === 1 ? '' : 's'} still need a student.</span>}
            {unchosen === 0 && repeated.size > 0 && <span className="text-sm text-gold-deep">Two files go to the same student. Check that is right.</span>}
            {rows.some((r) => r.state === 'sent') && !busy && <button className="btn-line" onClick={() => setRows((x) => x.filter((y) => y.state !== 'sent'))}>Clear sent</button>}
          </div>
        </section>
      )}
    </div>
  );
}
