import { useState } from 'react';
import { db, say } from './lib.js';
import { PROGRAMS } from './Requests.jsx';

// Public "Request a consultation" form. No login. It stores the request and gives it to a consultant in turn;
// it never shows anyone else's data.
const T = {
  en: { title: 'Request a free consultation', sub: 'Study in Korea. A consultant will call you within 24 hours.', name: 'Full name', phone: 'Mobile / WhatsApp', email: 'Email (optional)', city: 'City', program: 'Program', intake: 'Intake you want (optional)', edu: 'Your last degree and result (optional)', eng: 'IELTS / TOEFL / TOPIK (optional)', msg: 'Anything else? (optional)', send: 'Send request', sending: 'Sending…', done: 'Thank you! A consultant will call you within 24 hours.', choose: 'Choose…' },
  bn: { title: 'বিনামূল্যে পরামর্শের অনুরোধ', sub: 'কোরিয়ায় পড়াশোনা। ২৪ ঘণ্টার মধ্যে একজন কনসালট্যান্ট আপনাকে কল করবেন।', name: 'পূর্ণ নাম', phone: 'মোবাইল / হোয়াটসঅ্যাপ', email: 'ইমেইল (ঐচ্ছিক)', city: 'শহর', program: 'প্রোগ্রাম', intake: 'কোন ইনটেক চান (ঐচ্ছিক)', edu: 'সর্বশেষ ডিগ্রি ও ফলাফল (ঐচ্ছিক)', eng: 'IELTS / TOEFL / TOPIK (ঐচ্ছিক)', msg: 'আর কিছু? (ঐচ্ছিক)', send: 'অনুরোধ পাঠান', sending: 'পাঠানো হচ্ছে…', done: 'ধন্যবাদ! ২৪ ঘণ্টার মধ্যে একজন কনসালট্যান্ট আপনাকে কল করবেন।', choose: 'বেছে নিন…' }
};

export default function Apply() {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');
  const t = T[lang];
  const [f, setF] = useState({ name: '', phone: '', email: '', city: '', program: '', intake: '', edu: '', eng: '', msg: '' });
  const [state, setState] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const send = async (e) => {
    e.preventDefault(); setState('sending');
    const { error } = await db.rpc('submit_consultation', { p_name: f.name, p_phone: f.phone, p_email: f.email, p_city: f.city, p_program: f.program, p_intake: f.intake, p_education: f.edu, p_english: f.eng, p_message: f.msg });
    setState(error ? { error: say(error) } : 'done');
  };
  const field = (k, label, props = {}) => (
    <label className="block"><span className="label">{label}</span><input className="field mt-1" value={f[k]} onChange={set(k)} {...props} /></label>
  );
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 py-8">
      <div className="flex items-center">
        <span className="text-sm font-semibold tracking-[0.2em]">ASTRON</span>
        <div className="ml-auto flex rounded-lg border border-slate-200 p-0.5 text-xs" role="group" aria-label="Language">
          {[['en', 'EN'], ['bn', 'বাংলা']].map(([k, l]) => <button key={k} onClick={() => { setLang(k); localStorage.setItem('lang', k); }} aria-pressed={lang === k} className={`rounded-md px-2.5 py-1 font-medium ${lang === k ? 'bg-ink text-paper' : 'text-slate-600'}`}>{l}</button>)}
        </div>
      </div>
      <h1 className="mt-6 text-2xl font-semibold">{t.title}</h1>
      <p className="mt-1 text-sm text-slate-500">{t.sub}</p>
      {state === 'done' ? <p role="status" className="card mt-6 bg-teal-wash p-5 text-teal-text">{t.done}</p> : (
        <form onSubmit={send} className="card mt-6 space-y-4 p-5">
          {field('name', t.name, { required: true, minLength: 2, autoComplete: 'name' })}
          {field('phone', t.phone, { required: true, type: 'tel', inputMode: 'tel', autoComplete: 'tel' })}
          {field('email', t.email, { type: 'email', autoComplete: 'email' })}
          {field('city', t.city)}
          <label className="block"><span className="label">{t.program}</span>
            <select className="field mt-1" value={f.program} onChange={set('program')} required>
              <option value="">{t.choose}</option>{PROGRAMS.map((p) => <option key={p}>{p}</option>)}</select></label>
          {field('intake', t.intake, { placeholder: 'MARCH 2027' })}
          {field('edu', t.edu)}
          {field('eng', t.eng)}
          <label className="block"><span className="label">{t.msg}</span><textarea className="field mt-1" rows={3} value={f.msg} onChange={set('msg')} /></label>
          {state?.error && <p role="alert" className="rounded-lg bg-rose-wash px-3 py-2 text-sm text-rose-text">{state.error}</p>}
          <button className="btn-dark w-full" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
        </form>
      )}
    </main>
  );
}
