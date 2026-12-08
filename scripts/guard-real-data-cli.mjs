import { execFileSync } from 'node:child_process';
import { findRealData } from './guard-real-data.mjs';

// Always runs when invoked (no entry-point detection that could fail open).
const git = (args, encoding = 'utf8') => execFileSync('git', args, { encoding, maxBuffer: 64 * 1024 * 1024 });
// Image/font extensions are exempt from the CONTENT scan only, and only when the staged bytes are binary.
const BINARY_EXT = /\.(png|jpe?g|webp|gif|ico|woff2?)$/i;
const isBinary = (buf) => buf.subarray(0, 8192).includes(0);

// --no-renames lists a moved file as an addition under its new path, so it is checked in full.
const files = git(['diff', '--cached', '--name-only', '--diff-filter=ACMRT', '--no-renames', '-z'])
  .split('\0').filter(Boolean);
const hits = files.flatMap((f) => {
  // Check the staged version of each file, not the working-tree copy.
  const buf = git(['show', `:${f}`], 'buffer');
  // Path rules always apply (empty text); content is skipped only for genuine binary image/font files.
  const text = BINARY_EXT.test(f) && isBinary(buf) ? '' : buf.toString('utf8');
  return findRealData(text, f);
});
for (const h of hits) console.error(`blocked: ${h.path}:${h.line} looks like real student data (${h.kind})`);
if (hits.length) console.error('Commit blocked by scripts/guard-real-data-cli.mjs. Replace the values with invented ones; never use --no-verify.');
process.exit(hits.length ? 1 : 0);
