import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RULES = [
  ['bd-mobile', /(?<!\d)01[3-9]\d{8}(?!\d)/g],
  ['passport', /\b[A-Z]{1,2}\d{7}\b/g],
  ['email', /[\w.+-]+@[\w-]+\.[\w.]+/g]
];
// Exact addresses that are known to be safe (commit trailers, the owner's no-reply address).
const ALLOWED_EMAIL = [/^noreply@anthropic\.com$/i, /^131253259\+saemjsjss@users\.noreply\.github\.com$/i];

const SKIP = /(^|\/)(package-lock\.json|dist\/|node_modules\/)/;
// This guard and its test file contain the patterns and allow-list text themselves.
const SKIP_EXACT = /^scripts\/(guard-real-data\.mjs|tests\/guard\.test\.mjs)$/;
// Known false alarms, matched by exact trimmed line text (never by loosening a rule).
// The business phone/WhatsApp number is the public number printed on the website.
const ALLOWED_LINES = new Set([
  "`cover.html` is the source, rendered with Edge headless to `astron-linkedin-cover@2x.png`",
  '- `src/config.js`: business WhatsApp `8801878073889` and phone `01878073889` (public business number).',
  "export const BUSINESS_PHONE = '01878073889';",
  '"esbuild@0.25.12": true',
  "@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400..800&display=swap');",
  'placeholder="+880 1XXX-XXXXXX or name@company.com"'
]);

export function findRealData(text, path) {
  const norm = path.replace(/\\/g, '/');
  if (/(^|\/)(import-output|private)\//.test(norm)) return [{ path, line: 0, kind: 'import-path' }];
  if (SKIP.test(norm) || SKIP_EXACT.test(norm)) return [];
  const hits = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (ALLOWED_LINES.has(line.trim())) return;
    for (const [kind, re] of RULES) {
      for (const m of line.matchAll(re)) {
        if (kind === 'email' && ALLOWED_EMAIL.some((a) => a.test(m[0]))) continue;
        hits.push({ path, line: i + 1, kind });
      }
    }
  });
  return hits;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACM', '-z'], { encoding: 'utf8' })
    .split('\0').filter(Boolean).filter((f) => !/\.(png|jpe?g|webp|gif|ico|woff2?)$/i.test(f));
  const hits = files.flatMap((f) => {
    // Check the staged version of each file, not the working-tree copy.
    const staged = execFileSync('git', ['show', `:${f}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    return findRealData(staged, f);
  });
  for (const h of hits) console.error(`blocked: ${h.path}:${h.line} looks like real student data (${h.kind})`);
  if (hits.length) console.error('Commit blocked by scripts/guard-real-data.mjs. Replace the values with invented ones; never use --no-verify.');
  process.exit(hits.length ? 1 : 0);
}
