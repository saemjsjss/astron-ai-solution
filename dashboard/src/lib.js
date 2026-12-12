import { createClient } from '@supabase/supabase-js';
import { STAGES, FLAGS, NEXT } from '@shared/stages.js';

// Only the public (anon) key lives here. The service key never enters the dashboard.
// The database is reached through this app's own address (/sb), so it works on this PC and on office phones alike.
export const db = createClient(import.meta.env.VITE_SUPABASE_URL || `${window.location.origin}/sb`, import.meta.env.VITE_SUPABASE_ANON_KEY);
export { STAGES, FLAGS, NEXT };
// The address students and staff can open from anywhere (Tailscale Funnel); this PC's office address when it is not set up.
export const publicUrl = import.meta.env.VITE_PUBLIC_URL || window.location.origin;

export const stageName = (k) => (k === 'completed' ? 'Completed' : STAGES.find((s) => s.key === k)?.name ?? k);
export const stageOrder = (k) => (k === 'completed' ? 11 : STAGES.find((s) => s.key === k)?.order ?? 0);
export const flagName = (k) => FLAGS.find((f) => f.key === k)?.name ?? k;
export const taka = (n) => (n == null ? '—' : '৳' + Number(n).toLocaleString('en-IN'));
export const dash = (v) => (v == null || v === '' ? '—' : v);

export const STUDENT_LIST = `id, hangeul_student_id, full_name, stage, program, intake, passport_number, passport_expiry, mobile, email,
  consultant:staff!students_consultant_id_fkey(id, full_name), chosen:universities!students_chosen_university_id_fkey(name),
  applications(status, university:universities(name)), flags(id, kind, note, closed_at),
  payments(status, amount, verified_by), docs_summary:hangeul_record->list->>docs`;

// Turn a database error into a sentence for staff.
export const say = (e) => String(e?.message || e || 'Something went wrong').replace(/^.*?ERROR:\s*/, '');

// A document's name without Hangeul's placeholder and status words ("Passport Resubmitted", "… Not uploaded Request from student").
// Kinds of file staff send to a student (sent_files.kind).
export const SENT_KINDS = { swift: 'SWIFT copy', coa: 'COA', tuition_invoice: 'Tuition invoice', admission_letter: 'Admission letter', visa: 'Visa', ticket: 'Air ticket', other: 'Other' };
export const docName = (d) => (d.label || d.doc_type || '').replace(/\s*\(PLACEHOLDER.*$/, '')
  .replace(/\s+Not uploaded.*$/i, '').replace(/\s+(Resubmitted|Uploaded|Checking|Approved|Rejected)$/i, '').replace(/_/g, ' ');
