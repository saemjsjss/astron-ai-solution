// LOCAL ONLY. Owner's choice (2026-12-09): until each student's own payment receipt is copied, attach one
// sample receipt to every payment-receipt document that has no file. The document's name says it is a
// placeholder, so nobody takes it for that student's proof of payment. Replace it per student with Upload.
// Usage: node tools/dev/placeholder-receipt.mjs <image file>
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
process.loadEnvFile(new URL('../import/.env.local', import.meta.url));
const url = process.env.SUPABASE_URL_LOCAL;
if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(url || '')) { console.error('Refused: local only.'); process.exit(2); }
const img = process.argv[2];
if (!img) { console.error('usage: placeholder-receipt.mjs <image file>'); process.exit(2); }
const c = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY_LOCAL, { auth: { persistSession: false } });
const bytes = readFileSync(img);
const LABEL = 'Payment receipt (PLACEHOLDER: one sample receipt used for all students, not this student\'s own)';
const { data: docs, error } = await c.from('documents').select('id, student_id').eq('doc_type', 'payment_receipt').is('storage_path', null);
if (error) throw error;
let n = 0;
for (const d of docs) {
  const key = `${d.student_id}/placeholder_payment_receipt.jpg`;
  const up = await c.storage.from('student-files').upload(key, bytes, { contentType: 'image/jpeg', upsert: true });
  if (up.error) { console.error('upload failed:', up.error.message); continue; }
  await c.from('documents').update({ storage_path: key, label: LABEL }).eq('id', d.id);
  n++;
}
console.log(`placeholder receipt attached to ${n} students`);
