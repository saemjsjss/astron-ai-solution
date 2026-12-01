import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  RotateCcw,
  X
} from 'lucide-react';

// Invented students for the demo board.
const BOARD_STUDENTS = [
  { id: 1, name: 'Farhan Sadik', uni: 'Hanyang', step: 4 },
  { id: 2, name: 'Nusrat Jahan', uni: 'Gachon', step: 9 },
  { id: 3, name: 'Rahim Ahmed', uni: 'Gachon', step: 11 },
  { id: 4, name: 'Mim Akter', uni: 'Sejong', step: 2 },
  { id: 5, name: 'Tanvir Hasan', uni: 'Konkuk', step: 12 }
];

const PHASE_COLOR = { phase1: '#5227EB', phase2: '#D4AF37', phase3: '#1FA88E' };

export const PipelineBoard = ({ steps, phases, onOpenStep }) => {
  const [students, setStudents] = useState(BOARD_STUDENTS);
  const [phase, setPhase] = useState('all');
  // step 14 means all 13 steps are done
  const stepOf = (s) => steps[Math.min(s.step, 13) - 1];
  const isDone = (s) => s.step > 13;
  const shown = students.filter((s) => phase === 'all' || (!isDone(s) && stepOf(s).phase === phase));

  const advance = (id) =>
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, step: Math.min(14, s.step + 1) } : s)));

  return (
    <div className="w-full rounded-[28px] bg-[#0A0908] text-white p-4 sm:p-7 text-left shadow-[0_40px_90px_-40px_rgba(0,0,0,.6)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
            Interactive demo • invented students
          </div>
          <div className="text-lg sm:text-xl font-bold mt-0.5">Agency pipeline: where is every file?</div>
        </div>
        <button
          onClick={() => {
            setStudents(BOARD_STUDENTS);
            setPhase('all');
          }}
          className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl bg-white/10 text-xs font-bold hover:bg-white/20 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
        {[{ id: 'all', title: 'All files' }, ...phases].map((p) => {
          const count = students.filter((s) => p.id === 'all' || (!isDone(s) && stepOf(s).phase === p.id)).length;
          const on = phase === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setPhase(p.id)}
              aria-pressed={on}
              className={`p-3 rounded-2xl text-left transition ${
                on ? 'bg-white text-[#0A0908]' : 'bg-white/[.07] hover:bg-white/[.12]'
              }`}
            >
              <div className="text-2xl font-bold ax-num">{count}</div>
              <div className={`text-[11.5px] font-semibold ${on ? 'text-[#555]' : 'text-slate-300'}`}>{p.title}</div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 space-y-2">
        {shown.map((s) => {
          const st = stepOf(s);
          const done = isDone(s);
          const color = done ? '#1FA88E' : PHASE_COLOR[st.phase];
          return (
            <div key={s.id} className="rounded-2xl bg-white/[.06] p-3 sm:p-3.5 grid grid-cols-1 lg:grid-cols-[170px_minmax(0,1fr)_auto] gap-3 lg:items-center">
              <div>
                <div className="text-sm font-bold">{s.name}</div>
                <div className="text-[11.5px] text-slate-400">{s.uni} University</div>
              </div>
              <div className="min-w-0">
                <div className="flex gap-[3px]" role="img" aria-label={done ? 'All 13 steps done' : `Step ${s.step} of 13`}>
                  {steps.map((x) => (
                    <span
                      key={x.step}
                      className="h-2 flex-1 rounded-full transition-colors duration-300"
                      style={{
                        background: x.step < s.step ? '#1FA88E' : x.step === s.step ? color : 'rgba(255,255,255,.14)'
                      }}
                    />
                  ))}
                </div>
                <button
                  onClick={() => onOpenStep(st.step)}
                  className="mt-1.5 text-[12.5px] font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1 text-left"
                >
                  {done ? 'All 13 steps done ✓' : `Step ${s.step}: ${st.shortTitle}`}
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
              <button
                onClick={() => advance(s.id)}
                disabled={done}
                className="h-9 px-4 rounded-xl bg-[#D4AF37] text-[#0A0908] text-xs font-bold hover:bg-[#E5A93C] transition disabled:bg-white/10 disabled:text-[#7FE0CB]"
              >
                {done ? 'File closed ✓' : 'Mark step done'}
              </button>
            </div>
          );
        })}
        {shown.length === 0 && (
          <div className="rounded-2xl bg-white/[.06] p-5 text-sm text-slate-300 text-center">
            No files in this stage. Press Reset to start again.
          </div>
        )}
      </div>
    </div>
  );
};

export const BeforeAfterSection = () => (
  <section className="py-20 lg:py-24 bg-white">
    <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
      <h2 className="ax-display text-[32px] sm:text-[46px] leading-[1.05] font-semibold max-w-3xl">
        Your files are in chats, folders and Excel. Put them in one pipeline.
      </h2>
      <div className="mt-8 grid md:grid-cols-2 gap-4">
        <div className="rounded-[26px] bg-[#F7F7F8] ring-1 ring-[#EBEBEB] p-6 sm:p-8">
          <div className="text-sm font-bold text-rose-700">Without one pipeline</div>
          <ul className="mt-4 space-y-3 text-[15px] text-[#555]">
            {[
              'Documents lost between WhatsApp chats',
              'Nobody is sure which step a student is on',
              'Staff type every visa form by hand, 15–20 minutes each',
              'Visa statuses searched one by one',
              'SWIFT copies, DHL numbers and fees in different places'
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <X className="w-4 h-4 mt-1 shrink-0 text-rose-600" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[26px] bg-[#0A0908] text-white p-6 sm:p-8">
          <div className="text-sm font-bold text-[#D4AF37]">With ASTRON</div>
          <ul className="mt-4 space-y-3 text-[15px] text-slate-200">
            {[
              'Every document sits on the student’s own file',
              'All 13 steps on one board, for every student',
              'The bot types the visa form; staff check and submit',
              'The bot checks every status and marks what changed',
              'SWIFT, DHL and service charge on the same file'
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <Check className="w-4 h-4 mt-1 shrink-0 text-[#1FA88E]" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </section>
);

const FAQ = [
  ['Does the bot submit visa forms by itself?', 'No. It types the form and waits. Your staff pick the embassy, check every page, solve the CAPTCHA and press submit.'],
  ['Where does the bot get the student data?', 'From your Excel sheet, one row per student. Photos come from a folder on your computer.'],
  ['What computer do we need for the visa form bot?', 'A Windows computer with Google Chrome or Microsoft Edge.'],
  ['What if the bot cannot fill a field?', 'It shows which field it missed, so your staff can type that one by hand.'],
  ['Does it check VIN and e-Visa results too?', 'Yes. The status bot checks all three on the Korea Visa Portal — VIN result, e-Visa result and visa application status — and writes an Excel report of what changed.'],
  ['Where is our student data stored?', 'On your own server or computer, or wherever you choose. ASTRON is installed for your agency; passports, bank papers and student files are not sent to ASTRON.'],
  ['Who else uses ASTRON?', 'Keystone Overseas BD and Hangeul Bangladesh run their Korea admission pipeline on it every working day. ASTRON is built and supported by ASM Traders in Dhanmondi, Dhaka.'],
  ['Can we see it before we pay?', 'Yes. Book a 15-minute demo and ask to see any of the 13 steps.']
];

export const FaqSection = () => (
  <section id="faq" className="py-20 lg:py-24 bg-white scroll-mt-16">
    <div className="max-w-[860px] mx-auto px-5 sm:px-8">
      <h2 className="ax-display text-[32px] sm:text-[44px] leading-[1.05] font-semibold">Questions agency owners ask</h2>
      <div className="mt-8 divide-y divide-[#EBEBEB] border-y border-[#EBEBEB]">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group py-4">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-4 text-[16px] font-bold">
              {q}
              <ChevronRight className="w-4 h-4 shrink-0 transition-transform group-open:rotate-90" />
            </summary>
            <p className="mt-2 text-[15px] text-[#555] leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export const FinalCta = ({ onDemo }) => (
  <section className="px-4 sm:px-6 pb-16 bg-white">
    <div className="max-w-[1240px] mx-auto rounded-[32px] bg-[#0A0908] text-white px-6 py-14 sm:py-20 text-center">
      <h2 className="ax-display text-[32px] sm:text-[52px] leading-[1.05] font-semibold max-w-3xl mx-auto">
        Bring one student file. See it go through all 13 steps.
      </h2>
      <p className="mt-4 text-slate-300">15 minutes. You choose which steps to see.</p>
      <button
        onClick={onDemo}
        className="mt-8 inline-flex items-center gap-2 h-12 px-7 rounded-xl bg-[#D4AF37] text-[#0A0908] font-bold hover:bg-[#E5A93C] transition"
      >
        Book a 15-Min Demo <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  </section>
);
