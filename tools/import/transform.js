import { mapHangeulStage, deriveStage, STAGES } from '../../shared/stages.js';
import { stageOf, docsKind } from './validate.js';

// Hangeul writes "—" for an empty field. ASTRON stores it as empty (null); the raw value stays in hangeul_record.
const v = (x) => { const s = String(x ?? '').trim(); return s === '' || s === '—' || s === '-' ? null : s; };
const num = (x) => { const s = v(x); return s && !isNaN(Number(s.replace(/,/g, ''))) ? Number(s.replace(/,/g, '')) : null; };
const isoDate = (x) => { const s = v(x); return s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; };

// English test: only clear forms are typed; everything else goes to the review list and the raw text is kept.
export function parseEnglish(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (['NOT YET', 'N/A', 'NO', 'NONE', '(EMPTY)', '', '—'].includes(s)) return { type: 'NONE', score: null };
  if (s === 'MOI') return { type: 'MOI', score: null };
  const m = s.match(/^(IELTS|TOEFL|TOPIK|CEFR)\s*-?\s*([0-9.]+|[ABC][12])?$/);
  return m ? { type: m[1], score: m[2] ?? null } : null;
}

export function transform(run) {
  const out = { students: [], applications: [], flags: [], payments: [], documents: [], visa: [], review: [] };
  run.students.forEach((x, i) => {
    const d = x.detail, e = x.export || {};
    const id = v(x.list.studentId) || (x.list.student.match(/\b[A-Z]+-[\w-]+\b/) || [])[0];
    if (!id) { out.review.push(`row ${i + 1}: no Student ID, skipped`); return; }
    const hStage = stageOf(x.list.stage);
    const mapped = mapHangeulStage(hStage);
    if (mapped.needsOwner || !mapped.stage) { out.review.push(`${id}: stage "${x.list.stage}" needs the owner`); return; }
    const eng = parseEnglish(d['IELTS/TOEFL']);
    if (!eng) out.review.push(`${id}: English test "${d['IELTS/TOEFL']}" kept as written; type not clear`);
    const intake = (x.list.programIntake.match(/(DECEMBER|MARCH|JUNE|SEPTEMBER) \d{4}/) || [''])[0];
    const program = x.list.programIntake.replace(/ (DECEMBER|MARCH|JUNE|SEPTEMBER) \d{4}$/, '');
    const chosen = v(x.chosenUniversity);
    out.students.push({
      hangeul_student_id: id, full_name: v(d['Full Name']) || x.list.student, surname: v(d['Surname']), given_name: v(d['Given Name']),
      date_of_birth: isoDate(d['DOB']), gender: v(d['Gender']), mobile: v(d['Mobile']), email: v(d['Email']), guardian_whatsapp: v(d['Guardian WhatsApp']),
      district: v(d['District']), address: v(d['Address']), father_name: v(d['Father']), father_occupation: v(d['Father Occupation']), mother_name: v(d['Mother']),
      passport_number: v(d['Passport No']), passport_status: v(d['Passport Status']), passport_expiry: isoDate(d['Passport Expiry']),
      study_status: v(d['Study Status']),
      ssc_year: num(d['SSC Year']), ssc_gpa: num(d['SSC GPA']), ssc_group: v(d['SSC Group']), ssc_school: v(d['SSC School']),
      hsc_year: num(d['HSC Year']), hsc_gpa: num(d['HSC GPA']), hsc_group: v(d['HSC Group']), hsc_college: v(d['HSC College']),
      bachelor_university: v(d['University']), bachelor_subject: v(d['Subject']), bachelor_degree: v(d['Degree']), bachelor_cgpa: num(d['CGPA']),
      program, intake, field: v(d['Field']), korean_level: v(d['Korean Level']),
      english_test_type: eng?.type ?? null, english_test_score: eng?.score ?? null, english_test_raw: v(d['IELTS/TOEFL']),
      applied_korea_before: v(d['Applied to Korea Before']), visa_rejection_history: v(d['Visa Rejection History']),
      sponsor_relation: v(d['Sponsor']), sponsor_occupation: v(d['Sponsor Occupation']), bank_solvency: v(d['Bank Solvency']), source: v(d['How Heard']),
      preferred_university: v(d['Preferred University']), final_university: v(d['Final University']), applied_on: v(d['Applied On']),
      consultant_name: v(d['Consultant']), chosen_university_name: chosen,
      stage: null, // set below from the proof, not from Hangeul's stage
      hangeul_stage: x.list.stage,
      hangeul_record: { list: x.list, detail: d, export: x.export ?? null, payment: x.payment ?? null, progress: x.progress ?? [] }
    });
    x.applications.forEach((a) => out.applications.push({ hangeulId: id, university: a.university, status: a.status, program: a.program || program }));
    // Payment as Hangeul recorded it; who verified it in ASTRON is set by the loader (verifier order).
    const payStatus = (x.list.payment.split(' ')[0] || '').toLowerCase();
    if (['verified', 'pending', 'rejected'].includes(payStatus)) {
      out.payments.push({ hangeulId: id, status: payStatus, portalOrder: i + 1, amount: num((d['Payment Amount'] || '').replace(/\s*BDT$/, '')), method: v(e['Payment Method']) || v((x.payment?.method)), hangeulVerifiedBy: v(e['Verified By']) });
    } else out.review.push(`${id}: payment "${x.list.payment}" not understood`);
    // Real-life first step: the student's passport and payment receipt.
    if (x.payment?.hasReceipt) out.documents.push({ hangeulId: id, doc_type: 'payment_receipt', status: payStatus === 'verified' ? 'approved' : 'checking' });
    if (x.payment?.hasPassportCopy) out.documents.push({ hangeulId: id, doc_type: 'passport', status: 'checking' });
    else out.review.push(`${id}: no passport copy on the portal`);
    if (e['VIN Status'] || e['Visa Result']) {
      const res = (v(e['Visa Result']) || '').toLowerCase();
      out.visa.push({ hangeulId: id, vin_status: v(e['VIN Status']), result: res === 'approved' ? 'granted' : res === 'rejected' ? 'refused' : 'pending' });
    }
    // ASTRON's own stage: walk from Lead, one stage at a time, as far as the proof goes.
    const kind = docsKind(x.list.docs);
    const pct = Number((x.list.docs.match(/(\d+)%/) || [])[1] || 0);
    const order = (k) => STAGES.find((st) => st.key === k)?.order ?? 0;
    const confirmedThrough = new Set();
    // Documents: all sent, none rejected, and Hangeul's staff verified them (a person checked the file).
    if (pct === 100 && kind !== 'rejected' && order(mapped.stage) >= order('file_ready')) confirmedThrough.add('documents');
    // File ready: the file was sent to at least one university.
    if (x.applications.length > 0) confirmedThrough.add('file_ready');
    const vin = (v(e['VIN Status']) || '').toLowerCase();
    const evidence = {
      docs: out.documents.filter((dd) => dd.hangeulId === id).map((dd) => ({ type: dd.doc_type, status: dd.status })),
      payments: [{ status: payStatus }], applications: x.applications, confirmedThrough,
      visa: { vin_status: vin === 'issued' ? 'Issued' : null }
    };
    const derived = deriveStage(evidence);
    const row = out.students[out.students.length - 1];
    row.stage = derived.stage;
    const flags = new Map();
    if (order(mapped.stage) > order(derived.stage)) flags.set('stage_skipped', `import: Hangeul has "${x.list.stage}"; ASTRON stops at ${derived.stage}: ${derived.missing.join(', ')}`);
    if (kind === 'rejected') flags.set('waiting_on_student', 'import: documents rejected on the portal, re-upload requested');
    flags.forEach((note, k) => out.flags.push({ hangeulId: id, kind: k, note }));
  });
  // ASTRON's order: earliest ASTRON stage first, ties in the portal's list order.
  const stageOrder = Object.fromEntries(STAGES.map((st) => [st.key, st.order]));
  const stageById = Object.fromEntries(out.students.map((st) => [st.hangeul_student_id, st.stage]));
  [...out.payments].sort((a, b) => stageOrder[stageById[a.hangeulId]] - stageOrder[stageById[b.hangeulId]] || a.portalOrder - b.portalOrder)
    .forEach((p, n) => (p.listOrder = n + 1));
  return out;
}
