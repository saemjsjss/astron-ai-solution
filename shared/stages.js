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
