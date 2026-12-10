export const STAGES = [
  ['lead', 'Lead', 'Enquiry'], ['enrolled', 'Enrolled', 'Enquiry'],
  ['documents', 'Documents', 'Student file'], ['file_ready', 'File ready', 'Student file'],
  ['applied', 'Applied', 'Admission'], ['offer_tuition', 'Offer & tuition', 'Admission'],
  ['vin', 'VIN', 'Visa & departure'], ['visa_filed', 'Visa filed', 'Visa & departure'],
  ['visa_decided', 'Visa decided', 'Visa & departure'], ['departure', 'Departure', 'Visa & departure']
].map(([key, name, phase], i) => ({ key, name, phase, order: i + 1 }));

export const FLAGS = [
  ['needs_action', 'Needs action'], ['waiting_on_student', 'Waiting on student'],
  ['stage_skipped', 'Stage skipped, needs review'], ['payment_rejected', 'Payment rejected'],
  ['moved_intake', 'Moved to next intake'], ['withdrawn', 'Withdrawn / refunded']
].map(([key, name]) => ({ key, name }));

const MAP = {
  'Application Received': ['enrolled', []],
  'Payment Verified': ['documents', []],
  'Documents Under Review': ['documents', []],
  'Documents Requested': ['documents', ['waiting_on_student']],
  'Documents Verified': ['file_ready', []],
  'University Applied': ['applied', []],
  'Accepted': ['offer_tuition', []],
  'Admission & Tuition': ['offer_tuition', []],
  'VIN Application': ['vin', []],
  'Embassy Submission': ['visa_filed', []],
  'Visa Result': ['visa_decided', []],
  'Payment Rejected': ['enrolled', ['payment_rejected']]
};

export function mapHangeulStage(label) {
  const hit = MAP[String(label || '').trim()];
  if (!hit) return { stage: null, flags: [], needsOwner: true };
  return { stage: hit[0], flags: [...hit[1]], needsOwner: false };
}

const order = (key) => STAGES.find((s) => s.key === key)?.order ?? 0;

export function evidenceFlags({ stage, applications = [], docsSummary = { missingAll: false, rejected: 0 } }) {
  const flags = [];
  const accepted = applications.some((a) => a.status === 'accepted');
  if (order(stage) >= order('offer_tuition') && !accepted) flags.push('stage_skipped');
  else if (order(stage) >= order('file_ready') && docsSummary.missingAll) flags.push('stage_skipped');
  return flags;
}

export function canAutoFileReady(docs, requiredListSet) {
  if (!requiredListSet) return false;
  const required = docs.filter((d) => d.required);
  return required.length > 0 && required.every((d) => d.status === 'approved');
}

// ---- Real-life order: one stage at a time, each stage's proof first ----
// facts = { docs: [{type, status, required, file}], payments: [{status}], applications: [{status}],
//           checklist: {stageKey: [{done}]}, visa: {vin_status, embassy_date, result}, confirmed: boolean }
export const NEXT = Object.fromEntries(STAGES.map((s, i) => [s.key, STAGES[i + 1]?.key ?? 'completed']));

// Key documents every student needs approved, with the file, to leave Documents (same as core_doc_types()).
export const CORE_DOC_TYPES = ['passport', 'picture', 'academic_cert', 'birth_cert', 'student_nid', 'family_cert',
  'bank_statement', 'personal_statement', 'recommendation'];

const uploaded = (docs, type) => docs.some((d) => d.type === type && d.status !== 'missing');
const allDone = (items) => items.length > 0 && items.every((i) => i.done);

export function missingProof(stage, f = {}) {
  const docs = f.docs || [], m = [];
  switch (stage) {
    case 'lead':
      if (!uploaded(docs, 'passport')) m.push('passport not uploaded');
      if (!uploaded(docs, 'payment_receipt')) m.push('payment receipt not uploaded');
      break;
    case 'enrolled':
      if (!(f.payments || []).some((p) => p.status === 'verified')) m.push('payment not verified');
      break;
    case 'documents': {
      // Same rule as the database (stage_missing_proof): every key document approved with its file,
      // plus any other document a person marked required. No "person confirms" shortcut.
      const ok = (d) => d.status === 'approved' && !!d.file;
      CORE_DOC_TYPES.filter((t) => !docs.some((d) => d.type === t && ok(d))).forEach((t) => m.push(`${t.replace(/_/g, ' ')} not approved`));
      [...new Set(docs.filter((d) => d.required && !CORE_DOC_TYPES.includes(d.type) && !ok(d)).map((d) => d.type))]
        .forEach((t) => m.push(`${t.replace(/_/g, ' ')} not approved`));
      break;
    }
    case 'file_ready':
      if (!f.confirmed) m.push('a person must confirm the complete file');
      break;
    case 'applied':
      if (!(f.applications || []).some((a) => a.status === 'accepted')) m.push('no accepted application');
      break;
    case 'offer_tuition':
    case 'departure':
      if (!allDone((f.checklist || {})[stage] || [])) m.push('checklist not complete');
      break;
    case 'vin':
      if ((f.visa || {}).vin_status !== 'Issued') m.push('VIN not issued');
      break;
    case 'visa_filed':
      if (!(f.visa || {}).embassy_date) m.push('submission date not recorded');
      break;
    case 'visa_decided':
      if ((f.visa || {}).result !== 'granted') m.push('visa not granted');
      break;
    default:
      m.push(`unknown stage ${stage}`);
  }
  return m;
}

export function canMove(from, to, facts) {
  if (to !== NEXT[from]) return { ok: false, missing: [`only the next stage (${NEXT[from]}) is allowed; no stage is skipped`] };
  const missing = missingProof(from, facts);
  return { ok: missing.length === 0, missing };
}

// ---- Import: walk a student from Lead, one stage at a time, as far as the proof goes ----
// evidence = { docs, payments, applications, checklist, visa, confirmedThrough: Set of stages a person already confirmed }
// Returns the first stage whose proof is missing (or 'completed'), plus what is missing there.
export function deriveStage(evidence) {
  let stage = 'lead';
  for (;;) {
    if (stage === 'completed') return { stage, missing: [] };
    const missing = missingProof(stage, { ...evidence, confirmed: (evidence.confirmedThrough || new Set()).has(stage) });
    if (missing.length) return { stage, missing };
    stage = NEXT[stage];
  }
}
