import { useCallback, useEffect, useState } from 'react';
import { LogOut, Upload, CheckCircle2, Clock, AlertCircle, FileText, Download } from 'lucide-react';
import { db, STAGES, say, docName as cleanName, SENT_KINDS } from './lib.js';

// Student portal: phone-first, English / বাংলা. A student sees only their own file (the database enforces it).
const T = {
  en: {
    hello: 'Hello', stage: 'Your stage', of: 'of', now: 'What happens now', todo: 'What you need to do', nothing: 'Nothing for you to do right now. We will tell you when the next step is ready.',
    fromUs: 'Files from us', newF: 'New', open: 'Open', sentOn: 'Sent', kinds: SENT_KINDS,
    docs: 'Your documents', upload: 'Upload', again: 'Upload again', uploading: 'Uploading…', sent: 'Sent. Staff will check it.', rejected: 'Not accepted', reason: 'Why', missing: 'Not sent yet',
    checking: 'Sent, being checked', failed: 'Not accepted', approved: 'Approved', resubmitted: 'Sent again, being checked', waiting_staff: 'Being checked', view: 'View',
    payment: 'Payment', paid: 'Paid', verified: 'Verified', pending: 'Waiting', unis: 'Universities', applied: 'Applied', accepted: 'Accepted', rejectedUni: 'Not accepted', pendingUni: 'Waiting',
    visa: 'Visa', vin: 'VIN', result: 'Result', signout: 'Sign out', help: 'Questions? Contact your consultant', dates: 'Dates to remember', late: 'late', todayW: 'today', done: 'done',
    stages: { lead: 'Enquiry', enrolled: 'Enrolled', documents: 'Documents', file_ready: 'File ready', applied: 'Applied to universities', offer_tuition: 'Offer & tuition', vin: 'VIN', visa_filed: 'Visa filed', visa_decided: 'Visa decision', departure: 'Departure', completed: 'Completed' },
    nowText: {
      lead: 'Upload your passport and your payment receipt.', enrolled: 'Our staff are checking your payment.', documents: 'Send every document on the list. We check each one.',
      file_ready: 'Your file is complete. We are preparing your university applications.', applied: 'We have applied to universities for you. We are waiting for their answer.',
      offer_tuition: 'A university accepted you. Pay the tuition and we send your originals.', vin: 'We are getting your VIN.', visa_filed: 'Your visa application is submitted.',
      visa_decided: 'The visa decision is in.', departure: 'Get ready to travel: ticket and briefing.', completed: 'All done. Have a safe journey!'
    }
  },
  bn: {
    hello: 'স্বাগতম', stage: 'আপনার ধাপ', of: 'এর মধ্যে', now: 'এখন কী হচ্ছে', todo: 'আপনার যা করতে হবে', nothing: 'এই মুহূর্তে আপনার কিছু করার নেই। পরের ধাপ তৈরি হলে আমরা জানাব।',
    fromUs: 'আমাদের পাঠানো ফাইল', newF: 'নতুন', open: 'খুলুন', sentOn: 'পাঠানো হয়েছে',
    kinds: { swift: 'SWIFT কপি', coa: 'COA', tuition_invoice: 'টিউশন ইনভয়েস', admission_letter: 'ভর্তির চিঠি', visa: 'ভিসা', ticket: 'বিমান টিকিট', other: 'অন্যান্য' },
    docs: 'আপনার কাগজপত্র', upload: 'আপলোড', again: 'আবার আপলোড', uploading: 'আপলোড হচ্ছে…', sent: 'পাঠানো হয়েছে। স্টাফ যাচাই করবেন।', rejected: 'গ্রহণ হয়নি', reason: 'কারণ', missing: 'এখনও পাঠানো হয়নি',
    checking: 'পাঠানো হয়েছে, যাচাই চলছে', failed: 'গ্রহণ হয়নি', approved: 'অনুমোদিত', resubmitted: 'আবার পাঠানো হয়েছে, যাচাই চলছে', waiting_staff: 'যাচাই চলছে', view: 'দেখুন',
    payment: 'পেমেন্ট', paid: 'পরিশোধ', verified: 'যাচাই হয়েছে', pending: 'অপেক্ষমাণ', unis: 'বিশ্ববিদ্যালয়', applied: 'আবেদন করা হয়েছে', accepted: 'গৃহীত', rejectedUni: 'গৃহীত হয়নি', pendingUni: 'অপেক্ষমাণ',
    visa: 'ভিসা', vin: 'VIN', result: 'ফলাফল', signout: 'সাইন আউট', help: 'প্রশ্ন থাকলে আপনার কনসালট্যান্টের সাথে যোগাযোগ করুন', dates: 'মনে রাখার তারিখ', late: 'দেরি হয়েছে', todayW: 'আজ', done: 'সম্পন্ন',
    stages: { lead: 'আগ্রহী', enrolled: 'ভর্তি', documents: 'কাগজপত্র', file_ready: 'ফাইল প্রস্তুত', applied: 'বিশ্ববিদ্যালয়ে আবেদন', offer_tuition: 'অফার ও টিউশন', vin: 'VIN', visa_filed: 'ভিসা জমা', visa_decided: 'ভিসার সিদ্ধান্ত', departure: 'যাত্রা', completed: 'সম্পন্ন' },
    nowText: {
      lead: 'আপনার পাসপোর্ট ও পেমেন্টের রসিদ আপলোড করুন।', enrolled: 'আমাদের স্টাফ আপনার পেমেন্ট যাচাই করছেন।', documents: 'তালিকার প্রতিটি কাগজ পাঠান। আমরা একে একে যাচাই করি।',
      file_ready: 'আপনার ফাইল সম্পূর্ণ। আমরা বিশ্ববিদ্যালয়ের আবেদন তৈরি করছি।', applied: 'আমরা আপনার জন্য বিশ্ববিদ্যালয়ে আবেদন করেছি। উত্তরের অপেক্ষায় আছি।',
      offer_tuition: 'একটি বিশ্ববিদ্যালয় আপনাকে গ্রহণ করেছে। টিউশন পরিশোধ করুন, আমরা মূল কাগজ পাঠাব।', vin: 'আমরা আপনার VIN নিচ্ছি।', visa_filed: 'আপনার ভিসার আবেদন জমা হয়েছে।',
      visa_decided: 'ভিসার সিদ্ধান্ত এসেছে।', departure: 'যাত্রার প্রস্তুতি নিন: টিকিট ও ব্রিফিং।', completed: 'সব শেষ। শুভ যাত্রা!'
    }
  }
};
const BN_DOCS = { passport: 'পাসপোর্ট', payment_receipt: 'পেমেন্টের রসিদ', picture: 'ছবি', photo: 'ছবি', birth_cert: 'জন্ম সনদ', student_nid: 'জাতীয় পরিচয়পত্র', family_cert: 'পারিবারিক সনদ',
  father_nid: 'পিতার এনআইডি', mother_nid: 'মাতার এনআইডি', father_death_cert: 'পিতার মৃত্যু সনদ', mother_death_cert: 'মাতার মৃত্যু সনদ', affidavit: 'হলফনামা', academic_cert: 'শিক্ষাগত সনদ',
  bank_statement: 'ব্যাংক স্টেটমেন্ট', trade_license: 'ট্রেড লাইসেন্স', ielts_cert: 'IELTS/TOPIK সনদ', id_card_cv: 'আইডি কার্ড/সিভি', income_tax: 'আয়কর সনদ',
  personal_statement: 'ব্যক্তিগত বিবৃতি ও স্টাডি প্ল্যান', recommendation: 'সুপারিশপত্র', eca: 'সহশিক্ষা কার্যক্রম' };
const KEY_DOCS = ['passport', 'picture', 'academic_cert', 'birth_cert', 'student_nid', 'family_cert', 'bank_statement', 'personal_statement', 'recommendation'];
const stageIndex = (k) => (k === 'completed' ? 10 : STAGES.findIndex((s) => s.key === k) + 1);
const chip = { approved: 'bg-teal-wash text-teal-text', rejected: 'bg-rose-wash text-rose-text', failed: 'bg-rose-wash text-rose-text', missing: 'bg-slate-100 text-slate-600', checking: 'bg-gold-wash text-gold-deep', resubmitted: 'bg-gold-wash text-gold-deep', waiting_staff: 'bg-gold-wash text-gold-deep' };

export default function Portal({ studentId }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');
  const t = T[lang];
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState(null);
  const [consultant, setConsultant] = useState(null);

  const load = useCallback(async () => {
    const { data, error } = await db.from('students').select('id, full_name, hangeul_student_id, program, intake, stage, consultant_id, documents(id, doc_type, label, status, reason, storage_path, uploaded_at), sent_files(id, kind, title, file_name, storage_path, sent_at, seen_at), payments(status, amount), applications(status, university:universities(name)), visa_cases(vin_status, result), deadlines(id, title, due_on, due_time, done_at)').eq('id', studentId).single();
    if (error) setMsg({ bad: true, text: say(error) }); else setS(data);
  }, [studentId]);
  useEffect(() => { load(); db.rpc('my_consultant').then(({ data }) => setConsultant(data)); }, [load]);
  useEffect(() => { localStorage.setItem('lang', lang); document.documentElement.lang = lang === 'bn' ? 'bn' : 'en'; }, [lang]);

  const send = (d) => async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    setBusy(d.id); setMsg(null);
    const key = `${s.id}/${Date.now()}_${f.name.replace(/[^\w.\-]+/g, '_')}`;
    const up = await db.storage.from('student-files').upload(key, f, { contentType: f.type || undefined });
    const done = up.error ? up : await db.rpc('student_submit_document', { p_doc: d.id, p_path: key });
    setBusy(null);
    if (done.error) setMsg({ bad: true, text: say(done.error) }); else { setMsg({ text: t.sent }); load(); }
  };
  const openSent = (f) => { view(f.storage_path); if (!f.seen_at) db.rpc('student_saw_file', { p_file: f.id }).then(load); };
  const view = async (path) => {
    const w = window.open('', '_blank');
    const { data, error } = await db.storage.from('student-files').createSignedUrl(path, 120);
    if (error) { w?.close(); setMsg({ bad: true, text: say(error) }); return; }
    if (w) { w.opener = null; w.location.href = data.signedUrl; }
  };

  if (!s) return <p className="p-6 text-sm text-slate-500">{msg?.text || '…'}</p>;
  const n = stageIndex(s.stage);
  const docName = (d) => (lang === 'bn' && BN_DOCS[d.doc_type]) || (d.doc_type === 'payment_receipt' ? 'Payment receipt' : cleanName(d));
  const sentList = [...(s.sent_files || [])].sort((a, b) => b.sent_at.localeCompare(a.sent_at));
  // Ask only for key documents and ones staff marked required. Optional papers (death certificates,
  // affidavit, tax papers...) appear only once uploaded or asked for. Sample placeholders are never shown.
  const shown = s.documents.filter((d) => !d.label?.includes('PLACEHOLDER') && (d.status !== 'missing' || d.required || KEY_DOCS.includes(d.doc_type)));
  const todo = shown.filter((d) => ['rejected', 'failed', 'missing'].includes(d.status));
  const order = { rejected: 0, failed: 0, missing: 1, checking: 2, resubmitted: 2, waiting_staff: 2, approved: 3 };
  const docs = [...shown].sort((a, b) => order[a.status] - order[b.status]);
  const visa = Array.isArray(s.visa_cases) ? s.visa_cases[0] : s.visa_cases;
  const pay = s.payments[0];
  const uniLabel = { applied: t.applied, accepted: t.accepted, rejected: t.rejectedUni, pending: t.pendingUni };

  const UploadBtn = ({ d, label }) => (
    <label className={`btn-dark cursor-pointer px-3 py-1.5 text-xs ${busy === d.id ? 'pointer-events-none opacity-60' : ''}`}>
      <Upload size={14} aria-hidden="true" />{busy === d.id ? t.uploading : label}
      <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={send(d)} disabled={!!busy} />
    </label>
  );

  return (
    <div className="mx-auto min-h-screen max-w-lg pb-10">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur">
        <span className="text-sm font-semibold tracking-[0.2em]">ASTRON</span>
        <div className="ml-auto flex rounded-lg border border-slate-200 p-0.5 text-xs" role="group" aria-label="Language">
          {[['en', 'EN'], ['bn', 'বাংলা']].map(([k, l]) => (
            <button key={k} onClick={() => setLang(k)} aria-pressed={lang === k} className={`rounded-md px-2.5 py-1 font-medium ${lang === k ? 'bg-ink text-paper' : 'text-slate-600'}`}>{l}</button>
          ))}
        </div>
        <button className="btn-line px-2.5" onClick={() => db.auth.signOut()} aria-label={t.signout}><LogOut size={16} aria-hidden="true" /></button>
      </header>

      <main className="space-y-4 px-4 pt-5">
        <div>
          <p className="text-sm text-slate-500">{t.hello},</p>
          <h1 className="text-xl font-semibold">{s.full_name}</h1>
          <p className="text-xs text-slate-500">{s.hangeul_student_id} · {s.program} · {s.intake}</p>
        </div>

        {msg && <p role={msg.bad ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${msg.bad ? 'bg-rose-wash text-rose-text' : 'bg-teal-wash text-teal-text'}`}>{msg.text}</p>}

        <section className="card p-4">
          <p className="label">{t.stage} · {n} {t.of} 10</p>
          <p className="mt-1 text-lg font-semibold">{t.stages[s.stage]}</p>
          <div className="mt-3 flex gap-1" role="img" aria-label={`${t.stage} ${n} ${t.of} 10`}>
            {STAGES.map((st, i) => <span key={st.key} className={`h-2 flex-1 rounded-full ${i + 1 < n ? 'bg-ink' : i + 1 === n ? 'bg-gold' : 'bg-slate-200'}`} />)}
          </div>
          <p className="mt-3 text-sm text-slate-700"><span className="font-medium">{t.now}: </span>{t.nowText[s.stage]}</p>
        </section>

        <section className="card p-4" aria-labelledby="todo-h">
          <h2 id="todo-h" className="flex items-center gap-2 text-base font-semibold"><AlertCircle size={17} className="text-gold-deep" aria-hidden="true" />{t.todo}</h2>
          {todo.length === 0 ? <p className="mt-2 text-sm text-slate-600">{t.nothing}</p> : (
            <ul className="mt-3 space-y-3">
              {todo.map((d) => (
                <li key={d.id} className="rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{docName(d)}</p>
                    <UploadBtn d={d} label={['rejected', 'failed'].includes(d.status) ? t.again : t.upload} />
                  </div>
                  {['rejected', 'failed'].includes(d.status)
                    ? <p className="mt-1.5 text-xs text-rose-text">{t.rejected}{d.reason ? ` · ${t.reason}: ${d.reason}` : ''}</p>
                    : <p className="mt-1.5 text-xs text-slate-500">{t.missing}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>

        {sentList.length > 0 && (
          <section className="card p-4" aria-labelledby="sent-h">
            <h2 id="sent-h" className="flex items-center gap-2 text-base font-semibold"><Download size={17} aria-hidden="true" />{t.fromUs}</h2>
            <ul className="mt-2 divide-y divide-line">
              {sentList.map((f) => (
                <li key={f.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{t.kinds[f.kind] || f.kind}{!f.seen_at && <span className="chip ml-2 bg-gold-wash text-gold-deep">{t.newF}</span>}</p>
                    <p className="truncate text-xs text-slate-500">{f.title ? `${f.title} · ` : ''}{t.sentOn} {new Date(f.sent_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <button className="btn-dark shrink-0 px-3 py-1.5 text-xs" onClick={() => openSent(f)}><Download size={14} aria-hidden="true" />{t.open}</button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {s.deadlines?.length > 0 && (
          <section className="card p-4" aria-labelledby="dates-h">
            <h2 id="dates-h" className="flex items-center gap-2 text-base font-semibold"><Clock size={17} aria-hidden="true" />{t.dates}</h2>
            <ul className="mt-2 divide-y divide-line">
              {[...s.deadlines].sort((a, b) => Number(!!a.done_at) - Number(!!b.done_at) || a.due_on.localeCompare(b.due_on)).map((d) => {
                const day = new Date(`${d.due_on}T00:00`);
                const late = !d.done_at && day < new Date(new Date().toDateString());
                const isToday = day.toDateString() === new Date().toDateString();
                return (
                  <li key={d.id} className="flex items-center gap-3 py-2.5 text-sm">
                    <span className={`w-20 shrink-0 text-xs font-medium ${late ? 'text-rose-text' : 'text-slate-500'}`}>{day.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short' })}{d.due_time ? ` ${d.due_time.slice(0, 5)}` : ''}</span>
                    <span className={`min-w-0 flex-1 ${d.done_at ? 'text-slate-400 line-through' : ''}`}>{d.title}</span>
                    {d.done_at ? <span className="chip bg-teal-wash text-teal-text">{t.done}</span>
                      : late ? <span className="chip bg-rose-wash text-rose-text">{t.late}</span>
                        : isToday ? <span className="chip bg-gold-wash text-gold-deep">{t.todayW}</span> : null}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="card p-4" aria-labelledby="docs-h">
          <h2 id="docs-h" className="flex items-center gap-2 text-base font-semibold"><FileText size={17} aria-hidden="true" />{t.docs}</h2>
          <ul className="mt-2 divide-y divide-line">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center gap-2 py-2.5 text-sm">
                {d.status === 'approved' ? <CheckCircle2 size={16} className="shrink-0 text-jade" aria-hidden="true" /> : <Clock size={16} className="shrink-0 text-slate-400" aria-hidden="true" />}
                <span className="min-w-0 flex-1 truncate">{docName(d)}</span>
                <span className={`chip shrink-0 ${chip[d.status] || chip.checking}`}>{t[d.status] || d.status}</span>
                {d.storage_path && <button className="shrink-0 text-xs font-medium text-cobalt underline" onClick={() => view(d.storage_path)}>{t.view}</button>}
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="card p-4">
            <h2 className="text-base font-semibold">{t.payment}</h2>
            <p className="mt-2 text-sm">{pay ? <>{pay.amount != null && <span className="font-medium">৳{Number(pay.amount).toLocaleString('en-IN')} · </span>}{t[pay.status] || pay.status}</> : '—'}</p>
          </section>
          <section className="card p-4">
            <h2 className="text-base font-semibold">{t.visa}</h2>
            <p className="mt-2 text-sm">{t.vin}: {visa?.vin_status || '—'}</p>
            <p className="text-sm">{t.result}: {visa?.result ? (t[visa.result] || visa.result) : '—'}</p>
          </section>
        </div>

        {s.applications.length > 0 && (
          <section className="card p-4">
            <h2 className="text-base font-semibold">{t.unis}</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {s.applications.map((a, i) => <li key={i} className="flex justify-between gap-3"><span>{a.university?.name}</span><span className="text-slate-500">{uniLabel[a.status]}</span></li>)}
            </ul>
          </section>
        )}
        <p className="text-center text-xs text-slate-500">{t.help}{consultant ? `: ${consultant}` : ''}</p>
      </main>
    </div>
  );
}
