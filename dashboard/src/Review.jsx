import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, X, ExternalLink, ArrowLeft, Undo2, FileWarning } from 'lucide-react';
import { db, say } from './lib.js';
import { changed } from './Notify.jsx';

// Document review queue: every document waiting for a staff check, oldest first, with the file
// beside it and Approve / Reject in one place. Consultants see their own students (row security);
// the owner sees everyone's and can filter by consultant.

const TO_CHECK = ['checking', 'resubmitted', 'waiting_staff'];
const REASONS = ['Blurry or hard to read', 'Wrong document', 'Pages missing', 'Expired', 'Name does not match passport', 'Needs notary or attestation'];
const docName = (d) => (d.label || d.doc_type || '').replace(/\s*\(PLACEHOLDER.*$/, '').replace(/\s+(Resubmitted|Uploaded|Checking|Approved|Rejected)$/i, '').replace(/_/g, ' ');
const when = (s) => { const t = Date.parse(String(s || '').replace(',', '')); return Number.isNaN(t) ? null : t; };
function ago(s) {
  const t = when(s); if (t == null) return '';
  const d = Math.floor((Date.now() - t) / 86400000);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
}
const isImage = (p) => /\.(jpe?g|png|gif|webp)$/i.test(p || '');

function Preview({ doc }) {
  const [url, setUrl] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let live = true; setUrl(null); setErr('');
    db.storage.from('student-files').createSignedUrl(doc.storage_path, 900).then(({ data, error }) => {
      if (!live) return; if (error) setErr(say(error)); else setUrl(data.signedUrl);
    });
    return () => { live = false; };
  }, [doc.storage_path]);
  if (err) return <p className="rounded-lg bg-rose-wash p-3 text-sm text-rose-text">Could not open the file: {err}</p>;
  if (!url) return <div className="grid h-[60vh] place-items-center rounded-lg bg-slate-50 text-sm text-slate-500">Loading the file…</div>;
  return (
    <div>
      {isImage(doc.storage_path)
        ? <div className="max-h-[70vh] overflow-auto rounded-lg border border-line bg-slate-50"><img src={url} alt={`${docName(doc)} of ${doc.student.full_name}`} className="mx-auto max-w-full" /></div>
        : <iframe src={url} title={`${docName(doc)} of ${doc.student.full_name}`} className="h-[70vh] w-full rounded-lg border border-line bg-slate-50" />}
      <a href={url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:underline">
        <ExternalLink size={12} aria-hidden="true" />Open in a new tab</a>
    </div>
  );
}

function Decide({ doc, onApprove, onReject, busy }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const box = useRef(null);
  useEffect(() => { setRejecting(false); setReason(''); }, [doc.id]);
  useEffect(() => { if (rejecting) box.current?.focus(); }, [rejecting]);
  useEffect(() => {
    const key = (e) => {
      if (e.target.closest('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'a' && !rejecting) { e.preventDefault(); onApprove(); }
      if (e.key === 'r' && !rejecting) { e.preventDefault(); setRejecting(true); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [rejecting, onApprove]);

  if (!rejecting) return (
    <div className="flex flex-wrap gap-2">
      <button className="btn-dark inline-flex items-center gap-1.5" disabled={busy} onClick={onApprove}><Check size={16} aria-hidden="true" />Approve <kbd className="ml-1 hidden text-xs opacity-60 sm:inline">A</kbd></button>
      <button className="btn-line inline-flex items-center gap-1.5 text-rose-text" disabled={busy} onClick={() => setRejecting(true)}><X size={16} aria-hidden="true" />Reject <kbd className="ml-1 hidden text-xs opacity-60 sm:inline">R</kbd></button>
    </div>
  );
  return (
    <form className="space-y-2 rounded-lg border border-rose-200 bg-rose-wash/40 p-3" onSubmit={(e) => { e.preventDefault(); if (reason.trim()) onReject(reason.trim()); }}>
      <p className="text-sm font-medium">Why? The student sees this and uploads again.</p>
      <div className="flex flex-wrap gap-1.5">
        {REASONS.map((r) => <button type="button" key={r} className={`chip border ${reason === r ? 'border-rose-text bg-rose-wash text-rose-text' : 'border-line bg-white text-slate-600 hover:border-slate-300'}`} onClick={() => setReason(r)}>{r}</button>)}
      </div>
      <label className="block"><span className="sr-only">Reason</span>
        <textarea ref={box} className="field min-h-[3.5rem]" placeholder="Or write it in your own words (English or বাংলা)" value={reason} onChange={(e) => setReason(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') setRejecting(false); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (reason.trim()) onReject(reason.trim()); } }} /></label>
      <div className="flex gap-2">
        <button className="btn-dark bg-rose-text" disabled={busy || !reason.trim()}>Reject and tell the student</button>
        <button type="button" className="btn-line" onClick={() => setRejecting(false)}>Cancel</button>
      </div>
    </form>
  );
}

export default function Review({ me }) {
  const [docs, setDocs] = useState(null);
  const [staff, setStaff] = useState([]);
  const [checkedToday, setCheckedToday] = useState([]);
  const [who, setWho] = useState('all');
  const [type, setType] = useState('all');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);   // { text, undo }
  const [error, setError] = useState('');
  const owner = me.role === 'owner';

  const load = useCallback(async () => {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const [d, s, t] = await Promise.all([
      db.from('documents').select('id, student_id, doc_type, label, status, storage_path, uploaded_at, previous_reason, student:students(id, full_name, hangeul_student_id, consultant_id)').in('status', TO_CHECK),
      db.from('staff').select('id, full_name, role'),
      db.from('documents').select('id, status, reviewed_by').gte('reviewed_at', start.toISOString()),
    ]);
    if (d.error) return setError(say(d.error));
    setDocs(d.data.sort((a, b) => (when(a.uploaded_at) ?? 0) - (when(b.uploaded_at) ?? 0)));
    setStaff(s.data || []); setCheckedToday(t.data || []);
  }, []);
  useEffect(() => { load(); }, [load]);
  // Opened from a notification: show that document.
  useEffect(() => {
    const pick = () => { const id = sessionStorage.getItem('review-doc'); if (id) { sessionStorage.removeItem('review-doc'); setWho('all'); setType('all'); setQ(''); setSel(id); } };
    pick(); window.addEventListener('astron:open-doc', pick);
    return () => window.removeEventListener('astron:open-doc', pick);
  }, []);

  const name = (id) => staff.find((x) => x.id === id)?.full_name;
  const consultants = staff.filter((x) => x.role === 'consultant');
  const types = useMemo(() => [...new Set((docs || []).map(docName))].sort(), [docs]);
  const shown = useMemo(() => (docs || []).filter((d) =>
    (who === 'all' || (who === 'none' ? !d.student.consultant_id : d.student.consultant_id === who))
    && (type === 'all' || docName(d) === type)
    && (!q || `${d.student.full_name} ${d.student.hangeul_student_id || ''}`.toLowerCase().includes(q.toLowerCase()))), [docs, who, type, q]);
  const withFile = shown.filter((d) => d.storage_path);
  const noFile = shown.filter((d) => !d.storage_path);
  const current = withFile.find((d) => d.id === sel) || null;

  // Keep a document open on wide screens; on phones the list shows until one is picked.
  useEffect(() => {
    if (!sel && withFile.length && window.matchMedia('(min-width: 1024px)').matches) setSel(withFile[0].id);
  }, [sel, withFile]);
  useEffect(() => {
    const key = (e) => {
      if (e.target.closest('input, textarea, select') || !withFile.length) return;
      const i = withFile.findIndex((d) => d.id === sel);
      if (e.key === 'j' || e.key === 'ArrowDown') { e.preventDefault(); setSel(withFile[Math.min(i + 1, withFile.length - 1)].id); }
      if (e.key === 'k' || e.key === 'ArrowUp') { e.preventDefault(); setSel(withFile[Math.max(i - 1, 0)].id); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [sel, withFile]);

  const decide = useCallback(async (doc, status, reason) => {
    setBusy(true); setError('');
    const { error: err } = await db.from('documents').update(status === 'rejected' ? { status, reason } : { status }).eq('id', doc.id);
    setBusy(false);
    if (err) return setError(say(err));
    changed();
    const i = withFile.findIndex((d) => d.id === doc.id);
    const next = withFile[i + 1] || withFile[i - 1];
    setDocs((all) => all.filter((d) => d.id !== doc.id));
    setCheckedToday((c) => [...c, { id: doc.id, status, reviewed_by: me.id }]);
    setSel(next && window.matchMedia('(min-width: 1024px)').matches ? next.id : null);
    setToast({
      text: `${status === 'approved' ? 'Approved' : 'Rejected'}: ${docName(doc)} of ${doc.student.full_name}`,
      undo: async () => {
        const r = await db.from('documents').update({ status: doc.status, reason: null }).eq('id', doc.id);
        if (r.error) return setError(say(r.error));
        setToast(null); setSel(doc.id); load(); changed();
      },
    });
  }, [withFile, me.id, load]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 8000); return () => clearTimeout(t); }, [toast]);

  if (error && !docs) return <p className="rounded-lg bg-rose-wash p-3 text-sm text-rose-text">{error}</p>;
  if (!docs) return <p className="text-sm text-slate-500">Loading…</p>;
  const mine = checkedToday.filter((c) => c.reviewed_by === me.id).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
        <div>
          <h1 className="text-xl font-semibold">Documents to check</h1>
          <p className="text-sm text-slate-500">{docs.length} waiting · oldest first · you checked {mine} today{owner && checkedToday.length > mine ? ` (everyone: ${checkedToday.length})` : ''}</p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          {owner && <label><span className="sr-only">Consultant</span>
            <select className="field w-40 py-1.5 text-sm" value={who} onChange={(e) => { setWho(e.target.value); setSel(null); }}>
              <option value="all">All consultants</option>
              {consultants.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
              <option value="none">No consultant</option></select></label>}
          <label><span className="sr-only">Document type</span>
            <select className="field w-44 py-1.5 text-sm" value={type} onChange={(e) => { setType(e.target.value); setSel(null); }}>
              <option value="all">All documents</option>
              {types.map((t) => <option key={t} value={t}>{t}</option>)}</select></label>
          <label><span className="sr-only">Find a student</span>
            <input className="field w-44 py-1.5 text-sm" placeholder="Find a student" value={q} onChange={(e) => { setQ(e.target.value); setSel(null); }} /></label>
        </div>
      </div>

      {error && <p role="alert" className="rounded-lg bg-rose-wash px-3 py-2 text-sm text-rose-text">{error}</p>}

      {withFile.length === 0 && noFile.length === 0
        ? <div className="card p-8 text-center text-sm text-slate-500">{docs.length ? 'Nothing matches these filters.' : 'All caught up. Nothing is waiting for a check.'}</div>
        : (
          <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
            <section aria-label="Waiting documents" className={current ? 'hidden lg:block' : ''}>
              <ul className="card max-h-[78vh] divide-y divide-line overflow-auto">
                {withFile.map((d) => (
                  <li key={d.id}>
                    <button className={`w-full px-3 py-2.5 text-left text-sm ${d.id === sel ? 'bg-slate-100' : 'hover:bg-slate-50'}`} onClick={() => setSel(d.id)} aria-current={d.id === sel ? 'true' : undefined}>
                      <span className="flex items-center gap-2">
                        <span className="flex-1 truncate font-medium">{d.student.full_name}</span>
                        <span className="shrink-0 text-xs text-slate-500">{ago(d.uploaded_at)}</span>
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-slate-600">
                        <span className="truncate">{docName(d)}</span>
                        {d.status === 'resubmitted' && <span className="chip bg-gold-wash text-gold-deep">Sent again</span>}
                        {owner && <span className="ml-auto shrink-0 text-slate-400">{name(d.student.consultant_id) || 'No consultant'}</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {noFile.length > 0 && (
                <div className="card mt-3 p-3 text-sm">
                  <p className="flex items-center gap-2 font-medium"><FileWarning size={16} className="text-gold-deep" aria-hidden="true" />{noFile.length} waiting with no file in ASTRON</p>
                  <p className="mt-0.5 text-xs text-slate-500">Marked on Hangeul, but the file was not copied. Ask the student to upload it in their portal.</p>
                  <ul className="mt-2 space-y-1">
                    {noFile.map((d) => <li key={d.id}><a className="text-cobalt hover:underline" href={`#/student/${d.student.id}`}>{d.student.full_name}</a> <span className="text-slate-500">· {docName(d)}</span></li>)}
                  </ul>
                </div>
              )}
            </section>

            {current ? (
              <section className="card space-y-3 p-4" aria-label="Document">
                <button className="btn-line inline-flex items-center gap-1 px-2.5 py-1 text-xs lg:hidden" onClick={() => setSel(null)}><ArrowLeft size={14} aria-hidden="true" />Back to the list</button>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="text-lg font-semibold">{docName(current)}</h2>
                  <a href={`#/student/${current.student.id}`} className="text-sm font-medium text-cobalt hover:underline">{current.student.full_name}</a>
                  {current.student.hangeul_student_id && <span className="text-xs text-slate-500">{current.student.hangeul_student_id}</span>}
                  <span className="text-xs text-slate-500">Uploaded {current.uploaded_at || '—'}</span>
                </div>
                {current.status === 'resubmitted' && current.previous_reason && (
                  <p className="rounded-lg bg-gold-wash px-3 py-2 text-sm text-gold-deep">Sent again. It was rejected before because: {current.previous_reason}</p>
                )}
                <Decide doc={current} busy={busy} onApprove={() => decide(current, 'approved')} onReject={(r) => decide(current, 'rejected', r)} />
                <Preview doc={current} />
                <p className="hidden text-xs text-slate-400 lg:block">Keys: A approve · R reject · J / K next and previous</p>
              </section>
            ) : withFile.length > 0 && <div className="card hidden place-items-center p-8 text-sm text-slate-500 lg:grid">Pick a document on the left.</div>}
          </div>
        )}

      {toast && (
        <div role="status" className="fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-xl bg-ink px-4 py-2.5 text-sm text-paper shadow-lg">
          <span>{toast.text}</span>
          <button className="inline-flex items-center gap-1 font-semibold underline" onClick={toast.undo}><Undo2 size={14} aria-hidden="true" />Undo</button>
        </div>
      )}
    </div>
  );
}
