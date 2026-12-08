// Builds the import file from what the owner downloaded from Hangeul's portal (no portal access here):
//   1. the saved list page (Ctrl+S, "Webpage, complete") - Full Details, applications, documents
//   2. the "Export" CSV of the same program - payment method, verifier, VIN, visa, remarks
// Usage: node tools/import/from-export.mjs <saved.html> <export.csv> <out.json>
// Output stays in the private folder; it never enters the repo.
import { readFileSync, writeFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';

export function parseCsv(text) {
  const s = text.replace(/^\uFEFF/, '');
  const rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { r.push(f); f = ''; }
    else if (c === '\n') { r.push(f.replace(/\r$/, '')); rows.push(r); r = []; f = ''; }
    else f += c;
  }
  if (f || r.length) { r.push(f); rows.push(r); }
  const [head, ...data] = rows.filter((x) => x.length > 1);
  return data.map((x) => Object.fromEntries(head.map((h, i) => [h.trim(), (x[i] ?? '').trim()])));
}

export function extractFromHtml(html) {
  const { document } = parseHTML(html);
  const src = readFileSync(new URL('./extract-in-browser.js', import.meta.url), 'utf8')
    .split(/\r?\n/).filter((l) => !l.trim().startsWith('//')).join('\n').trim().replace(/;$/, '');
  const location = { pathname: '/admin/students.php', search: '(saved page)' };
  return new Function('document', 'location', 'return ' + src)(document, location);
}

// Each student's document list from the saved "Documents Submitted" page (filter_docs=submitted).
// One .doc-item per document: name, upload date or "Not uploaded", file link, reject box and reason.
export function extractDocs(html) {
  const { document } = parseHTML(html);
  const text = (el) => (el ? el.textContent.trim().replace(/\s+/g, ' ') : '');
  const rows = [...document.querySelectorAll('table.stu-tbl tbody > tr')];
  const byId = {};
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.children.length !== 9) continue;
    const d = rows[i + 1] && rows[i + 1].children.length === 1 ? rows[i + 1] : null;
    const grid = d && d.querySelector('.doc-grid');
    if (!grid) continue;
    const head = [...d.querySelectorAll('h4')].map(text).find((h) => /^Documents/.test(h)) || '';
    const reviewed = /Approved|rejected/i.test(head);
    const docs = [...grid.querySelectorAll('.doc-item')].map((it) => {
      const chk = it.querySelector('input[type=checkbox]');
      const key = (chk?.getAttribute('name') || '').replace(/^rej_/, '') || null;
      const a = it.querySelector('a[href*="view_doc"]');
      const file = a ? decodeURIComponent((a.getAttribute('href').split('f=')[1] || '').split('&')[0]) : null;
      const dt = text(it.querySelector('.doc-dt'));
      const full = text(it);
      const label = (dt && full.includes(dt) ? full.slice(0, full.indexOf(dt)) : full).trim();
      const was = (full.match(/Was rejected:\s*(.*?)\s*(Reject|Request from student)?$/) || [])[1] || null;
      const rejectedNow = !!chk && (chk.hasAttribute('checked') || chk.checked === true);
      const reason = it.querySelector('input[type=text]')?.getAttribute('value') || null;
      const status = !file ? 'missing' : rejectedNow ? 'rejected' : was ? 'resubmitted' : reviewed ? 'approved' : 'checking';
      return { key, label, uploadedAt: /Not uploaded/.test(dt) ? null : dt || null, file, status, reason: rejectedNow ? reason : null, previousReason: was };
    });
    byId[text(r.querySelector('.stu-sid'))] = { summary: head, docs };
  }
  return byId;
}

export function combine(run, csvRows) {
  const byId = new Map(csvRows.map((r) => [r['Student ID'], r]));
  const missing = [];
  for (const s of run.students) {
    const row = byId.get(s.list.studentId);
    if (!row) missing.push(s.list.studentId);
    s.export = row || null;
  }
  const extra = csvRows.map((r) => r['Student ID']).filter((id) => !run.students.some((s) => s.list.studentId === id));
  return { run, missing, extra };
}

if (process.argv[1]?.endsWith('from-export.mjs')) {
  const [html, csv, out, docsHtml] = process.argv.slice(2);
  if (!html || !csv || !out) { console.error('usage: from-export.mjs <saved.html> <export.csv> <out.json>'); process.exit(2); }
  const run = extractFromHtml(readFileSync(html, 'utf8'));
  run.readAt = new Date().toISOString().slice(0, 10);
  const { missing, extra } = combine(run, parseCsv(readFileSync(csv, 'utf8')));
  if (missing.length || extra.length) { console.error(`Stopped: page and CSV differ. Only on page: ${missing.length}, only in CSV: ${extra.length}`); process.exit(1); }
  if (docsHtml) {
    const docs = extractDocs(readFileSync(docsHtml, 'utf8'));
    let n = 0;
    for (const st of run.students) if (docs[st.list.studentId]) { st.documents = docs[st.list.studentId]; n++; }
    console.log(`document lists: ${n} students, ${Object.values(docs).reduce((m, x) => m + x.docs.length, 0)} documents`);
  }
  writeFileSync(out, JSON.stringify(run, null, 2));
  console.log(`wrote ${run.students.length} students (page + CSV matched on Student ID)`);
}
