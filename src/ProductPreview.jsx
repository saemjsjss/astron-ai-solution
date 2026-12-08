import React, { useState } from 'react';
import { Briefcase, Check, Monitor, Smartphone, UserRound } from 'lucide-react';
import { ExecView } from './ExecPreview.jsx';

// Public product preview: the three ASTRON screens with invented students on one sample day.
// No customer's real data: names are invented, numbers are samples, deadlines are examples.

const SAMPLE_DAY = 'Sample day: Tuesday, 8 December 2026, 09:30.';

const DEADLINES = [
  { id: 'hy', when: 'Today 17:00', urgent: true, type: 'Documents', title: 'Hanyang University KLP: documents for the March intake', ready: 4, notReady: 9,
    names: [['Farhan Sadik', 'bank certificate failed the checker', true], ['Sabbir Ahmed', 'no documents, paid 57 days ago'], ['Jannatul Ferdous', 'no documents, paid 35 days ago']], more: 6 },
  { id: 'sk', when: 'Wed 9 Dec 17:00', type: 'Application period', title: 'Sungkyul University Bachelor’s application', ready: 2, notReady: 1,
    names: [['Tanvir Hasan', 'passport waiting for staff review']] },
  { id: 'skd', when: 'Wed 9 Dec 17:00', type: 'DHL to send', title: 'Sungkyul University: post the application papers', ready: 2, notReady: 0, names: [],
    note: 'Papers for the 2 ready students.' },
  { id: 'aj', when: 'Fri 11 Dec 14:00', type: 'Application period', title: 'Ajou University KLP application', ready: 1, notReady: 1,
    names: [['Mim Akter', 'picture waiting for staff review']], note: 'Friday is the office weekend: finish by Thursday 10 Dec.' },
  { id: 'mk', when: 'Tue 15 Dec 14:00', type: 'Application period', title: 'Mokwon University Bachelor application', ready: 0, notReady: 1,
    names: [['Mehedi Hasan', 'no documents, paid 20 days ago']] },
  { id: 'dk', when: 'Tue 15 Dec 14:00', type: 'Application period', title: 'Dankook University Bachelor application', ready: 0, notReady: 1,
    names: [['Nusrat Jahan', 'bank certificate waiting for staff review']] }
];

const REQUESTS = [
  ['Rafi Islam', 'Imran', 'Sun 6 Dec, 11:20', '46 h 10 min', true],
  ['Sumaiya Akter', 'Nadia', 'Mon 7 Dec, 08:15', '25 h 15 min', true],
  ['Arif Hossain', 'Tasnim', 'Tue 8 Dec, 08:55', '35 min', false]
];

const NO_DOCS = [
  ['Sabbir Ahmed', 'KLP · MARCH 2027', 'Mon 12 Oct', 57, '3 reminders sent', 'Hanyang · today 17:00', true],
  ['Jannatul Ferdous', 'KLP · MARCH 2027', 'Tue 3 Nov', 35, '2 reminders sent', 'Hanyang · today 17:00', true],
  ['Ayesha Siddika', 'KLP · MARCH 2027', 'Tue 1 Dec', 7, '1 reminder sent', 'Hanyang · today 17:00', true],
  ['Mehedi Hasan', 'Bachelor’s · MARCH 2027', 'Wed 18 Nov', 20, '1 reminder sent', 'Mokwon · Tue 15 Dec', false]
];

const REVIEWS = [
  ['Tanvir Hasan', 'Passport', 'Sungkyul, Wed 9 Dec 17:00'],
  ['Mim Akter', 'Picture', 'Ajou KLP, Fri 11 Dec 14:00'],
  ['Nusrat Jahan', 'Bank certificate', 'Dankook, Tue 15 Dec 14:00']
];

const STAGES = [
  ['Application Received', 1], ['Payment Verified', 45], ['Documents Under Review', 9], ['Documents Verified', 7],
  ['University Applied', 15], ['Admission & Tuition', 7], ['VIN Application', 1], ['Embassy Submission', 0],
  ['Visa Result', 1], ['Admitted / Completed', 18]
];

const card = 'bg-white rounded-[18px] ring-1 ring-line-warm p-5';
const pill = (bg, fg) => ({ background: bg, color: fg });

const StageBar = ({ current, dark, height = 8 }) => (
  <div className="flex gap-1" role="img" aria-label={`Stage ${current} of 10`}>
    {STAGES.map((s, i) => (
      <span
        key={s[0]}
        className="flex-1 rounded-full"
        style={{ height, background: i < current - 1 ? 'var(--color-jade)' : i === current - 1 ? 'var(--color-gold)' : dark ? 'rgba(255,255,255,.2)' : 'var(--color-line-warm)' }}
      />
    ))}
  </div>
);

const StaffHome = ({ onOpenFile }) => {
  const [reminded, setReminded] = useState({});
  const total = STAGES.reduce((s, x) => s + x[1], 0);
  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs font-medium text-grey-650">{SAMPLE_DAY} Invented students and sample numbers.</div>
        <h3 className="ax-display text-2xl sm:text-[28px] font-semibold mt-1">Who is not ready for which deadline</h3>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['2', 'Requests over 24 h', 'New, no reply yet', 'var(--color-rose-wash)'],
          ['9', 'Not ready for today 17:00', 'Hanyang KLP documents', 'var(--color-gold-wash)'],
          ['45', 'Paid, no documents', 'Waiting at Payment Verified', 'var(--color-xf4f5f8)'],
          ['3', 'Documents to review', 'Passed the checker', 'var(--color-teal-wash)']
        ].map(([n, label, sub, bg]) => (
          <div key={label} className="rounded-2xl p-4" style={{ background: bg }}>
            <div className="ax-display text-3xl font-bold">{n}</div>
            <div className="text-sm font-semibold">{label}</div>
            <div className="text-xs text-grey-650">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-4 items-start">
        <section className={card}>
          <h4 className="text-[17px] font-bold">Deadlines in the next 7 days, with the students they affect</h4>
          <p className="text-[13px] text-grey-650 mt-1">Each deadline is linked to its students. Ready or not ready is worked out from their documents.</p>
          <div className="mt-3 space-y-2.5">
            {DEADLINES.map((d) => {
              const sent = reminded[d.id];
              return (
                <div key={d.id} className="rounded-2xl p-3.5 ring-1" style={{ background: d.urgent ? 'var(--color-xfff8f8)' : 'var(--color-xfafaf9)', '--tw-ring-color': d.urgent ? 'var(--color-xf5c2c7)' : 'var(--color-xececea)' }}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold" style={{ color: d.urgent ? 'var(--color-rose-text)' : 'var(--color-grey-750)' }}>{d.when}, {d.type}</div>
                      <div className="text-[15px] font-bold mt-0.5">{d.title}</div>
                    </div>
                    <div className="text-[13px] text-right">
                      <strong className="text-rose-text">{d.notReady} not ready</strong>
                      <span className="text-grey-650">, {d.ready} ready</span>
                    </div>
                  </div>
                  {d.names.length > 0 && (
                    <div className="mt-2 space-y-1 text-[13px]">
                      {d.names.map(([name, why, isFile]) => (
                        <div key={name} className="flex flex-wrap gap-x-2">
                          {isFile ? (
                            <button onClick={onOpenFile} className="font-bold underline underline-offset-2 text-left">{name}</button>
                          ) : (
                            <strong>{name}</strong>
                          )}
                          <span className="text-grey-750">{why}</span>
                        </div>
                      ))}
                      {d.more ? <div className="text-grey-650">and {d.more} more with no documents</div> : null}
                    </div>
                  )}
                  {d.note && <div className="mt-2 text-[13px] text-gold-text">{d.note}</div>}
                  {d.notReady > 0 && (
                    <button
                      onClick={() => setReminded({ ...reminded, [d.id]: true })}
                      className="mt-2.5 h-10 px-3.5 rounded-xl text-[13px] font-semibold transition"
                      style={sent ? pill('var(--color-teal-chip)', 'var(--color-teal-text)') : pill('var(--color-ink)', 'var(--color-paper)')}
                    >
                      {sent
                        ? `WhatsApp reminder sent to ${d.notReady} ${d.notReady === 1 ? 'student' : 'students'}`
                        : `Remind the ${d.notReady} not ready`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div className="space-y-4 min-w-0">
          <section className={card}>
            <h4 className="text-[17px] font-bold">Consultation requests waiting</h4>
            <p className="text-[13px] text-grey-650 mt-1">The clock turns red after 24 hours.</p>
            <div className="mt-3 space-y-2.5 text-sm">
              {REQUESTS.map(([name, who, received, waited, late]) => (
                <div key={name} className="flex justify-between items-center gap-3">
                  <span>
                    <strong>{name}</strong> ({who})
                    <span className="block text-xs text-grey-650">Received {received}</span>
                  </span>
                  <span className="shrink-0 text-xs font-bold px-2 py-1 rounded-full" style={late ? pill('var(--color-rose-chip)', 'var(--color-rose-text)') : pill('var(--color-xeef0f4)', 'var(--color-x3f4654)')}>{waited}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={card}>
            <h4 className="text-[17px] font-bold">Paid, no documents: 45</h4>
            <p className="text-[13px] text-grey-650 mt-1">Sorted by the nearest deadline. WhatsApp reminders; you set how often.</p>
            <div className="mt-3 space-y-2.5 text-sm">
              {NO_DOCS.map(([name, course, paid, days, rem, due, urgent]) => (
                <div key={name} className="flex justify-between gap-3">
                  <span>
                    <strong>{name}</strong>, {course}
                    <span className="block text-xs text-grey-650">Paid {paid} ({days} days ago), {rem}</span>
                  </span>
                  <span className="text-xs font-bold text-right" style={{ color: urgent ? 'var(--color-rose-text)' : 'var(--color-grey-750)' }}>{due}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={card}>
            <h4 className="text-[17px] font-bold">Documents waiting for staff</h4>
            <p className="text-[13px] text-grey-650 mt-1">Passed the checker. A person makes the final call.</p>
            <div className="mt-3 space-y-2">
              {REVIEWS.map(([name, doc, forWhat]) => (
                <div key={name} className="flex justify-between gap-3 text-sm px-3 py-2.5 rounded-xl bg-teal-wash">
                  <span>
                    <strong>{name}</strong>: {doc}
                    <span className="block text-xs text-grey-750">Needed for {forWhat}</span>
                  </span>
                  <span className="text-teal-text font-semibold">Review</span>
                </div>
              ))}
            </div>
          </section>

          <section className={card}>
            <h4 className="text-[17px] font-bold">Skipped stages to check</h4>
            <p className="text-[13px] text-grey-650 mt-1">A stage moved without its proof. A person fills in what is missing.</p>
            <div className="mt-3 space-y-2.5 text-sm">
              <div><strong>Rakib Hasan</strong>, Sun 6 Dec<span className="block text-xs text-grey-750">University Applied → Admitted / Completed, with no COA or SWIFT added</span></div>
              <div><strong>Sharmin Nahar</strong>, Sun 6 Dec<span className="block text-xs text-grey-750">Documents Verified → Visa Result, with no VIN or embassy date added</span></div>
            </div>
          </section>
        </div>
      </div>

      <section className="rounded-[18px] bg-ink text-white p-5">
        <div className="flex flex-wrap justify-between items-baseline gap-2">
          <h4 className="text-[17px] font-bold">Students in each stage</h4>
          <span className="text-[13px] text-grey-300">Sample numbers · {total} students</span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[560px]">
            <div className="grid grid-cols-10 gap-2 items-end h-[120px]">
              {STAGES.map(([label, n], i) => (
                <div key={label} className="flex flex-col items-center justify-end gap-1.5 h-full">
                  <span className="text-xs font-bold">{n}</span>
                  <span
                    className="block w-full rounded-t-md"
                    style={{ height: Math.max(3, Math.round((n / 45) * 90)), background: n === 0 ? 'rgba(255,255,255,.2)' : i === 1 ? 'var(--color-gold)' : i === 9 ? 'var(--color-jade)' : 'var(--color-x8e8e8a)' }}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-10 gap-2 mt-2 text-[11px] leading-tight text-grey-300 text-center">
              {STAGES.map(([label]) => <span key={label}>{label}</span>)}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const FILE_DOCS = [
  ['Passport', 'passport.pdf · sent with the payment form', true, 'Approved by Nadia, Mon 14 Sep 2026.'],
  ['Picture', 'picture.jpg · sent with the payment form', true, 'Approved by Nadia, Mon 14 Sep 2026.'],
  ['Payment receipt', 'payment_receipt.pdf · sent with the payment form', true, 'Payment verified by Nadia, Mon 14 Sep 2026.'],
  ['Bank certificate', 'bank_certificate.jpg · uploaded Sun 6 Dec, 21:38', false, 'Too blurry to read: the checker could not read the text. Nadia asked for a new certificate on Sat 5 Dec for the Hanyang application.']
];

const LOG = [
  ['Mon 7 Dec 10:15', 'Nadia moved the file back: Documents Verified → Documents Under Review'],
  ['Sun 6 Dec 21:38', 'Checker: bank certificate too blurry to read; fix message shown to Farhan'],
  ['Sat 5 Dec 16:30', 'Nadia asked for a new bank certificate for the Hanyang application'],
  ['Wed 2 Dec 15:20', 'Nadia moved the file: Documents Under Review → Documents Verified'],
  ['Mon 14 Sep 12:05', 'Nadia verified the payment; Farhan became a student']
];

const StudentFile = ({ onOpenPhone }) => {
  const [reset, setReset] = useState(false);
  const [fix, setFix] = useState(false);
  return (
    <div className="space-y-4">
      <section className="rounded-[20px] bg-ink text-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap justify-between gap-4">
          <div>
                        <h3 className="ax-display text-3xl font-semibold mt-1">Farhan Sadik</h3>
            <div className="text-sm text-grey-300 mt-1">Invented student. KLP, MARCH 2027, Hanyang University. Consultant: Nadia.</div>
          </div>
          <div className="flex flex-wrap gap-2 items-start">
            <button onClick={() => setReset(true)} className="h-11 px-4 rounded-xl bg-gold text-ink font-bold text-sm">Reset portal password</button>
            <button onClick={onOpenPhone} className="h-11 px-4 rounded-xl bg-white/10 text-white font-semibold text-sm whitespace-nowrap">Open student’s phone view</button>
          </div>
        </div>
        <div>
          <StageBar current={3} dark />
          <div className="mt-2 text-sm font-semibold">
            Stage: Documents Under Review.{' '}
            <span className="font-normal text-grey-300">Moved back from Documents Verified on 7 Dec. Hanyang KLP documents are due today at 17:00.</span>
          </div>
          <div className="mt-1 text-[13px] text-grey-300">ASTRON moves him to Documents Verified by itself once every required document is approved.</div>
        </div>
      </section>

      {reset && (
        <section className="bg-white rounded-[18px] ring-2 ring-jade p-5 flex flex-wrap gap-4">
          <div className="flex-1 min-w-[240px]">
            <h4 className="font-bold">Password reset link ready</h4>
            <p className="text-[13px] text-grey-650 mt-1">No password is shown to staff. The link works once, for 24 hours.</p>
            <div className="mt-3 rounded-2xl bg-xe7f8ee p-3.5 text-sm leading-relaxed whitespace-pre-line">
              {'Hello Farhan,\nHere is your link to set a new password for your student portal:\nportal.youragency.com.bd/reset/••••••\nIt works once, for 24 hours.'}
            </div>
          </div>
          <div className="flex sm:flex-col gap-2">
            <button className="h-11 px-4 rounded-xl bg-ink text-white font-semibold text-sm">Copy message</button>
            <button onClick={() => setReset(false)} className="h-11 px-4 rounded-xl ring-1 ring-line-warm text-sm">Close</button>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-4 items-start">
        <section className={card}>
          <div className="flex flex-wrap justify-between items-baseline gap-2">
            <h4 className="text-[17px] font-bold">Documents</h4>
            <span className="text-[13px] text-grey-650">3 of 4 approved · 1 failed the checker</span>
          </div>
          <div className="mt-3 space-y-2.5">
            {FILE_DOCS.map(([name, file, ok, note]) => (
              <div key={name} className="rounded-2xl p-3.5 ring-1 ring-xececea" style={{ background: ok ? 'var(--color-paper)' : 'var(--color-xfff8f8)' }}>
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold">{name}</div>
                    <div className="text-[13px] text-grey-650">{file}</div>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={ok ? pill('var(--color-teal-chip)', 'var(--color-teal-text)') : pill('var(--color-rose-chip)', 'var(--color-rose-text)')}>
                    {ok ? 'Approved' : 'Failed the checker'}
                  </span>
                </div>
                <div className="mt-2 text-[13px] text-grey-800">{note}</div>
                {!ok && (
                  <button onClick={() => setFix(!fix)} className="mt-2.5 h-10 px-4 rounded-xl bg-ink text-white text-[13px] font-semibold">
                    {fix ? 'Hide fix message' : 'Show fix message'}
                  </button>
                )}
              </div>
            ))}
            {fix && (
              <div className="rounded-2xl bg-xe7f8ee p-3.5 text-sm leading-relaxed whitespace-pre-line">
                {'Hello Farhan,\nYour bank certificate is too blurry to read. Please upload a clear scan in your student portal before 17:00 today.\nThank you.'}
              </div>
            )}
            <div className="rounded-2xl p-3.5 border border-dashed border-xc9c9c4 text-[13px] text-grey-800">
              <strong>Rest of the KLP checklist:</strong> set by your agency: which documents, which are required, and how old a bank certificate may be.
            </div>
          </div>
        </section>

        <div className="space-y-4 min-w-0">
          <section className="rounded-[18px] p-5 ring-1 ring-xf5c2c7 bg-xfff8f8 text-sm">
            <h4 className="text-[17px] font-bold mb-2">Deadlines for Farhan</h4>
            <div className="flex justify-between gap-3">
              <span>
                <strong>Hanyang University KLP: documents for the March intake</strong>
                <span className="block text-xs text-grey-750">Not ready: bank certificate failed the checker</span>
              </span>
              <span className="shrink-0 font-bold text-rose-text">Today 17:00</span>
            </div>
          </section>
          <section className={`${card} text-sm`}>
            <h4 className="text-[17px] font-bold">Details</h4>
            <p className="text-xs text-grey-650 mt-1 mb-3">Picked from lists, not typed, so filters and reports stay correct.</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {[
                ['Study status', 'HSC PASSED'], ['English test', 'Not taken yet'], ['Korean level', 'BASIC (CAN READ HANGUL)'],
                ['Passport status', 'YES, VALID'], ['Bank certificate', 'YES'], ['Visa rejection history', 'NO']
              ].map(([k, v]) => (
                <div key={k}><div className="text-xs text-grey-650">{k}</div>{v}</div>
              ))}
            </div>
          </section>
          <section className={`${card} text-sm`}>
            <h4 className="text-[17px] font-bold mb-3">Payment, university, visa</h4>
            <div className="space-y-2.5">
              {[
                ['Payment verified', 'Mon 14 Sep 2026, by Nadia', 'var(--color-teal-text)'],
                ['Fees and instalments', 'Set by your agency', 'var(--color-grey-650)'],
                ['Hanyang University · KLP', 'Documents due today 17:00', 'var(--color-gold-text)'],
                ['Admission & Tuition (COA, SWIFT, DHL)', 'Next stages', 'var(--color-grey-650)'],
                ['Visa result: granted or refused', 'Recorded at Visa Result', 'var(--color-grey-650)']
              ].map(([k, v, c]) => (
                <div key={k} className="flex justify-between gap-3"><span>{k}</span><span className="text-right font-semibold" style={{ color: c }}>{v}</span></div>
              ))}
            </div>
          </section>
          <section className={`${card} text-[13.5px]`}>
            <h4 className="text-[17px] font-bold mb-3">Who did what</h4>
            <div className="space-y-2">
              {LOG.map(([when, what]) => (
                <div key={when} className="flex gap-3"><span className="w-[110px] shrink-0 text-grey-650">{when}</span><span>{what}</span></div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

const PHONE_TEXT = {
  en: {
    hello: 'Welcome, Farhan', stage: 'Stage 3 of 10: Documents Under Review', nextLabel: 'Before 5 pm today:',
    next: 'upload a clear scan of your bank certificate.', docs: 'My documents', progress: '3 of 4 approved',
    names: ['Passport', 'Picture', 'Payment receipt', 'Bank certificate'],
    approved: 'Approved', failed: 'Fix needed', passed: 'Passed the check',
    failNote: 'Too blurry: the text cannot be read. Please upload a clear scan.',
    passNote: 'Passed every rule. Your consultant will look at it next.',
    upload: 'Upload again', more: 'The rest of your document list comes from your agency.',
    contact: 'WhatsApp my consultant, Nadia', footer: 'Only your agency can see your file.'
  },
  bn: {
    hello: 'স্বাগতম, ফারহান', stage: 'বর্তমান ধাপ (১০টির মধ্যে ৩য়): Documents Under Review', nextLabel: 'আজ বিকেল ৫টার মধ্যে:',
    next: 'পরিষ্কার স্ক্যান করা ব্যাংক সার্টিফিকেট আপলোড করুন।', docs: 'আমার কাগজপত্র', progress: '৪টির মধ্যে ৩টি অনুমোদিত',
    names: ['পাসপোর্ট', 'ছবি', 'পেমেন্ট রিসিট', 'ব্যাংক সার্টিফিকেট'],
    approved: 'অনুমোদিত', failed: 'ঠিক করতে হবে', passed: 'যাচাইয়ে পাস করেছে',
    failNote: 'ছবিটি ঝাপসা, লেখা পড়া যাচ্ছে না। পরিষ্কার স্ক্যান আপলোড করুন।',
    passNote: 'সব নিয়মে পাস করেছে। এখন আপনার কনসালট্যান্ট দেখবেন।',
    upload: 'আবার আপলোড করুন', more: 'বাকি কাগজপত্রের তালিকা আপনার এজেন্সি দেবে।',
    contact: 'কনসালট্যান্ট নাদিয়াকে WhatsApp করুন', footer: 'আপনার ফাইল শুধু আপনার এজেন্সি দেখতে পারবে।'
  }
};

const StudentPhone = () => {
  const [lang, setLang] = useState('en');
  const [bank, setBank] = useState('failed');
  const t = PHONE_TEXT[lang];
  const docs = [['approved'], ['approved'], ['approved'], [bank]];
  return (
    <div className="flex justify-center">
      <div className="w-full max-w-[390px] rounded-[36px] bg-ink p-2.5 shadow-phone">
        <div className="rounded-[28px] overflow-hidden bg-mist-warm text-ink" style={{ fontFamily: "Geist, 'Hind Siliguri', system-ui, sans-serif" }}>
          <div className="bg-ink text-white px-4 pt-4 pb-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-bold tracking-[2px]">ASTRON<span className="text-gold">.</span></span>
              <div role="group" aria-label="Language" className="flex rounded-full bg-white/10 p-[3px]">
                {[['en', 'EN'], ['bn', 'বাংলা']].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setLang(id)}
                    aria-pressed={lang === id}
                    className="h-8 px-3 rounded-full text-[13px] font-semibold"
                    style={lang === id ? pill('var(--color-paper)', 'var(--color-ink)') : pill('transparent', 'var(--color-paper)')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xl font-bold">{t.hello}</div>
              <div className="text-[13px] text-grey-300 mt-1">KLP, MARCH 2027, Hanyang University</div>
              <div className="text-[13px] text-grey-300">{t.stage}</div>
            </div>
            <StageBar current={3} dark height={6} />
            <div className="rounded-xl px-3 py-2.5 text-[13px] leading-snug" style={{ background: 'rgba(212,175,55,.16)' }}>
              <strong className="text-gold">{t.nextLabel}</strong> {t.next}
            </div>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex justify-between items-baseline gap-2">
              <span className="text-lg font-bold">{t.docs}</span>
              <span className="text-[13px] text-grey-650">{t.progress}</span>
            </div>
            {docs.map(([s], i) => (
              <div key={i} className="rounded-2xl p-3.5 ring-1 ring-xe6e6e3" style={{ background: s === 'failed' ? 'var(--color-xfff8f8)' : s === 'passed' ? 'var(--color-teal-wash)' : 'var(--color-paper)' }}>
                <div className="flex justify-between items-center gap-2">
                  <span className="font-semibold text-[14.5px]">{t.names[i]}</span>
                  <span className="text-xs font-bold px-2 py-1 rounded-full" style={s === 'failed' ? pill('var(--color-rose-chip)', 'var(--color-rose-text)') : pill('var(--color-teal-chip)', 'var(--color-teal-text)')}>
                    {t[s]}
                  </span>
                </div>
                {i === 3 && <div className="mt-1.5 text-[13px] leading-snug text-grey-800">{s === 'failed' ? t.failNote : t.passNote}</div>}
                {i === 3 && s === 'failed' && (
                  <button onClick={() => setBank('passed')} className="mt-2.5 w-full h-11 rounded-xl bg-ink text-white font-semibold text-sm">
                    {t.upload}
                  </button>
                )}
              </div>
            ))}
            <div className="rounded-2xl p-3 border border-dashed border-xc9c9c4 text-[13px] text-grey-800">{t.more}</div>
            <div className="h-11 rounded-xl ring-1 ring-jade bg-white text-teal-text font-semibold text-sm grid place-items-center">{t.contact}</div>
            <div className="text-xs text-grey-650 text-center">{t.footer}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TABS = [
  { id: 'home', label: 'Staff home', Icon: Monitor },
  { id: 'file', label: 'Student file', Icon: UserRound },
  { id: 'phone', label: 'Student’s phone', Icon: Smartphone },
  { id: 'exec', label: 'Owner & CEO', Icon: Briefcase }
];

export const ProductPreviewSection = () => {
  const [tab, setTab] = useState('home');
  return (
    <section id="product" className="py-20 lg:py-28 bg-mist-warm border-y border-line scroll-mt-16">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
                <h2 className="ax-display mt-2 text-[32px] sm:text-[46px] leading-[1.05] font-semibold max-w-3xl">
          The screens your staff, students and owner will use.
        </h2>
        <p className="mt-3 max-w-2xl text-[15.5px] text-grey-700">
          Every morning, staff see which students are not ready for which university deadline, and why. Click
          through the four screens with invented students: the buttons and forms work, and nothing is sent or saved.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-x333333">
          {['Deadlines linked to students', 'A reply clock on every request', 'Paid but no documents, chased', 'Stages move with proof', 'Finance and staff for the owner and CEO'].map((x) => (
            <li key={x} className="inline-flex items-center gap-1.5"><Check className="w-4 h-4 text-jade" />{x}</li>
          ))}
        </ul>

        <div role="tablist" aria-label="ASTRON screens" className="mt-8 inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-white ring-1 ring-line-warm">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 h-11 px-4 rounded-xl text-sm font-semibold transition ${tab === id ? 'bg-ink text-white' : 'text-grey-700 hover:text-ink'}`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        <div className="mt-5" role="tabpanel">
          {tab === 'home' && <StaffHome onOpenFile={() => setTab('file')} />}
          {tab === 'file' && <StudentFile onOpenPhone={() => setTab('phone')} />}
          {tab === 'phone' && <StudentPhone />}
          {tab === 'exec' && <ExecView />}
        </div>
      </div>
    </section>
  );
};
