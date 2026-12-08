import { mapHangeulStage, evidenceFlags, STAGES } from '../../shared/stages.js';
import { stageOf, docsKind } from './validate.js';

export function parseEnglish(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (['NOT YET', 'N/A', 'NO', 'NONE', '(EMPTY)', ''].includes(s)) return { type: 'NONE', score: null };
  if (s === 'MOI') return { type: 'MOI', score: null };
  const m = s.match(/^(IELTS|TOEFL|TOPIK|CEFR)\s*([0-9.]+|[ABC][12])?$/);
  return m ? { type: m[1], score: m[2] ?? null } : null;
}
const num = (v) => (v && !isNaN(Number(v)) ? Number(v) : null);

export function transform(run) {
  const out = { students: [], applications: [], flags: [], payments: [], review: [] };
  run.students.forEach((x, i) => {
    const d = x.detail;
    const id = (x.list.student.match(/\bHG[-\w]+\b/) || [d['Student ID']])[0];
    if (!id) { out.review.push(`row ${i + 1}: no Student ID, skipped`); return; }
    const hStage = stageOf(x.list.stage);
    const mapped = mapHangeulStage(hStage);
    if (mapped.needsOwner || !mapped.stage) { out.review.push(`${id}: stage "${hStage}" needs the owner`); return; }
    const eng = parseEnglish(d['IELTS/TOEFL']);
    if (!eng) out.review.push(`${id}: English test "${d['IELTS/TOEFL']}" not understood`);
    const [program, intake] = [x.list.programIntake.replace(/ (DECEMBER|MARCH|JUNE|SEPTEMBER) \d{4}$/, ''), (x.list.programIntake.match(/(DECEMBER|MARCH|JUNE|SEPTEMBER) \d{4}/) || [''])[0]];
    out.students.push({
      hangeul_student_id: id, full_name: x.list.student.split(' HG')[0], surname: d['Surname'] || null,
      gender: d['Gender'] || null, mobile: d['Mobile'] || null, email: d['Email'] || null, guardian_whatsapp: d['Guardian WhatsApp'] || null,
      district: d['District'] || null, address: d['Address'] || null, father_name: d['Father'] || null, mother_name: d['Mother'] || null,
      passport_number: d['Passport'] || null,
      ssc_year: num(d['SSC Year']), ssc_gpa: num(d['SSC GPA']), ssc_group: d['SSC Group'] || null, ssc_school: d['SSC School'] || null,
      hsc_year: num(d['HSC Year']), hsc_gpa: num(d['HSC GPA']), hsc_group: d['HSC Group'] || null, hsc_college: d['HSC College'] || null,
      bachelor_university: d['University'] || null, bachelor_subject: d['Subject'] || null, bachelor_degree: d['Degree'] || null, bachelor_cgpa: num(d['CGPA']),
      program, intake, field: d['Field'] || null, english_test_type: eng?.type ?? null, english_test_score: eng?.score ?? null,
      applied_korea_before: d['Applied to Korea Before'] || null, visa_rejection_history: d['Visa Rejection History'] || null,
      consultant_name: d['Consultant'] || null, chosen_university_name: x.list.university.split(/ (Applied|Accepted):/)[0].trim(),
      stage: mapped.stage
    });
    const payStatus = (x.list.payment.split(' ')[0] || '').toLowerCase();
    if (['verified', 'pending', 'rejected'].includes(payStatus)) out.payments.push({ hangeulId: id, status: payStatus, portalOrder: i + 1 });
    else out.review.push(`${id}: payment "${x.list.payment}" not understood`);
    x.applications.forEach((a) => out.applications.push({ hangeulId: id, university: a.university, status: a.status }));
    const flags = new Set([...mapped.flags, ...evidenceFlags({ stage: mapped.stage, applications: x.applications, docsSummary: { missingAll: docsKind(x.list.docs) === 'allMissing', rejected: 0 } })]);
    if (docsKind(x.list.docs) === 'rejected' && mapped.stage === 'documents') flags.add('waiting_on_student');
    flags.forEach((kind) => out.flags.push({ hangeulId: id, kind }));
  });
  // ASTRON's order: earliest ASTRON stage first, ties in the portal's list order.
  const stageOrder = Object.fromEntries(STAGES.map((st) => [st.key, st.order]));
  const stageOf_ = Object.fromEntries(out.students.map((st) => [st.hangeul_student_id, st.stage]));
  const sorted = [...out.payments].sort((a, b) => stageOrder[stageOf_[a.hangeulId]] - stageOrder[stageOf_[b.hangeulId]] || a.portalOrder - b.portalOrder);
  sorted.forEach((p, i) => (p.listOrder = i + 1));
  return out;
}
