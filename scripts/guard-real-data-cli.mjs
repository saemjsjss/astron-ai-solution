import { execFileSync } from 'node:child_process';
import { findRealData } from './guard-real-data.mjs';

// Always runs when invoked (no entry-point detection that could fail open).
const git = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

// --no-renames lists a moved file as an addition under its new path, so it is checked in full.
const files = git(['diff', '--cached', '--name-only', '--diff-filter=ACMRT', '--no-renames', '-z'])
  .split('\0').filter(Boolean).filter((f) => !/\.(png|jpe?g|webp|gif|ico|woff2?)$/i.test(f));
const hits = files.flatMap((f) => {
  // Check the staged version of each file, not the working-tree copy.
  const staged = git(['show', `:${f}`]);
  return findRealData(staged, f);
});
for (const h of hits) console.error(`blocked: ${h.path}:${h.line} looks like real student data (${h.kind})`);
if (hits.length) console.error('Commit blocked by scripts/guard-real-data-cli.mjs. Replace the values with invented ones; never use --no-verify.');
process.exit(hits.length ? 1 : 0);
