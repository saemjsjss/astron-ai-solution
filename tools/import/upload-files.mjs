// Puts the students' files (downloaded from Hangeul's portal as ZIPs) into ASTRON's private storage.
// Each document row knows its file name on the portal (documents.hangeul_file); the file is matched by that
// name and stored as student-files/<student id>/<file name>. Nothing is guessed: unmatched files are listed.
// Usage: node tools/import/upload-files.mjs <folder with the ZIPs> --target local
import { readdirSync, statSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

process.loadEnvFile(new URL('./.env.local', import.meta.url));
const [dir, , target = 'local'] = process.argv.slice(2);
if (!dir) { console.error('usage: upload-files.mjs <folder> --target local'); process.exit(2); }
if (target !== 'local') { console.error('Only --target local is allowed from here.'); process.exit(2); }
const T = target.toUpperCase();
const c = createClient(process.env[`SUPABASE_URL_${T}`], process.env[`SUPABASE_SERVICE_ROLE_KEY_${T}`], { auth: { persistSession: false } });

// 1. Unpack every ZIP once, into <folder>/_unzipped/<zip name>/
const unz = join(dir, '_unzipped');
mkdirSync(unz, { recursive: true });
for (const f of readdirSync(dir)) {
  if (extname(f).toLowerCase() !== '.zip') continue;
  const to = join(unz, basename(f, '.zip'));
  if (!existsSync(to)) { mkdirSync(to, { recursive: true }); execFileSync('tar', ['-xf', join(dir, f), '-C', to]); }
}

// 2. Index every file by its name.
const files = new Map();
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (extname(f).toLowerCase() !== '.zip') files.set(f.toLowerCase(), p); } };
walk(dir);

// 3. Upload each document's file.
const TYPES = { '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const { data: docs, error } = await c.from('documents').select('id, student_id, hangeul_file, storage_path').not('hangeul_file', 'is', null);
if (error) throw error;
let uploaded = 0, already = 0;
const notFound = [];
for (const d of docs) {
  if (d.storage_path) { already++; continue; }
  const name = basename(d.hangeul_file);
  const path = files.get(name.toLowerCase());
  if (!path) { notFound.push(name); continue; }
  const key = `${d.student_id}/${name}`;
  const up = await c.storage.from('student-files').upload(key, readFileSync(path), { contentType: TYPES[extname(name).toLowerCase()] || 'application/octet-stream', upsert: true });
  if (up.error) { console.error(`upload failed for one file: ${up.error.message}`); continue; }
  await c.from('documents').update({ storage_path: key }).eq('id', d.id);
  uploaded++;
}
console.log(`files found: ${files.size}; documents with a portal file: ${docs.length}; uploaded: ${uploaded}; already stored: ${already}; file not in the ZIPs: ${notFound.length}`);
if (notFound.length) console.log('not found (file names only):\n' + notFound.join('\n'));
