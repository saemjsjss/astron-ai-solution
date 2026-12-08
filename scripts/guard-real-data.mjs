import { createHash } from 'node:crypto';

// Mobile numbers: 01[3-9] + 8 digits, optionally prefixed +880 / 880 (with or without the leading 0),
// with optional spaces or dashes between digits.
const RULES = [
  ['bd-mobile', /(?<!\d)(?:(?:\+?880[-\s]?0?|0)1[3-9])(?:[-\s]?\d){8}(?!\d)/g],
  ['passport', /\b[A-Z]{1,2}\d{7}\b/g],
  ['email', /[\w.+-]+\x40[\w-]+\.[\w.]+/g]
];
// Exact addresses that are known to be safe (commit trailers, the owner's no-reply address).
const ALLOWED_EMAIL = [/^noreply\x40anthropic\.com$/i, /^131253259\+saemjsjss\x40users\.noreply\.github\.com$/i];
// RFC 2606 reserved domains can never be real, so any address ending in these is safe.
const RESERVED_EMAIL_DOMAIN = /\x40[^\x40]*\.(?:test|example|invalid)$/i;

// Anchored skip list (never matches lookalike paths such as package-lock.json.bak or x/dist/).
const SKIP = /^(?:.*\/)?package-lock\.json$|^dist\/|(^|\/)node_modules\//;
const IMPORT_PATH = /(^|\/)(import-output|private)\//i;
// Spreadsheets, documents and archives never belong in this repo (images and fonts are skipped by the CLI).
const DATA_FILE = /\.(xlsx|xls|csv|tsv|docx|doc|pdf|zip)$/i;

// Known false alarms, matched by the SHA-256 of the exact trimmed line (never by file, never by loosening
// a rule). Hashes are used because the lines themselves would trip this guard if written out here.
const ALLOWED_LINE_HASHES = new Set([
  // docs/HANDOFF.md: a filename with an @2x suffix, not an email
  'ec260a12828fc97b7fdeeea6a847394c3c1410b4d112ef3519e69d111c6dac2d',
  // docs/HANDOFF.md: the public business WhatsApp/phone number printed on the website
  'c89ec2121378941a95b3e40457821c2b39612a576e9e1cfcf8ee3bdae74666a3',
  // src/config.js: BUSINESS_PHONE constant (same public business number)
  '3b07b716e0f6d0f9c779b2422fff0a662d3098d7e3509b2c74ad1e74e13136b9',
  // package.json: an esbuild version specifier
  '68059e6fb484a8e303e7ad832be60d55601ddd637824fc9c4a05600a4c453eaf',
  // src/App.jsx: Google Fonts @import URL
  '41bbb0fda2f2b0837705ca6afa423da6fc0f078b3e11197f0d54f7b53f20f509',
  // src/App.jsx: input placeholder with a name@company example
  '3f7b052c7cb874761ba5bc5802cad2cdceeac7878d381280c62159e9c253b34c',
  // index.html, public/llms.txt, src/config.js: the same public business number in other formats
  'dd21868ebda8778e07ab0a0768e1648c8a3cf280da90b22764b21254f5d8d13c',
  '2456975a2d690bfa2e28717b248d3ec6e91bd65aa8cabcecb74b8f8dcec2b1b7',
  '6b200a898557e50db7fb5c973678333eba581fda785ab517ca1fa67d6f81f67f',
  // .internal/plans/2026-12-08-masters-dashboard.md: the plan's copy of the guard test fixture (invented values)
  '33282e8c183b5b1da45e7c676e6cd31a1880c06d7253dba2d4cb1ab5010498d3',
  '0b2b72bc1c4f5b2cd49a21b98f698003d26d26c2b1d7c72ac0d12153ac4dc65b',
  '516541fb423489f5e5aa715a6fe2e681110a6687bdfebe17e3abd3ae1c9a1e55'
]);
const sha = (s) => createHash('sha256').update(s).digest('hex');

export function findRealData(text, path) {
  const norm = path.split('\\').join('/');
  if (IMPORT_PATH.test(norm)) return [{ path, line: 0, kind: 'import-path' }];
  if (DATA_FILE.test(norm)) return [{ path, line: 0, kind: 'data-file' }];
  if (SKIP.test(norm)) return [];
  const hits = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (ALLOWED_LINE_HASHES.has(sha(line.trim()))) return;
    for (const [kind, re] of RULES) {
      for (const m of line.matchAll(re)) {
        if (kind === 'email') {
          const addr = m[0].replace(/\.+$/, '');
          if (ALLOWED_EMAIL.some((a) => a.test(addr)) || RESERVED_EMAIL_DOMAIN.test(addr)) continue;
        }
        hits.push({ path, line: i + 1, kind });
      }
    }
  });
  return hits;
}
