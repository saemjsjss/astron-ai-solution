import React, { useRef, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, FileSearch, Lock, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { DocCheckVideo } from './DocCheckVideo.jsx';
import {
  MAX_MB,
  buildFixMessage,
  checkDate,
  checkFile,
  checkImage,
  checkName,
  checkPdf,
  imageStats,
  sniffType,
  statusOf
} from './docRules.js';

const ANY = ['pdf', 'jpg', 'png'];
// A sample list. Each university asks for its own documents.
const DOCS = [
  { id: 'passport', label: 'Passport bio page', required: true, allow: ANY, name: true, date: { kind: 'expiry', label: 'Expiry date', rule: 'passport' } },
  { id: 'photo', label: 'Passport-size photo', required: true, allow: ['jpg', 'png'], isPhoto: true },
  { id: 'certificate', label: 'Last certificate', required: true, allow: ANY, name: true },
  { id: 'transcript', label: 'Transcript', required: true, allow: ANY, name: true },
  { id: 'bank', label: 'Bank certificate', required: true, allow: ANY, date: { kind: 'issuedDays', label: 'Issue date', rule: 'bank' } },
  { id: 'language', label: 'TOPIK / IELTS (if any)', required: false, allow: ANY, name: true, date: { kind: 'issuedYears', label: 'Test date', rule: 'test' } }
];

const STYLE = {
  ready: ['Ready', 'bg-[#1FA88E] text-white', 'ring-[#1FA88E]/50'],
  look: ['Staff check', 'bg-[#D4AF37] text-[#0A0908]', 'ring-[#D4AF37]/70'],
  fix: ['Fix needed', 'bg-rose-600 text-white', 'ring-rose-300'],
  missing: ['Missing', 'bg-[#EBEBEB] text-[#555]', 'ring-[#EBEBEB]']
};

const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};

const hashOf = async (buf) => {
  if (!window.crypto?.subtle) return null;
  const h = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

const readImage = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      const k = Math.min(1, 900 / Math.max(width, height));
      const w = Math.max(3, Math.round(width * k));
      const h = Math.max(3, Math.round(height * k));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      const px = ctx.getImageData(0, 0, w, h).data;
      const gray = new Float32Array(w * h);
      for (let i = 0; i < gray.length; i++) gray[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
      resolve({ width, height, ...imageStats(gray, w, h) });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });

// Reads the file on this computer only. Nothing is uploaded.
const inspect = async (file, doc) => {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const type = sniffType(head);
  const issues = checkFile({ name: file.name, size: file.size, type, allow: doc.allow });
  if (file.size === 0 || file.size > MAX_MB * 1024 * 1024) return { issues, hash: null };
  const buf = await file.arrayBuffer();
  if (type === 'pdf') issues.push(...checkPdf(new Uint8Array(buf)));
  if (type === 'jpg' || type === 'png') {
    const stats = await readImage(file);
    if (stats) issues.push(...checkImage({ ...stats, isPhoto: doc.isPhoto }));
    else issues.push({ level: 'fix', text: 'The picture cannot be opened. It is damaged.' });
  }
  return { issues, hash: await hashOf(buf) };
};

// Draws an invented page so the sample buttons run the real checks.
const samplePage = async (fileName, { w = 1240, h = 1754, blur = false, title }) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, h);
  if (blur) g.filter = 'blur(14px)';
  g.fillStyle = '#111';
  g.font = 'bold 54px Arial';
  g.fillText(title, 80, 130);
  g.font = '30px Arial';
  for (let y = 220; y < h - 80; y += 58) g.fillText('INVENTED SAMPLE  •  NOT A REAL DOCUMENT  •  0123456789', 80, y);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
  return new File([blob], fileName, { type: 'image/jpeg' });
};
const samplePhoto = async (fileName, size) => {
  const c = document.createElement('canvas');
  [c.width, c.height] = size;
  const g = c.getContext('2d');
  g.fillStyle = '#f2f4f7';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#8a8f98';
  g.beginPath();
  g.arc(c.width / 2, c.height * 0.4, c.width * 0.22, 0, 7);
  g.fill();
  g.fillRect(c.width * 0.2, c.height * 0.68, c.width * 0.6, c.height * 0.32);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
  return new File([blob], fileName, { type: 'image/jpeg' });
};

const EMPTY = { student: '', travel: '', items: {} };

export const DocumentCheckerSection = () => {
  const [student, setStudent] = useState('');
  const [travel, setTravel] = useState('');
  const [rules, setRules] = useState({ passport: 6, bank: 30, test: 2 });
  const [items, setItems] = useState(EMPTY.items);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');
  // A file that finishes late must not overwrite a newer one or come back after a reset.
  const runId = useRef({});

  const patch = (id, change) => {
    setCopied('');
    setItems((p) => ({ ...p, [id]: { ...p[id], ...change } }));
  };

  const addFile = async (doc, file) => {
    if (!file) return;
    const run = (runId.current[doc.id] || 0) + 1;
    runId.current[doc.id] = run;
    patch(doc.id, { fileName: file.name, checking: true, accepted: false, fileIssues: [], hash: null });
    let result;
    try {
      result = await inspect(file, doc);
    } catch {
      result = { issues: [{ level: 'fix', text: 'The file could not be read. Choose it again.' }], hash: null };
    }
    if (runId.current[doc.id] !== run) return;
    patch(doc.id, { checking: false, fileIssues: result.issues, hash: result.hash });
  };

  const removeFile = (doc) => {
    runId.current[doc.id] = (runId.current[doc.id] || 0) + 1;
    patch(doc.id, { fileName: null, fileIssues: [], hash: null, accepted: false, checking: false });
  };

  const reset = () => {
    DOCS.forEach((d) => {
      runId.current[d.id] = (runId.current[d.id] || 0) + 1;
    });
    setStudent('');
    setTravel('');
    setItems({});
    setCopied('');
  };

  const loadSample = async (good) => {
    reset();
    setBusy(true);
    const name = 'FARHAN SADIK';
    setStudent(name);
    setTravel(daysFromNow(90));
    const page = (id, title, opt = {}) => samplePage(`${id}.jpg`, { title, ...opt });
    const files = good
      ? {
          passport: await page('passport', 'SAMPLE PASSPORT'),
          photo: await samplePhoto('photo.jpg', [700, 900]),
          certificate: await page('certificate', 'SAMPLE CERTIFICATE'),
          transcript: await page('transcript', 'SAMPLE TRANSCRIPT'),
          bank: await page('bank', 'SAMPLE BANK CERTIFICATE'),
          language: await page('language', 'SAMPLE TEST REPORT')
        }
      : {
          passport: await page('passport', 'SAMPLE PASSPORT'),
          photo: await samplePhoto('photo.jpg', [300, 300]),
          certificate: await page('certificate', 'SAMPLE CERTIFICATE', { blur: true }),
          bank: await page('bank', 'SAMPLE BANK CERTIFICATE'),
          transcript: new File(['not a real pdf'], 'transcript.pdf')
        };
    for (const d of DOCS) {
      patch(d.id, {
        docName: files[d.id] && d.name ? (!good && d.id === 'certificate' ? 'FARHAN SADIQ' : name) : '',
        docDate: !d.date
          ? ''
          : d.id === 'passport'
          ? daysFromNow(good ? 1500 : 120)
          : d.id === 'bank'
          ? daysFromNow(good ? -7 : -52)
          : daysFromNow(-200)
      });
    }
    await Promise.all(DOCS.filter((d) => files[d.id]).map((d) => addFile(d, files[d.id])));
    setBusy(false);
  };

  const rows = DOCS.map((d) => {
    const it = items[d.id] || {};
    const hasFile = !!it.fileName;
    const issues = [];
    if (hasFile && !it.checking) {
      issues.push(...(it.fileIssues || []));
      const twin = it.hash && DOCS.find((o) => o.id !== d.id && items[o.id]?.hash === it.hash);
      if (twin) issues.push({ level: 'fix', text: `Same file as "${twin.label}".` });
      if (d.name) issues.push(...checkName(student, it.docName));
      if (d.date) issues.push(...checkDate({ kind: d.date.kind, value: it.docDate, limit: rules[d.date.rule], travel }));
    }
    return { ...d, it, issues, status: it.checking ? 'look' : statusOf({ hasFile, issues, accepted: it.accepted }) };
  });

  const required = rows.filter((r) => r.required);
  const counted = rows.filter((r) => r.required || r.it.fileName);
  const readyCount = counted.filter((r) => r.status === 'ready').length;
  const score = Math.round((readyCount / counted.length) * 100);
  const allReady = readyCount === counted.length;
  const message = buildFixMessage(student, rows);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };

  const input = 'w-full h-10 px-3 rounded-xl bg-white ring-1 ring-black/10 text-sm min-w-0';

  return (
    <section id="doc-checker" className="py-24 lg:py-28 bg-white border-b border-[#EBEBEB] scroll-mt-16">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A0908] text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-3">
            <FileSearch className="w-3.5 h-3.5" /> Student document checker
          </div>
          <h2 className="ax-display text-[34px] sm:text-[50px] leading-[1.04] font-semibold">
            Find the wrong document before the university does.
          </h2>
          <p className="mt-3 text-[16.5px] text-[#6B6B6B]">
            This one really works. Add files and the bot checks type, damage, size, blur, dates, names and duplicates.
          </p>
          <p className="mt-2 text-sm font-semibold text-[#13836E] flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" /> Files stay on your computer. Nothing is uploaded or saved.
          </p>
        </div>

        <div className="mt-8 max-w-[860px]">
          <DocCheckVideo />
          <p className="mt-2 px-1 text-xs text-[#6B6B6B]">
            AI can read and understand text; this checker does not. It is for the checks where a guess is not good enough.
          </p>
        </div>

        <h3 className="ax-display-sm text-2xl mt-12">Try it yourself</h3>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button onClick={() => loadSample(false)} disabled={busy} className="h-11 px-5 rounded-xl bg-[#0A0908] text-[#D4AF37] text-sm font-bold disabled:opacity-60">
            Try a student with mistakes
          </button>
          <button onClick={() => loadSample(true)} disabled={busy} className="h-11 px-5 rounded-xl ring-1 ring-black/15 text-sm font-bold disabled:opacity-60">
            Try a good student
          </button>
          <button onClick={reset} disabled={busy} className="h-11 px-4 rounded-xl text-sm font-bold text-[#6B6B6B] inline-flex items-center gap-1.5 disabled:opacity-60">
            <RotateCcw className="w-4 h-4" /> Clear
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="space-y-3 min-w-0">
            <div className="rounded-[22px] bg-[#F7F7F8] ring-1 ring-[#EBEBEB] p-4 grid sm:grid-cols-2 gap-3">
              <label className="text-xs font-bold text-[#6B6B6B]">
                Student name, as in passport
                <input value={student} onChange={(e) => setStudent(e.target.value)} placeholder="FARHAN SADIK" className={`${input} mt-1 text-[#0A0908]`} />
              </label>
              <label className="text-xs font-bold text-[#6B6B6B]">
                Planned travel date
                <input type="date" value={travel} onChange={(e) => setTravel(e.target.value)} className={`${input} mt-1 text-[#0A0908]`} />
              </label>
            </div>

            {rows.map((r) => {
              const [label, badge, ring] = STYLE[r.status];
              return (
                <div
                  key={r.id}
                  data-doc={r.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    addFile(r, e.dataTransfer.files[0]);
                  }}
                  className={`rounded-[22px] bg-white ring-2 ${ring} p-4`}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <div className="flex-1 min-w-[140px]">
                      <div className="text-[15px] font-bold">{r.label}</div>
                      <div className="text-xs text-[#6B6B6B] break-all">
                        {r.it.fileName || `${r.allow.join(', ').toUpperCase()} • up to ${MAX_MB} MB`}
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badge}`}>
                      {r.it.checking ? 'Checking…' : label}
                    </span>
                    <label className="h-9 px-3.5 rounded-xl bg-[#0A0908] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-[#D4AF37]">
                      <Upload className="w-3.5 h-3.5" /> {r.it.fileName ? 'Replace' : 'Choose file'}
                      <input
                        type="file"
                        aria-label={`Choose file: ${r.label}`}
                        className="sr-only"
                        onChange={(e) => {
                          addFile(r, e.target.files[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {r.it.fileName && (
                      <button onClick={() => removeFile(r)} aria-label={`Remove ${r.label}`} className="w-9 h-9 grid place-items-center rounded-xl ring-1 ring-black/10">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {r.it.fileName && (r.name || r.date) && (
                    <div className="mt-3 grid sm:grid-cols-2 gap-2.5">
                      {r.name && (
                        <label className="text-xs font-semibold text-[#6B6B6B]">
                          Name printed on it
                          <input value={r.it.docName || ''} onChange={(e) => patch(r.id, { docName: e.target.value, accepted: false })} className={`${input} mt-1 text-[#0A0908]`} />
                        </label>
                      )}
                      {r.date && (
                        <label className="text-xs font-semibold text-[#6B6B6B]">
                          {r.date.label}
                          <input type="date" value={r.it.docDate || ''} onChange={(e) => patch(r.id, { docDate: e.target.value, accepted: false })} className={`${input} mt-1 text-[#0A0908]`} />
                        </label>
                      )}
                    </div>
                  )}

                  {r.issues.length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {r.issues.map((x) => (
                        <li key={x.text} className={`flex gap-2 text-[13px] font-semibold ${x.level === 'fix' ? 'text-rose-700' : 'text-[#8a6a10]'}`}>
                          {x.level === 'fix' ? <X className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />}
                          {x.text}
                        </li>
                      ))}
                    </ul>
                  )}
                  {r.status === 'look' && !r.it.checking && (
                    <button onClick={() => patch(r.id, { accepted: true })} className="mt-3 h-9 px-3.5 rounded-xl bg-[#FBF6E6] ring-1 ring-[#D4AF37] text-xs font-bold">
                      Staff looked: it is fine
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <aside className="rounded-[26px] bg-[#0A0908] text-white p-6 lg:sticky lg:top-24 space-y-5">
            <div aria-live="polite">
              <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">File result</div>
              <div className="ax-display ax-num text-5xl font-bold mt-1">{score}%</div>
              <div className="text-sm text-slate-300">
                {readyCount} of {counted.length} documents ready
              </div>
              <div className="mt-3 h-2 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full bg-[#1FA88E] transition-[width] duration-300" style={{ width: `${score}%` }} />
              </div>
              {allReady && (
                <div className="mt-4 flex gap-2 text-sm font-bold text-[#7FE0CB]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" /> Checks passed. Staff make the final check.
                </div>
              )}
            </div>

            {message && (
              <div>
                <div className="text-xs font-bold text-slate-300">Message for the student</div>
                <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-white/[.08] p-3 text-xs font-sans">{message}</pre>
                <button onClick={copy} className="mt-2.5 w-full h-10 rounded-xl bg-[#D4AF37] text-[#0A0908] text-sm font-bold inline-flex items-center justify-center gap-2">
                  {copied === 'yes' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied === 'yes' ? 'Copied' : copied === 'failed' ? 'Could not copy: select the text' : 'Copy message'}
                </button>
              </div>
            )}

            <div>
              <div className="text-xs font-bold text-slate-300">Sample rules: set your own</div>
              {[
                ['passport', 'Passport: months left after travel'],
                ['bank', 'Bank certificate: max days old'],
                ['test', 'Language test: max years old']
              ].map(([k, l]) => (
                <label key={k} className="mt-2 flex items-center justify-between gap-3 text-[13px] text-slate-200">
                  {l}
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={rules[k]}
                    onChange={(e) => setRules((p) => ({ ...p, [k]: Math.min(365, Math.max(1, Math.round(Number(e.target.value)) || 1)) }))}
                    className="w-16 h-9 px-2 rounded-lg bg-white/10 text-white text-sm text-right"
                  />
                </label>
              ))}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sample list of {required.length} required documents. Staff type the names and dates. The checker cannot tell
              if a document is genuine.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
};
