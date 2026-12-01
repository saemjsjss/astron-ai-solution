import React, { useState } from 'react';
import { AlertTriangle, CalendarDays, Check, ChevronLeft, ChevronRight, Download, Plus, Trash2 } from 'lucide-react';
import { addDays, bucketOf, buildIcs, fromIso, isIso, mergePlan, monthGrid, planStudent, toIso } from './calendarRules.js';

const phaseColor = (step) => (step <= 2 ? '#5227EB' : step <= 10 ? '#B8901F' : '#13836E');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const nice = (iso) => {
  const d = fromIso(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
};

// Invented students, placed around today.
const sampleEvents = (today) =>
  [
    [-2, 'Fix bank certificate', 'Mim Akter', 4],
    [0, 'Send originals by DHL', 'Nusrat Jahan', 7],
    [0, 'Follow-up call', 'Rafi Islam', 1],
    [3, 'Application cut-off', 'Farhan Sadik', 6],
    [6, 'Embassy visit', 'Rahim Ahmed', 11],
    [12, 'Collect SWIFT copy', 'Nusrat Jahan', 8],
    [19, 'Flight to Seoul', 'Tanvir Hasan', 12],
    [24, 'Collect service charge', 'Tanvir Hasan', 13]
  ].map(([n, title, student, step], i) => ({ id: `s${i}`, date: addDays(today, n), title, student, step, done: false }));

export const AgencyCalendarSection = ({ steps, onOpenStep }) => {
  const today = toIso(new Date());
  const [events, setEvents] = useState(() => sampleEvents(today));
  const [view, setView] = useState(() => ({ y: new Date().getFullYear(), m: new Date().getMonth() }));
  const [picked, setPicked] = useState(today);
  const [form, setForm] = useState({ title: '', student: '', step: 1 });
  const [plan, setPlan] = useState({ student: '', travel: '' });
  const [note, setNote] = useState('');

  const move = (n) =>
    setView((v) => {
      const d = new Date(v.y, v.m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  const pick = (iso) => {
    const d = fromIso(iso);
    setPicked(iso);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };
  const change = (id, patch) => setEvents((p) => p.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const on = (iso) => events.filter((e) => e.date === iso).sort((a, b) => a.step - b.step);

  const addEvent = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setEvents((p) => [...p, { id: `n${Date.now()}`, date: picked, title: form.title.trim(), student: form.student.trim(), step: Number(form.step), done: false }]);
    setForm({ title: '', student: '', step: form.step });
  };

  const addPlan = (e) => {
    e.preventDefault();
    if (!plan.student.trim() || !isIso(plan.travel) || plan.travel <= today) {
      setNote('Type a student name and a travel date in the future.');
      return;
    }
    const made = planStudent(plan.student, plan.travel);
    const late = made.filter((x) => x.date < today).length;
    setEvents((p) => mergePlan(p, made));
    pick(made.find((x) => x.date >= today)?.date || made[made.length - 1].date);
    setNote(`${made.length} dates added.${late ? ` ${late} of them have already passed: this travel date is tight.` : ''}`);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([buildIcs(events.filter((e) => !e.done))], { type: 'text/calendar' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'astron-calendar.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const urgent = events
    .map((e) => ({ ...e, bucket: bucketOf(e, today) }))
    .filter((e) => ['overdue', 'today', 'week'].includes(e.bucket))
    .sort((a, b) => a.date.localeCompare(b.date));

  const input = 'h-10 px-3 rounded-xl bg-white ring-1 ring-black/10 text-sm text-[#0A0908] w-full min-w-0';

  return (
    <section id="calendar" className="py-20 lg:py-28 bg-[#F7F7F8] border-b border-[#EBEBEB] scroll-mt-16">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A0908] text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-3">
            <CalendarDays className="w-3.5 h-3.5" /> Agency calendar
          </div>
          <h2 className="ax-display text-[34px] sm:text-[50px] leading-[1.04] font-semibold">One missed date can cost an intake. See them all.</h2>
          <p className="mt-3 text-[16.5px] text-[#6B6B6B]">
            Enter one travel date and the pipeline steps get their dates. You can try it here; students are invented and nothing
            is saved.
          </p>
        </div>

        <form onSubmit={addPlan} className="mt-8 rounded-[22px] bg-[#0A0908] text-white p-4 sm:p-5 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <label className="text-xs font-bold text-slate-300">
            Student name
            <input value={plan.student} onChange={(e) => setPlan({ ...plan, student: e.target.value })} placeholder="Sample student" className={`${input} mt-1`} />
          </label>
          <label className="text-xs font-bold text-slate-300">
            Travel date
            <input type="date" value={plan.travel} onChange={(e) => setPlan({ ...plan, travel: e.target.value })} className={`${input} mt-1`} />
          </label>
          <button type="submit" className="h-10 px-5 rounded-xl bg-[#D4AF37] text-[#0A0908] text-sm font-bold">
            Plan all steps
          </button>
          <p className="sm:col-span-3 text-xs text-slate-300" role="status">
            {note || 'Uses sample timing, for example documents 150 days before travel. You set your own.'}
          </p>
        </form>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
          <div className="rounded-[26px] bg-white ring-1 ring-[#EBEBEB] p-3 sm:p-5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <h3 className="text-lg sm:text-xl font-bold mr-auto">
                {MONTHS[view.m]} {view.y}
              </h3>
              <button onClick={() => pick(today)} className="h-9 px-3 rounded-xl ring-1 ring-black/10 text-xs font-bold">
                Today
              </button>
              <button onClick={() => move(-1)} aria-label="Previous month" className="w-9 h-9 grid place-items-center rounded-xl ring-1 ring-black/10">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => move(1)} aria-label="Next month" className="w-9 h-9 grid place-items-center rounded-xl ring-1 ring-black/10">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#6B6B6B]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {monthGrid(view.y, view.m).map((iso) => {
                const list = on(iso);
                const inMonth = fromIso(iso).getMonth() === view.m;
                return (
                  <button
                    key={iso}
                    data-day={iso}
                    onClick={() => pick(iso)}
                    aria-pressed={iso === picked}
                    aria-label={`${nice(iso)}, ${list.length} item${list.length === 1 ? '' : 's'}`}
                    className={`min-w-0 min-h-[52px] sm:min-h-[92px] rounded-xl p-1 sm:p-1.5 text-left flex flex-col gap-1 ring-1 transition ${
                      iso === picked ? 'ring-2 ring-[#0A0908]' : 'ring-[#EBEBEB] hover:ring-black/30'
                    } ${inMonth ? 'bg-white' : 'bg-[#F7F7F8] text-[#9a9a9a]'}`}
                  >
                    <span className={`text-xs font-bold w-6 h-6 grid place-items-center rounded-full ${iso === today ? 'bg-[#D4AF37] text-[#0A0908]' : ''}`}>
                      {fromIso(iso).getDate()}
                    </span>
                    <span className="flex sm:hidden flex-wrap gap-0.5">
                      {list.slice(0, 4).map((e) => (
                        <span key={e.id} className="w-1.5 h-1.5 rounded-full" style={{ background: e.done ? '#c4c4c4' : phaseColor(e.step) }} />
                      ))}
                    </span>
                    <span className="hidden sm:flex flex-col gap-0.5 min-w-0">
                      {list.slice(0, 2).map((e) => (
                        <span
                          key={e.id}
                          className={`truncate rounded px-1 text-[10.5px] font-semibold text-white ${e.done ? 'line-through' : ''}`}
                          style={{ background: e.done ? '#9a9a9a' : phaseColor(e.step) }}
                        >
                          {e.title}
                        </span>
                      ))}
                      {list.length > 2 && <span className="text-[10.5px] font-bold text-[#6B6B6B]">+{list.length - 2} more</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] font-semibold text-[#555]">
              {[[1, 'Steps 1–2'], [3, 'Steps 3–10'], [11, 'Steps 11–13']].map(([s, l]) => (
                <span key={l} className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: phaseColor(s) }} /> {l}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4 min-w-0">
            <div className="rounded-[26px] bg-white ring-1 ring-[#EBEBEB] p-5">
              <h3 className="text-base font-bold">{picked === today ? 'Today' : nice(picked)}</h3>
              <div className="mt-3 space-y-2">
                {on(picked).map((e) => (
                  <div key={e.id} data-event={e.id} className="rounded-xl bg-[#F7F7F8] p-2.5 flex items-start gap-2">
                    <button
                      onClick={() => change(e.id, { done: !e.done })}
                      aria-label={`Done: ${e.title}`}
                      aria-pressed={e.done}
                      className={`w-6 h-6 mt-0.5 shrink-0 rounded-md grid place-items-center ${e.done ? 'bg-[#1FA88E] text-white' : 'ring-1 ring-black/25'}`}
                    >
                      {e.done && <Check className="w-4 h-4" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-bold break-words ${e.done ? 'line-through text-[#6B6B6B]' : ''}`}>{e.title}</div>
                      <button onClick={() => onOpenStep(e.step)} className="text-xs text-[#555] text-left hover:underline break-words">
                        {e.student ? `${e.student} • ` : ''}step {e.step}
                      </button>
                    </div>
                    <button onClick={() => setEvents((p) => p.filter((x) => x.id !== e.id))} aria-label={`Delete: ${e.title}`} className="w-7 h-7 grid place-items-center text-[#6B6B6B]">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {on(picked).length === 0 && <p className="text-sm text-[#6B6B6B]">Nothing on this day.</p>}
              </div>
              <form onSubmit={addEvent} className="mt-4 pt-4 border-t border-[#EBEBEB] space-y-2">
                <input aria-label="What" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Add: DHL pickup, embassy visit…" className={input} />
                <input aria-label="Student" value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} placeholder="Student (optional)" className={input} />
                <select aria-label="Pipeline step" value={form.step} onChange={(e) => setForm({ ...form, step: e.target.value })} className={input}>
                  {steps.map((s) => (
                    <option key={s.step} value={s.step}>
                      Step {s.step}: {s.shortTitle}
                    </option>
                  ))}
                </select>
                <button type="submit" className="w-full h-10 rounded-xl bg-[#0A0908] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5">
                  <Plus className="w-4 h-4" /> Add to this day
                </button>
              </form>
            </div>

            <div className="rounded-[26px] bg-white ring-1 ring-[#EBEBEB] p-5">
              <h3 className="text-base font-bold">Late, today and next 7 days</h3>
              <div className="mt-3 space-y-1.5 max-h-64 overflow-y-auto" data-urgent>
                {urgent.map((e) => (
                  <button key={e.id} onClick={() => pick(e.date)} className="w-full text-left rounded-xl bg-[#F7F7F8] hover:bg-[#EFEFEF] px-3 py-2 text-[13px]">
                    <span className={`flex items-center gap-1.5 text-xs font-bold ${e.bucket === 'overdue' ? 'text-rose-700' : e.bucket === 'today' ? 'text-[#8a6a10]' : 'text-[#6B6B6B]'}`}>
                      {e.bucket === 'overdue' && <AlertTriangle className="w-3.5 h-3.5" />}
                      {e.bucket === 'overdue' ? `Late: ${nice(e.date)}` : e.bucket === 'today' ? 'Today' : nice(e.date)}
                    </span>
                    <span className="font-semibold break-words">
                      {e.title}
                      {e.student && ` • ${e.student}`}
                    </span>
                  </button>
                ))}
                {urgent.length === 0 && <p className="text-sm text-[#6B6B6B]">Nothing urgent.</p>}
              </div>
              <button onClick={download} disabled={!events.some((e) => !e.done)} className="mt-4 w-full h-10 rounded-xl ring-1 ring-black/15 text-sm font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50">
                <Download className="w-4 h-4" /> Download for Google Calendar
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
