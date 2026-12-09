import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, FileText, Inbox } from 'lucide-react';
import { db } from './lib.js';

// Notifications: counts on the menu tabs and a bell listing what is new since this person last opened it.
// Everything is read through row security, so a consultant only hears about their own students and requests.
// It checks every 30 seconds, when the window gets focus, and right after a change made in ASTRON.

const TO_CHECK = ['checking', 'resubmitted', 'waiting_staff'];
const DAYS = 14;
const docName = (d) => (d.label || d.doc_type || '').replace(/\s*\(PLACEHOLDER.*$/, '').replace(/\s+(Resubmitted|Uploaded|Checking|Approved|Rejected)$/i, '').replace(/_/g, ' ');
const parse = (s) => { const t = Date.parse(String(s || '').replace(',', '')); return Number.isNaN(t) ? null : t; };
const pad = (n) => String(n).padStart(2, '0');
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function ago(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24); return d === 1 ? 'yesterday' : `${d} days ago`;
}

// Call after a change so the counts update at once.
export const changed = () => window.dispatchEvent(new Event('astron:changed'));

export function useAlerts(me) {
  const [a, setA] = useState({ review: 0, requests: 0, late: 0, feed: [] });
  const staff = ['owner', 'consultant'].includes(me?.role);
  const load = useCallback(async () => {
    if (!staff) return;
    const since = Date.now() - DAYS * 86400000;
    const [docs, reqs, late] = await Promise.all([
      db.from('documents').select('id, label, doc_type, status, uploaded_at, storage_path, student:students(id, full_name)').in('status', TO_CHECK),
      db.from('consult_requests').select('id, full_name, program, created_at, status').eq('status', 'new').order('created_at', { ascending: false }).limit(200),
      db.from('deadlines').select('id', { count: 'exact', head: true }).is('done_at', null).lte('due_on', isoDay(new Date())),
    ]);
    const withFile = (docs.data || []).filter((d) => d.storage_path);
    const feed = [
      ...withFile.map((d) => ({ key: 'd' + d.id, t: parse(d.uploaded_at), kind: 'doc', id: d.id,
        text: `${d.student?.full_name} ${d.status === 'resubmitted' ? 'sent again' : 'uploaded'}: ${docName(d)}` })),
      ...(reqs.data || []).map((r) => ({ key: 'r' + r.id, t: Date.parse(r.created_at), kind: 'request',
        text: `New consultation request: ${r.full_name}${r.program ? ` (${r.program})` : ''}` })),
    ].filter((x) => x.t && x.t >= since).sort((x, y) => y.t - x.t).slice(0, 30);
    setA({ review: withFile.length, requests: (reqs.data || []).length, late: late.count || 0, feed });
  }, [staff]);
  useEffect(() => {
    load();
    const every = setInterval(load, 30000);
    window.addEventListener('focus', load);
    window.addEventListener('astron:changed', load);
    return () => { clearInterval(every); window.removeEventListener('focus', load); window.removeEventListener('astron:changed', load); };
  }, [load]);
  return a;
}

// A small number on a menu tab.
export function Count({ n, tone = 'bg-gold text-ink', label }) {
  if (!n) return null;
  return <span className={`ml-0.5 min-w-[1.25rem] rounded-full px-1.5 text-center text-[11px] font-semibold leading-5 tabular-nums ${tone}`} aria-label={label}>{n > 99 ? '99+' : n}</span>;
}

export function BellMenu({ me, feed }) {
  const key = `astron-seen-${me.id}`;
  const [seen, setSeen] = useState(() => Number(localStorage.getItem(key)) || 0);
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const fresh = feed.filter((x) => x.t > seen).length;

  useEffect(() => { document.title = fresh ? `(${fresh}) ASTRON · Dashboard` : 'ASTRON · Dashboard'; }, [fresh]);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  const toggle = () => {
    if (open) {   // closing marks everything shown as seen
      const now = Date.now(); localStorage.setItem(key, String(now)); setSeen(now);
    }
    setOpen(!open);
  };
  const go = (x) => {
    if (x.kind === 'doc') { sessionStorage.setItem('review-doc', x.id); window.location.hash = '#/review'; window.dispatchEvent(new Event('astron:open-doc')); }
    else window.location.hash = '#/requests';
    const now = Date.now(); localStorage.setItem(key, String(now)); setSeen(now); setOpen(false);
  };

  return (
    <div className="relative" ref={box}>
      <button className="btn-line relative px-2.5" onClick={toggle} aria-expanded={open} aria-haspopup="true"
        aria-label={fresh ? `Notifications, ${fresh} new` : 'Notifications'} title="Notifications">
        <Bell size={16} aria-hidden="true" />
        {fresh > 0 && <span className="absolute -right-1.5 -top-1.5 min-w-[1.15rem] rounded-full bg-rose-text px-1 text-center text-[10px] font-semibold leading-[1.15rem] text-white tabular-nums" aria-hidden="true">{fresh > 99 ? '99+' : fresh}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-line bg-white shadow-lg">
          <p className="border-b border-line px-4 py-2.5 text-sm font-semibold">Notifications <span className="font-normal text-slate-500">· last {DAYS} days</span></p>
          {feed.length === 0 ? <p className="px-4 py-6 text-center text-sm text-slate-500">Nothing new.</p> : (
            <ul className="max-h-[60vh] divide-y divide-line overflow-auto">
              {feed.map((x) => (
                <li key={x.key}>
                  <button className={`flex w-full gap-3 px-4 py-2.5 text-left text-sm hover:bg-slate-50 ${x.t > seen ? 'bg-gold-wash/40' : ''}`} onClick={() => go(x)}>
                    {x.kind === 'doc' ? <FileText size={16} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" /> : <Inbox size={16} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />}
                    <span className="flex-1">
                      <span className={x.t > seen ? 'font-medium' : ''}>{x.text}</span>
                      <span className="block text-xs text-slate-500">{ago(x.t)}{x.t > seen && <span className="ml-2 font-semibold text-rose-text">New</span>}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
