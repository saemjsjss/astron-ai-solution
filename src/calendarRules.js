// Pure date rules for the agency calendar. Dates are 'YYYY-MM-DD' strings in local time.
export const toIso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fromIso = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const isIso = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && toIso(fromIso(s)) === s;

export const addDays = (iso, n) => {
  const d = fromIso(iso);
  return toIso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
};

// Six weeks, Sunday first.
export const monthGrid = (year, month) => {
  const first = new Date(year, month, 1);
  return Array.from({ length: 42 }, (_, i) => toIso(new Date(year, month, 1 - first.getDay() + i)));
};

// Sample timing: days before travel for each pipeline step.
export const STEP_PLAN = [
  [3, 'Collect documents', 150],
  [4, 'Fix wrong documents', 140],
  [5, 'Select university', 130],
  [6, 'Application cut-off', 120],
  [7, 'Send originals by DHL', 100],
  [8, 'Collect SWIFT copy', 85],
  [9, 'Send SWIFT to university', 83],
  [10, 'Share offer letter', 75],
  [11, 'Visa form and embassy', 60],
  [12, 'Air ticket', 20],
  [13, 'Collect service charge', 10]
];

export const planStudent = (student, travel) =>
  STEP_PLAN.map(([step, title, before]) => ({
    id: `plan-${student.trim().toUpperCase()}-${step}`,
    date: addDays(travel, -before),
    title,
    student: student.trim(),
    step,
    done: false
  }));

// Planning a student again replaces the old plan, so dates are never doubled.
export const mergePlan = (events, plan) => {
  const ids = new Set(plan.map((e) => e.id));
  return [...events.filter((e) => !ids.has(e.id)), ...plan];
};

export const bucketOf = (e, today) => {
  if (e.done) return 'done';
  if (e.date < today) return 'overdue';
  if (e.date === today) return 'today';
  return e.date <= addDays(today, 7) ? 'week' : 'later';
};

const esc = (s) => s.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, '\\n');

// iCalendar lines may hold 75 bytes; longer ones continue on the next line after a space.
const fold = (line) => {
  const enc = new TextEncoder();
  let out = '';
  let len = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (len + n > 75) {
      out += '\r\n ';
      len = 1;
    }
    out += ch;
    len += n;
  }
  return out;
};

export const buildIcs = (events, now = new Date()) => {
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const day = (iso) => iso.replace(/-/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ASTRON//Agency Calendar//EN', 'CALSCALE:GREGORIAN'];
  for (const e of events) {
    const title = e.student ? `${e.student}: ${e.title}` : e.title;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${encodeURIComponent(e.id)}@astron`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day(e.date)}`,
      `DTEND;VALUE=DATE:${day(addDays(e.date, 1))}`,
      `SUMMARY:${esc(title)}`,
      `DESCRIPTION:${esc(`Pipeline step ${e.step}`)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(title)}`,
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
};
