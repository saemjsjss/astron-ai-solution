import { EXPECTED_LABELS, checkLabels } from './labels.js';

export const MASTERS_EXPECTED = {
  students: 44,
  stages: { 'Admission & Tuition': 24, 'Payment Verified': 8, 'University Applied': 7, 'Documents Under Review': 3, 'Documents Verified': 2 },
  docs: { partial: 32, allMissing: 8, rejected: 3, resubmitted: 1 },
  payment: { Verified: 44 },
  intake: { 'MARCH 2027': 44 }
};
const STAGE_NAMES = ['Application Received','Payment Verified','Documents Under Review','Documents Verified','University Applied','Admission & Tuition','VIN Application','Embassy Submission','Visa Result','Admitted / Completed','Payment Rejected','Documents Requested','Accepted'];
export const stageOf = (cell) => STAGE_NAMES.find((n) => cell.startsWith(n)) ?? null;
export const docsKind = (cell) => /All Missing/.test(cell) ? 'allMissing' : /rejected/.test(cell) ? 'rejected' : /Resubmitted/.test(cell) ? 'resubmitted' : /\d+%/.test(cell) ? 'partial' : 'unknown';
const tally = (xs) => xs.reduce((m, x) => ((m[x] = (m[x] || 0) + 1), m), {});
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

export function validate(run, exp) {
  const problems = [];
  const s = run.students || [];
  if (s.length !== exp.students) problems.push(`${exp.students} students expected, found ${s.length}`);
  const stages = tally(s.map((x) => stageOf(x.list.stage) ?? `unknown stage: ${x.list.stage}`));
  if (!same(stages, exp.stages)) problems.push(`stage totals differ: ${JSON.stringify(stages)}`);
  const docs = tally(s.map((x) => docsKind(x.list.docs)));
  if (!same(docs, exp.docs)) problems.push(`document totals differ: ${JSON.stringify(docs)}`);
  const pay = tally(s.map((x) => x.list.payment.split(' ')[0]));
  if (!same(pay, exp.payment)) problems.push(`payment totals differ: ${JSON.stringify(pay)}`);
  const intake = tally(s.map((x) => (x.list.programIntake.match(/(DECEMBER|MARCH|JUNE|SEPTEMBER) \d{4}/) || ['?'])[0]));
  if (!same(intake, exp.intake)) problems.push(`intake totals differ: ${JSON.stringify(intake)}`);
  s.forEach((x, i) => {
    const { missing, extra } = checkLabels(Object.keys(x.detail));
    missing.forEach((l) => problems.push(`student ${i + 1}: missing label: ${l}`));
    extra.forEach((l) => problems.push(`student ${i + 1}: unexpected label: ${l}`));
    for (const l of EXPECTED_LABELS) if (x.detail[l] === '') problems.push(`student ${i + 1}: ${l} is blank (mark "(empty)" if empty on purpose)`);
  });
  return { ok: problems.length === 0, problems };
}
