# Master's Dashboard Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use beads-superpowers:subagent-driven-development (recommended) or beads-superpowers:executing-plans to implement this plan task-by-task. Each Task becomes a bead (`bd create -t task --parent <epic-id>`) when `bd` is installed; on this PC it is not, so track tasks in the session task list. Steps within tasks use checkbox (`- [ ]`) syntax for human readability.

**Goal:** Build everything the Master's dashboard stands on (stage rules, database with access rules and view log, the read-only import with its checks, and the repo guards) so that Hangeul's 44 Master's students can be loaded into a private ASTRON database exactly and safely.

**Architecture:** A shared plain-JavaScript rules module (`shared/`) holds the 10 stages, the Hangeul mapping and the evidence check; the import tool (`tools/import/`) and, later, the dashboard both use it. The database is Supabase Postgres, defined only by migration files in `supabase/migrations/` with Row Level Security on every table and pgTAP tests; it runs locally in Docker for building and testing. The import reads Hangeul's view pages in the owner's signed-in Chrome, saves JSON outside the repo, validates it against the totals the portal shows, maps it and loads it with an upsert keyed on Hangeul's Student ID.

**Tech Stack:** Node 26 (ES modules, `node:test`), Supabase CLI (dev dependency) with local Supabase in Docker, Postgres + pgTAP, `@supabase/supabase-js` for the loader. The dashboard screens (Vite, React, Tailwind) are a separate plan (see Deliberate cuts).

**Spec:** `.internal/specs/2026-12-08-masters-dashboard-design.md` (approved and stress-tested).

## Global Constraints

- Hangeul's portal is **read-only for Claude, always**: view pages only; never Set stage, Next stage, Verify/Reject payment, Reject passport, Transfer, Edit, Delete, Save note, or the reminder pop-up's "Got it".
- After the build Claude does **not** operate the ASTRON dashboard or load real data into the live project; it writes the steps and the owner runs them.
- Real student data never enters the repo (even though it is private), chat replies, mockups or anything public. Import output lives in `C:\ALL AI\ASTRON\private\import\`; the repo ignores `import-output/`.
- The repo `saemjsjss/astron-ai-solution` must stay private while it holds the dashboard. A push to `main` redeploys the public website, so every push must keep `npm run build` and the website tests passing.
- Every table has Row Level Security on; the service-role key is never in `dashboard/`, `shared/` or any committed file; it lives only in `tools/import/.env.local` (gitignored).
- Stage names, in order: Lead, Enrolled, Documents, File ready, Applied, Offer & tuition, VIN, Visa filed, Visa decided, Departure; final state Completed. Flags: Needs action, Waiting on student, Stage skipped needs review, Payment rejected, Moved to next intake, Withdrawn / refunded.
- Master's totals the import must reproduce: 44 students; stages Admission & Tuition 24, Payment Verified 8, University Applied 7, Documents Under Review 3, Documents Verified 2; documents 32 partial, 8 All Missing, 3 with rejected, 1 resubmitted; payment Verified 44; intake MARCH 2027 44.
- **The website's `package.json` never changes.** Dashboard tools have their own `tools/package.json` (Supabase CLI, `@supabase/supabase-js`); run them as `npm --prefix tools exec -- supabase <cmd>` from the repo root. Every task ends with `npm run build` passing.
- Tests: `node --test` for JavaScript (name the files; `node --test tests/` does not find them on this PC), `npm --prefix tools exec -- supabase test db` for pgTAP.

## File Structure

| Path | Responsibility |
|---|---|
| `shared/stages.js` | The 10 stages, flags, Hangeul→ASTRON mapping, evidence check, done rules |
| `shared/mask.js` | Masking of passport number and date of birth for lists |
| `shared/tests/stages.test.mjs`, `shared/tests/mask.test.mjs` | Tests for the two modules |
| `supabase/config.toml` | Created by `supabase init` |
| `supabase/migrations/20261208000001_core.sql` | Tables |
| `supabase/migrations/20261208000002_rls.sql` | Role helpers, RLS policies, CEO totals view |
| `supabase/migrations/20261208000003_logs.sql` | Activity trigger, view log function |
| `supabase/seed.sql` | Invented students only |
| `supabase/tests/rls.test.sql` | pgTAP access tests |
| `tools/import/labels.js` | Expected detail-panel labels |
| `tools/import/extract-in-browser.js` | Read-only extractor pasted into the portal page |
| `tools/import/validate.js` | Count and completeness checks against the portal totals |
| `tools/import/transform.js` | Portal record → ASTRON rows (uses `shared/stages.js`) |
| `tools/import/load.js` | Upsert into Supabase, writes `import_runs` |
| `tools/import/compare-full-details.md` | The 3-student completeness check procedure |
| `tools/import/fixtures/masters-invented.json` | An invented copy of the extractor output (44 invented students) |
| `tools/import/tests/*.test.mjs` | Tests for validate and transform |
| `scripts/guard-real-data.mjs` | Pre-commit check for real student data |
| `.githooks/pre-commit` | Runs the guard |
| `docs/SWITCH_OVER.md` | The owner's switch-over steps |
| `tools/package.json` | Dashboard tools' own dependencies (keeps the website build unchanged) |

---

### Task 1: Repo guards (real-data pre-commit check)

**Files:**
- Create: `scripts/guard-real-data.mjs`, `.githooks/pre-commit`, `scripts/tests/guard.test.mjs`
- Modify: `.gitignore` (append), `docs/HANDOFF.md` (one-time guard command)

**Interfaces:**
- Produces: `findRealData(text: string, path: string) => Array<{path, line, kind}>` exported from `scripts/guard-real-data.mjs`; CLI `node scripts/guard-real-data.mjs` checks staged files and exits 1 on any finding.

**Acceptance Criteria:**
- A staged file containing a Bangladeshi mobile number (`01[3-9]` + 8 digits), a passport-like number (`[A-Z]{1,2}[0-9]{7}`), an email address, or any path under `import-output/` or `private/` blocks the commit with the file and line.
- Files under `supabase/seed.sql`, `tools/import/fixtures/` and `shared/tests/` are still checked (invented data must not look real).
- Lock files (`package-lock.json`), `dist/` and `node_modules/` are skipped; `noreply@anthropic.com` and the GitHub no-reply address are allowed.
- `npm run build` and the 12 website tests still pass.

- [ ] **Step 1: Write the failing test** `scripts/tests/guard.test.mjs`

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { findRealData } from '../guard-real-data.mjs';

test('flags a Bangladeshi mobile number', () => {
  const hits = findRealData('phone: 01712345678', 'a.js');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].kind, 'bd-mobile');
});
test('flags a passport-like number and an email', () => {
  const kinds = findRealData('A12345678 x@y.com', 'a.js').map((h) => h.kind).sort();
  assert.deepEqual(kinds, ['email', 'passport']);
});
test('flags files from the import folders by path', () => {
  assert.equal(findRealData('{}', 'import-output/run.json')[0].kind, 'import-path');
  assert.equal(findRealData('{}', 'private/x.json')[0].kind, 'import-path');
});
test('skips lock files and built output', () => {
  assert.deepEqual(findRealData('"integrity": "sha512-AB1234567xyz"', 'tools/package-lock.json'), []);
  assert.deepEqual(findRealData('x@y.com A1234567', 'dist/assets/index.js'), []);
});
test('allows the two known safe emails', () => {
  assert.deepEqual(findRealData('Co-Authored-By: Claude <noreply@anthropic.com> 131253259+saemjsjss@users.noreply.github.com', 'NOTES.md'), []);
});
test('passes invented, clearly fake values', () => {
  assert.deepEqual(findRealData('phone: 01X-XXXX-XX45 passport: INV-0001', 'seed.sql'), []);
});
```

- [ ] **Step 2: Run it and see it fail**
Run: `node --test scripts/tests/guard.test.mjs` · Expected: FAIL, `Cannot find module '../guard-real-data.mjs'`.

- [ ] **Step 3: Implement** `scripts/guard-real-data.mjs`

```js
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RULES = [
  ['bd-mobile', /(?<!\d)01[3-9]\d{8}(?!\d)/],
  ['passport', /\b[A-Z]{1,2}\d{7}\b/],
  ['email', /[\w.+-]+@[\w-]+\.[\w.]+/]
];
const ALLOWED_EMAIL = [/noreply@anthropic\.com/, /users\.noreply\.github\.com/];

const SKIP = /(^|\/)(package-lock\.json|dist\/|node_modules\/)/;
export function findRealData(text, path) {
  const norm = path.replace(/\\/g, '/');
  if (/(^|\/)(import-output|private)\//.test(norm)) return [{ path, line: 0, kind: 'import-path' }];
  if (SKIP.test(norm)) return [];
  const hits = [];
  text.split(/\r?\n/).forEach((l, i) => {
    for (const [kind, re] of RULES) {
      if (!re.test(l)) continue;
      if (kind === 'email' && ALLOWED_EMAIL.some((a) => a.test(l))) continue;
      hits.push({ path, line: i + 1, kind });
    }
  });
  return hits;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACM'], { encoding: 'utf8' })
    .split('\n').filter(Boolean).filter((f) => !/\.(png|jpe?g|webp|gif|ico|woff2?)$/i.test(f));
  const hits = files.flatMap((f) => findRealData(readFileSync(f, 'utf8'), f));
  for (const h of hits) console.error(`blocked: ${h.path}:${h.line} looks like real student data (${h.kind})`);
  process.exit(hits.length ? 1 : 0);
}
```

- [ ] **Step 4: Hook and ignore rules**
`.githooks/pre-commit`:
```sh
#!/bin/sh
node scripts/guard-real-data.mjs
```
Append to `.gitignore`: `private/`, `tools/import/.env.local`, `supabase/.temp/`. Switch the hook on once with `git config core.hooksPath .githooks` and write that command into `docs/HANDOFF.md` (no `prepare` script: the website's `package.json` stays unchanged).

- [ ] **Step 5: Run the tests and the website checks**
Run: `node --test scripts/tests/guard.test.mjs` (PASS), `npm run build` (PASS), `node --test tests/docRules.test.mjs tests/calendar.test.mjs` (12 pass). Then run `node scripts/guard-real-data.mjs` with the whole tree staged in a scratch check (`git add -A --dry-run` list) and fix any false alarm in committed files by allow-listing the exact line, never by weakening a rule.

- [ ] **Step 6: Commit**
```bash
git add scripts .githooks .gitignore docs/HANDOFF.md
git commit -m "Add a pre-commit guard against real student data"
```

---

### Task 2: Stage rules module

**Files:**
- Create: `shared/stages.js`, `shared/tests/stages.test.mjs`

**Interfaces:**
- Produces (all exported from `shared/stages.js`):
  - `STAGES: Array<{key, name, phase, order}>` with keys `lead, enrolled, documents, file_ready, applied, offer_tuition, vin, visa_filed, visa_decided, departure` (orders 1..10).
  - `FLAGS: Array<{key, name}>` with keys `needs_action, waiting_on_student, stage_skipped, payment_rejected, moved_intake, withdrawn`.
  - `mapHangeulStage(hangeulStage: string) => {stage: string|null, flags: string[], needsOwner: boolean}`.
  - `evidenceFlags(student: {stage, applications: Array<{status}>, docsSummary: {missingAll: boolean, rejected: number}}) => string[]`.
  - `canAutoFileReady(docs: Array<{required: boolean, status}>, requiredListSet: boolean) => boolean`.

**Acceptance Criteria:**
- The five Master's mappings: Payment Verified→documents, Documents Under Review→documents, Documents Verified→file_ready, University Applied→applied, Admission & Tuition→offer_tuition.
- Documents Requested→documents + waiting_on_student; Payment Rejected→flag payment_rejected; Admitted / Completed→`needsOwner: true`; an unknown label→`stage: null, needsOwner: true` (never guessed).
- offer_tuition with no accepted application → `stage_skipped`; file_ready with `missingAll` → `stage_skipped`.
- `canAutoFileReady` is false whenever `requiredListSet` is false.

- [ ] **Step 1: Write the failing test** `shared/tests/stages.test.mjs`

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, mapHangeulStage, evidenceFlags, canAutoFileReady } from '../stages.js';

test('ten stages in order', () => {
  assert.deepEqual(STAGES.map((s) => s.key), ['lead', 'enrolled', 'documents', 'file_ready', 'applied', 'offer_tuition', 'vin', 'visa_filed', 'visa_decided', 'departure']);
  assert.deepEqual(STAGES.map((s) => s.order), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
test('master mappings', () => {
  const m = (s) => mapHangeulStage(s).stage;
  assert.equal(m('Payment Verified'), 'documents');
  assert.equal(m('Documents Under Review'), 'documents');
  assert.equal(m('Documents Verified'), 'file_ready');
  assert.equal(m('University Applied'), 'applied');
  assert.equal(m('Admission & Tuition'), 'offer_tuition');
});
test('side states and unknowns are never guessed', () => {
  assert.deepEqual(mapHangeulStage('Documents Requested'), { stage: 'documents', flags: ['waiting_on_student'], needsOwner: false });
  assert.deepEqual(mapHangeulStage('Payment Rejected').flags, ['payment_rejected']);
  assert.equal(mapHangeulStage('Admitted / Completed').needsOwner, true);
  assert.deepEqual(mapHangeulStage('Something New'), { stage: null, flags: [], needsOwner: true });
});
test('evidence check flags, never moves', () => {
  assert.deepEqual(evidenceFlags({ stage: 'offer_tuition', applications: [{ status: 'applied' }], docsSummary: { missingAll: false, rejected: 0 } }), ['stage_skipped']);
  assert.deepEqual(evidenceFlags({ stage: 'offer_tuition', applications: [{ status: 'accepted' }], docsSummary: { missingAll: false, rejected: 0 } }), []);
  assert.deepEqual(evidenceFlags({ stage: 'file_ready', applications: [], docsSummary: { missingAll: true, rejected: 0 } }), ['stage_skipped']);
});
test('auto File ready only with a required list', () => {
  const docs = [{ required: true, status: 'approved' }];
  assert.equal(canAutoFileReady(docs, false), false);
  assert.equal(canAutoFileReady(docs, true), true);
  assert.equal(canAutoFileReady([...docs, { required: true, status: 'failed' }], true), false);
});
```

- [ ] **Step 2: Run and see it fail**
Run: `node --test shared/tests/stages.test.mjs` · Expected: FAIL, module not found.

- [ ] **Step 3: Implement** `shared/stages.js`

```js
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
```

- [ ] **Step 4: Run and pass**
Run: `node --test shared/tests/stages.test.mjs` · Expected: 5 pass.

- [ ] **Step 5: Commit**
```bash
git add shared
git commit -m "Add the shared stage rules: 10 stages, Hangeul mapping, evidence check"
```

---

### Task 3: Masking module

**Files:**
- Create: `shared/mask.js`, `shared/tests/mask.test.mjs`

**Interfaces:**
- Produces: `maskPassport(p: string) => string` (keep first 2 and last 2 characters, `•` in between; `''` for empty) and `maskDob(iso: string) => string` (`'•• ••• ' + year`).

**Acceptance Criteria:** `maskPassport('A12345678') === 'A1•••••78'`; `maskPassport('') === ''`; `maskDob('2001-04-09') === '•• ••• 2001'`.

- [ ] **Step 1: Failing test** `shared/tests/mask.test.mjs`
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { maskPassport, maskDob } from '../mask.js';
test('passport', () => { assert.equal(maskPassport('A12345678'), 'A1•••••78'); assert.equal(maskPassport(''), ''); });
test('date of birth', () => { assert.equal(maskDob('2001-04-09'), '•• ••• 2001'); assert.equal(maskDob(''), ''); });
```
- [ ] **Step 2:** Run `node --test shared/tests/mask.test.mjs` · Expected: FAIL.
- [ ] **Step 3: Implement** `shared/mask.js`
```js
export const maskPassport = (p) => {
  const s = String(p || '').trim();
  return s.length <= 4 ? (s ? '•'.repeat(s.length) : '') : s.slice(0, 2) + '•'.repeat(s.length - 4) + s.slice(-2);
};
export const maskDob = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? '•• ••• ' + iso.slice(0, 4) : '');
```
- [ ] **Step 4:** Run · Expected: 2 pass.
- [ ] **Step 5: Commit** `git add shared && git commit -m "Add masking for passport number and date of birth"`

---

### Task 4: Local Supabase and the core tables

**Files:**
- Create: `supabase/config.toml` (via CLI), `supabase/migrations/20261208000001_core.sql`
- Create: `tools/package.json`, `tools/package-lock.json`

**Interfaces:**
- Produces tables (all with `id uuid default gen_random_uuid() primary key`, `created_at`, `updated_at timestamptz default now()`, `agency_id uuid not null`, `branch_id uuid`): `agencies`, `staff`, `students`, `stage_checklist_items`, `student_checklist`, `stage_events`, `flags`, `documents`, `universities`, `applications`, `payments`, `visa_cases`, `notes`, `activity_log`, `view_log`, `import_runs`. Enum `staff_role` = `owner | ceo | consultant | accounts`.

**Acceptance Criteria:**
- `npm --prefix tools exec -- supabase start` runs in Docker; `npm --prefix tools exec -- supabase db reset` applies the migration with no error.
- `students` has `hangeul_student_id text unique` and typed columns for every field in spec §2; English test is `english_test_type` + `english_test_score`.
- No table is created without `enable row level security` (checked in Task 5's tests).

- [ ] **Step 1: Install and init**
Run: `npm init -y --prefix tools` then `npm i -D supabase --prefix tools` and `npm i @supabase/supabase-js --prefix tools`; then `npm --prefix tools exec -- supabase init` from the repo root (creates `supabase/config.toml`). With Docker Desktop running: `npm --prefix tools exec -- supabase start`. Expected: local API and DB URLs printed. Confirm `git diff package.json` is empty.

- [ ] **Step 2: Write** `supabase/migrations/20261208000001_core.sql`

```sql
create type staff_role as enum ('owner', 'ceo', 'consultant', 'accounts');
create type stage_key as enum ('lead','enrolled','documents','file_ready','applied','offer_tuition','vin','visa_filed','visa_decided','departure','completed');

create table agencies (id uuid primary key default gen_random_uuid(), name text not null, created_at timestamptz default now(), updated_at timestamptz default now());

create table staff (
  id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid,
  user_id uuid unique references auth.users, full_name text not null, role staff_role not null, active boolean not null default true,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table universities (
  id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid,
  name text not null, aliases text[] not null default '{}', created_at timestamptz default now(), updated_at timestamptz default now(),
  unique (agency_id, name)
);

create table students (
  id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid,
  hangeul_student_id text unique, consultant_id uuid references staff,
  full_name text not null, surname text, date_of_birth date, gender text, mobile text, email text, guardian_whatsapp text,
  district text, address text, father_name text, mother_name text, passport_number text,
  ssc_year int, ssc_gpa numeric(3,2), ssc_group text, ssc_school text,
  hsc_year int, hsc_gpa numeric(3,2), hsc_group text, hsc_college text,
  study_status text, bachelor_university text, bachelor_subject text, bachelor_degree text, bachelor_cgpa numeric(4,2),
  program text not null, intake text not null, chosen_university_id uuid references universities, field text,
  korean_level text, english_test_type text check (english_test_type in ('IELTS','TOEFL','TOPIK','CEFR','MOI','NONE')), english_test_score text,
  applied_korea_before text, visa_rejection_history text, sponsor_relation text, sponsor_occupation text, source text,
  stage stage_key not null default 'lead',
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create index on students (agency_id); create index on students (consultant_id); create index on students (stage);

create table stage_checklist_items (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, stage stage_key not null, label text not null, position int not null, created_at timestamptz default now(), updated_at timestamptz default now());
create table student_checklist (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, item_id uuid not null references stage_checklist_items, done boolean not null default false, done_by uuid references staff, done_at timestamptz, proof_url text, created_at timestamptz default now(), updated_at timestamptz default now(), unique (student_id, item_id));
create table stage_events (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, from_stage stage_key, to_stage stage_key not null, by_staff uuid references staff, reason text, skipped boolean not null default false, proof_missing boolean not null default false, created_at timestamptz default now(), updated_at timestamptz default now());
create table flags (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, kind text not null check (kind in ('needs_action','waiting_on_student','stage_skipped','payment_rejected','moved_intake','withdrawn')), note text, opened_by uuid references staff, closed_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now());
create table documents (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, doc_type text not null, required boolean not null default false, status text not null check (status in ('missing','checking','failed','waiting_staff','approved','rejected','resubmitted')), reason text, portal_url text, created_at timestamptz default now(), updated_at timestamptz default now());
create table applications (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, university_id uuid not null references universities, program text not null, status text not null check (status in ('applied','accepted','rejected')), created_at timestamptz default now(), updated_at timestamptz default now());
create table payments (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, kind text not null, amount numeric(12,2), method text, status text not null check (status in ('pending','verified','rejected')), verified_by text, verified_at date, created_at timestamptz default now(), updated_at timestamptz default now());
create table visa_cases (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null unique references students on delete cascade, vin_status text, embassy_date date, result text check (result in ('pending','granted','refused')), created_at timestamptz default now(), updated_at timestamptz default now());
create table notes (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, by_staff uuid references staff, body text not null, created_at timestamptz default now(), updated_at timestamptz default now());
create table activity_log (id uuid primary key default gen_random_uuid(), agency_id uuid not null, branch_id uuid, actor uuid, table_name text not null, row_id uuid, action text not null, at timestamptz not null default now(), created_at timestamptz default now(), updated_at timestamptz default now());
create table view_log (id uuid primary key default gen_random_uuid(), agency_id uuid not null, branch_id uuid, actor uuid not null, student_id uuid not null, what text not null check (what in ('details','passport')), at timestamptz not null default now(), created_at timestamptz default now(), updated_at timestamptz default now());
create table import_runs (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, source text not null, counts jsonb not null, checks_passed boolean not null, created_at timestamptz default now(), updated_at timestamptz default now());
```

- [ ] **Step 3: Apply** · Run: `npm --prefix tools exec -- supabase db reset` · Expected: "Finished supabase db reset" with no SQL error.
- [ ] **Step 4: Commit** `git add supabase tools/package.json tools/package-lock.json && git commit -m "Add local Supabase and the core tables"`

---

### Task 5: Access rules, CEO totals, view log, and their tests

**Files:**
- Create: `supabase/migrations/20261208000002_rls.sql`, `supabase/migrations/20261208000003_logs.sql`, `supabase/seed.sql`, `supabase/tests/rls.test.sql`

**Interfaces:**
- Consumes: tables from Task 4.
- Produces: view `accounts_students(id, full_name, hangeul_student_id)`; SQL functions `app_role() returns staff_role`, `app_staff_id() returns uuid`, `app_agency() returns uuid` (read from the caller's `staff` row via `auth.uid()`); view `ceo_totals(stage, students)`; function `log_view(p_student uuid, p_what text)` (security definer, inserts into `view_log`).

**Acceptance Criteria (pgTAP):**
- Every table in `public` has RLS enabled.
- A consultant sees only students where `consultant_id` is their staff id, and cannot update another consultant's student.
- The owner sees all students of the agency; staff of another agency see none.
- The CEO can read `ceo_totals` and gets zero rows from `students`.
- Accounts can read and verify every payment of the agency and see each student's name and Student ID through `accounts_students`, but reads zero rows from `students` (no passport, family, education or documents).
- `view_log` rows are insertable only through `log_view`, and readable only by the owner.

- [ ] **Step 1: Write the failing pgTAP test** `supabase/tests/rls.test.sql`

```sql
begin;
select plan(9);

select is((select count(*)::int from pg_tables t where schemaname = 'public' and not exists (select 1 from pg_class c where c.relname = t.tablename and c.relrowsecurity)), 0, 'every public table has RLS on');

-- seed.sql creates: agency A (owner OA, ceo CA, consultants K1, K2), agency B (consultant KB); 3 invented students: S1 (K1), S2 (K2), S3 (agency B, KB)
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true); -- K1
select is((select count(*)::int from students), 1, 'consultant K1 sees only own student');
select is((with u as (update students set district = 'X' where full_name = 'Invented Two' returning 1) select count(*)::int from u), 0, 'K1 cannot change K2''s student');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a0')::text, true); -- owner OA
select is((select count(*)::int from students), 2, 'owner sees all students of own agency, not agency B');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000c0')::text, true); -- CEO CA
select is((select count(*)::int from students), 0, 'CEO sees no student rows');
select ok((select count(*) from ceo_totals) >= 1, 'CEO reads totals');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true); -- K1
select throws_ok($$insert into view_log (agency_id, actor, student_id, what) values (gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), 'details')$$, '42501', null, 'view_log only via log_view');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000d0')::text, true); -- Accounts A
select ok((select count(*) from payments) >= 1, 'accounts reads payments');
select is((select count(*)::int from students), 0, 'accounts cannot read student details such as passport');

select * from finish();
rollback;
```

- [ ] **Step 2: Write** `supabase/seed.sql` (invented people only; fixed ids used by the test)

```sql
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-0000000000a0','owner@invented.test'), ('00000000-0000-0000-0000-0000000000c0','ceo@invented.test'),
 ('00000000-0000-0000-0000-0000000000a1','k1@invented.test'), ('00000000-0000-0000-0000-0000000000a2','k2@invented.test'),
 ('00000000-0000-0000-0000-0000000000b1','kb@invented.test'), ('00000000-0000-0000-0000-0000000000d0','acc@invented.test');
insert into agencies (id, name) values ('10000000-0000-0000-0000-00000000000a','Invented Agency A'), ('10000000-0000-0000-0000-00000000000b','Invented Agency B');
insert into staff (id, agency_id, user_id, full_name, role) values
 ('20000000-0000-0000-0000-0000000000a0','10000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-0000000000a0','Owner A','owner'),
 ('20000000-0000-0000-0000-0000000000c0','10000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-0000000000c0','CEO A','ceo'),
 ('20000000-0000-0000-0000-0000000000a1','10000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-0000000000a1','Consultant One','consultant'),
 ('20000000-0000-0000-0000-0000000000a2','10000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-0000000000a2','Consultant Two','consultant'),
 ('20000000-0000-0000-0000-0000000000b1','10000000-0000-0000-0000-00000000000b','00000000-0000-0000-0000-0000000000b1','Consultant B','consultant'),
 ('20000000-0000-0000-0000-0000000000d0','10000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-0000000000d0','Accounts A','accounts');
insert into payments (agency_id, student_id, kind, status) select agency_id, id, 'first payment', 'verified' from students where full_name = 'Invented One';
insert into students (agency_id, consultant_id, full_name, program, intake, stage) values
 ('10000000-0000-0000-0000-00000000000a','20000000-0000-0000-0000-0000000000a1','Invented One','MASTER''S DEGREE','MARCH 2027','documents'),
 ('10000000-0000-0000-0000-00000000000a','20000000-0000-0000-0000-0000000000a2','Invented Two','MASTER''S DEGREE','MARCH 2027','applied'),
 ('10000000-0000-0000-0000-00000000000b','20000000-0000-0000-0000-0000000000b1','Invented Three','MASTER''S DEGREE','MARCH 2027','offer_tuition');
```

- [ ] **Step 3: Run and see it fail** · Run: `npm --prefix tools exec -- supabase db reset && npm --prefix tools exec -- supabase test db` · Expected: FAIL (no policies yet; RLS-off count > 0).

- [ ] **Step 4: Write** `supabase/migrations/20261208000002_rls.sql`

```sql
create or replace function app_staff() returns staff language sql stable security definer set search_path = public as
$$ select s from staff s where s.user_id = auth.uid() and s.active $$;
create or replace function app_role() returns staff_role language sql stable as $$ select (app_staff()).role $$;
create or replace function app_staff_id() returns uuid language sql stable as $$ select (app_staff()).id $$;
create or replace function app_agency() returns uuid language sql stable as $$ select (app_staff()).agency_id $$;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

create policy staff_read on staff for select to authenticated using (agency_id = app_agency());
create policy agencies_read on agencies for select to authenticated using (id = app_agency());

create policy students_owner on students for all to authenticated
  using (agency_id = app_agency() and app_role() = 'owner') with check (agency_id = app_agency() and app_role() = 'owner');
create policy students_consultant on students for all to authenticated
  using (agency_id = app_agency() and app_role() = 'consultant' and consultant_id = app_staff_id())
  with check (agency_id = app_agency() and app_role() = 'consultant' and consultant_id = app_staff_id());

do $$ declare t text; begin
  foreach t in array array['student_checklist','stage_events','flags','documents','applications','payments','visa_cases','notes'] loop
    execute format($p$create policy %1$s_by_student on %1$I for all to authenticated
      using (exists (select 1 from students s where s.id = student_id))
      with check (exists (select 1 from students s where s.id = student_id))$p$, t);
  end loop;
end $$;
create policy universities_rw on universities for all to authenticated using (agency_id = app_agency()) with check (agency_id = app_agency());
create policy checklist_items_read on stage_checklist_items for select to authenticated using (agency_id = app_agency());
create policy activity_owner on activity_log for select to authenticated using (agency_id = app_agency() and app_role() = 'owner');
create policy view_log_owner on view_log for select to authenticated using (agency_id = app_agency() and app_role() = 'owner');
create policy import_runs_owner on import_runs for select to authenticated using (agency_id = app_agency() and app_role() = 'owner');

create policy payments_accounts on payments for all to authenticated
  using (agency_id = app_agency() and app_role() = 'accounts') with check (agency_id = app_agency() and app_role() = 'accounts');
create view accounts_students with (security_invoker = false) as
  select s.id, s.full_name, s.hangeul_student_id from students s where s.agency_id = app_agency() and app_role() in ('owner','accounts');
grant select on accounts_students to authenticated;

create view ceo_totals with (security_invoker = false) as
  select s.stage, count(*)::int as students from students s
  where s.agency_id = app_agency() and app_role() in ('owner','ceo') group by s.stage;
grant select on ceo_totals to authenticated;
```

- [ ] **Step 5: Write** `supabase/migrations/20261208000003_logs.sql`

```sql
create or replace function log_view(p_student uuid, p_what text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from students where id = p_student and agency_id = app_agency()) then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into view_log (agency_id, actor, student_id, what) values (app_agency(), app_staff_id(), p_student, p_what);
end $$;
revoke insert on view_log from authenticated;
grant execute on function log_view(uuid, text) to authenticated;

create or replace function log_activity() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into activity_log (agency_id, actor, table_name, row_id, action)
  values (coalesce(new.agency_id, old.agency_id), app_staff_id(), tg_table_name, coalesce(new.id, old.id), tg_op);
  return coalesce(new, old);
end $$;
do $$ declare t text; begin
  foreach t in array array['students','student_checklist','stage_events','flags','documents','applications','payments','visa_cases','notes'] loop
    execute format('create trigger %1$s_activity after insert or update or delete on %1$I for each row execute function log_activity()', t);
  end loop;
end $$;
```

- [ ] **Step 6: Run and pass** · Run: `npm --prefix tools exec -- supabase db reset && npm --prefix tools exec -- supabase test db` · Expected: `ok 1..7`, all pass. If a test fails, fix the policy, never the test.
- [ ] **Step 7: Commit** `git add supabase && git commit -m "Add access rules, CEO totals, view log, activity log, and their tests"`

---

### Task 6: Expected labels and the read-only extractor

**Files:**
- Create: `tools/import/labels.js`, `tools/import/extract-in-browser.js`, `tools/import/compare-full-details.md`

**Interfaces:**
- Produces: `EXPECTED_LABELS: string[]` and `checkLabels(found: string[]) => {missing: string[], extra: string[]}` from `labels.js`. The extractor, pasted into the portal page's console (or run by the Claude-in-Chrome JavaScript tool), returns `{ page: string, readAt: string, students: Array<{list: {student, university, programIntake, docs, payment, stage}, detail: Record<string,string>, applications: Array<{university, status}>}> }`.

**Acceptance Criteria:**
- `EXPECTED_LABELS` equals, exactly, the label set read from the live Master's page on the day the task runs (owner present; view pages only).
- The extractor only reads the DOM: it contains no `click(`, `submit(`, `fetch(` with a method other than GET, `requestSubmit`, or form field assignment (checked by a test that greps the file).
- `checkLabels` reports missing and extra labels.

- [ ] **Step 1: Read the real label set (owner present, read-only).** Open `https://hangeul.com.bd/admin/students.php?prog=MASTER%27S+DEGREE` in a new tab in the owner's Chrome; do not touch the reminder pop-up. Inspect the first detail row (`tr` with one cell) and record how each label and its value are laid out in the DOM (element and class names). Write the exact labels, in page order, into `labels.js`. Start from the labels seen on 2026-12-08 and correct them to what the page shows: `DOB, Gender, Mobile, District, Address, Father, Mother, SSC, HSC, College, Passport, Surname, Email, Guardian WhatsApp, SSC Year, SSC GPA, SSC Group, SSC School, HSC Year, HSC GPA, HSC Group, HSC College, University, Subject, Degree, CGPA, Program, Intake, Field, IELTS/TOEFL, Applied to Korea Before, Visa Rejection History, Sponsor, Consultant`.

- [ ] **Step 2: Write** `tools/import/labels.js`
```js
// Seen on 2026-12-08; Step 1 corrects this list to the live page before commit.
export const EXPECTED_LABELS = ['DOB', 'Gender', 'Mobile', 'District', 'Address', 'Father', 'Mother', 'SSC', 'HSC', 'College', 'Passport', 'Surname', 'Email', 'Guardian WhatsApp', 'SSC Year', 'SSC GPA', 'SSC Group', 'SSC School', 'HSC Year', 'HSC GPA', 'HSC Group', 'HSC College', 'University', 'Subject', 'Degree', 'CGPA', 'Program', 'Intake', 'Field', 'IELTS/TOEFL', 'Applied to Korea Before', 'Visa Rejection History', 'Sponsor', 'Consultant'];
export function checkLabels(found) {
  const f = new Set(found);
  const e = new Set(EXPECTED_LABELS);
  return { missing: EXPECTED_LABELS.filter((l) => !f.has(l)), extra: found.filter((l) => !e.has(l)) };
}
```
Step 1's corrections are applied to this list before the file is committed.

- [ ] **Step 3: Write** `tools/import/extract-in-browser.js` using the DOM layout recorded in Step 1. Required shape (reads only):
```js
(() => {
  const rows = [...document.querySelectorAll('table tbody tr')];
  const text = (el) => (el ? el.innerText.trim().replace(/\s+/g, ' ') : '');
  const students = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.children.length !== 9) continue;
    const detailRow = rows[i + 1] && rows[i + 1].children.length === 1 ? rows[i + 1] : null;
    const detail = {};
    // Fill detail[label] = value using the label/value layout recorded in Step 1 (read innerText only).
    const uniCell = r.children[3];
    const applications = [...uniCell.innerText.matchAll(/(Applied|Accepted): ([^·\n]+)·/g)].map((m) => ({ status: m[1].toLowerCase(), university: m[2].trim() }));
    students.push({ list: { student: text(r.children[2]), university: text(uniCell), programIntake: text(r.children[4]), docs: text(r.children[5]), payment: text(r.children[6]), stage: text(r.children[7]) }, detail, applications });
  }
  return { page: location.pathname + location.search, readAt: new Date().toISOString(), students };
})();
```
Replace the comment line with the two or three lines that read label/value pairs for the layout found in Step 1.

- [ ] **Step 4: Write** `tools/import/tests/readonly.test.mjs`
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('extractor only reads the page', () => {
  const src = readFileSync(new URL('../extract-in-browser.js', import.meta.url), 'utf8');
  for (const bad of ['.click(', 'submit(', 'requestSubmit', '.value =', "method: 'POST'", 'method:"POST"']) assert.ok(!src.includes(bad), bad);
});
```
Run: `node --test tools/import/tests/readonly.test.mjs` · Expected: PASS.

- [ ] **Step 5: Write** `tools/import/compare-full-details.md`: the 3-student check. For students 1, 22 and 44 in the list: run the extractor, then open each one's *Full Details* view page (link text "Full Details"; view only) and list every field shown there. Record, per field: present in list panel (yes/no), same value (yes/no). Decision rule: if any field differs or is missing from the list panel, the import switches to reading each student's Full Details page; write the result and the decision at the bottom of this file **with no student values**, only field names.

- [ ] **Step 6: Commit** `git add tools/import && git commit -m "Add the expected labels and the read-only extractor"`

---

### Task 6b: Real-shape checkpoint (runs after Task 6, again after Task 9)

**Files:**
- Modify: `tools/import/make-fixture.mjs`, `tools/import/fixtures/masters-invented.json`, `tools/import/transform.js` (Student ID position and name split only)

**Acceptance Criteria:**
- The invented fixture copies the real page's exact shape: same labels, same Student ID position, same cell wording for docs, payment, stage and Applied/Accepted; every value invented.
- All `tools/import/tests` pass on the rebuilt fixture.
- After Task 9: a dry run on the real extract against the **local** database only (`--target local`) prints 44 students, the stage totals and the review list, and writes nothing to the test or live project.

- [ ] **Step 1:** From the Task 6 Step 1 notes (field names and layout only, no values), update `make-fixture.mjs` and regenerate the fixture.
- [ ] **Step 2:** Run `node --test tools/import/tests/validate.test.mjs tools/import/tests/transform.test.mjs tools/import/tests/readonly.test.mjs` · Expected: all pass. Fix `transform.js` where the real shape differs.
- [ ] **Step 3 (after Task 9):** Owner runs the extractor and saves to `C:\ALL AI\ASTRON\private\import\masters-YYYY-MM-DD.json`; run `node tools/import/run.mjs <that file> --target local`. Expected: 44 loaded locally, the review list printed. Report counts only; then `npm --prefix tools exec -- supabase db reset` to clear the real data from the local database.
- [ ] **Step 4: Commit** `git add tools/import && git commit -m "Match the invented fixture to the real page's shape"`

---

### Task 7: Invented fixture and the validator

**Files:**
- Create: `tools/import/fixtures/masters-invented.json` (44 invented students shaped like the extractor output and matching the Master's totals), `tools/import/make-fixture.mjs`, `tools/import/validate.js`, `tools/import/tests/validate.test.mjs`

**Interfaces:**
- Consumes: `EXPECTED_LABELS`, `checkLabels` (Task 6).
- Produces: `validate(run, expected) => {ok: boolean, problems: string[]}` where `expected = { students: 44, stages: {...}, docs: {...}, payment: {Verified: 44}, intake: {'MARCH 2027': 44} }` exported as `MASTERS_EXPECTED` from `validate.js`.

**Acceptance Criteria:**
- The invented fixture passes `validate` with zero problems.
- Removing one student, changing one stage, blanking one required label without an "empty on purpose" marker, or adding an unknown label each produce a problem naming what is wrong.

- [ ] **Step 1: Write** `tools/import/make-fixture.mjs` (generates invented students only; names `Invented Student 01..44`, phones `01X-XXXX-XX00`, passports `INV-0001` style that the Task 1 guard accepts), distributing stages 24/8/7/3/2, docs 32 `NN%`/8 `All Missing`/3 `NN% K rejected`/1 `NN% Resubmitted`, payment `Verified`, programIntake `MASTER'S DEGREE MARCH 2027`, every label in `EXPECTED_LABELS` filled. Run `node tools/import/make-fixture.mjs > tools/import/fixtures/masters-invented.json`.

- [ ] **Step 2: Failing test** `tools/import/tests/validate.test.mjs`
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validate, MASTERS_EXPECTED } from '../validate.js';
const fixture = () => JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8'));

test('invented fixture passes', () => { assert.deepEqual(validate(fixture(), MASTERS_EXPECTED), { ok: true, problems: [] }); });
test('a missing student fails', () => { const f = fixture(); f.students.pop(); assert.match(validate(f, MASTERS_EXPECTED).problems.join('\n'), /44 students expected, found 43/); });
test('a changed stage fails', () => { const f = fixture(); f.students[0].list.stage = 'Visa Result Verified 1 Dec 2026'; assert.ok(!validate(f, MASTERS_EXPECTED).ok); });
test('a blank field fails unless marked empty', () => {
  const f = fixture(); const k = Object.keys(f.students[0].detail)[0];
  f.students[0].detail[k] = ''; assert.match(validate(f, MASTERS_EXPECTED).problems.join('\n'), /blank/);
  f.students[0].detail[k] = '(empty)'; assert.ok(validate(f, MASTERS_EXPECTED).ok);
});
test('an unknown label fails', () => { const f = fixture(); f.students[0].detail['New Field'] = 'x'; assert.match(validate(f, MASTERS_EXPECTED).problems.join('\n'), /unexpected label: New Field/); });
```
Run: `node --test tools/import/tests/validate.test.mjs` · Expected: FAIL (module missing).

- [ ] **Step 3: Implement** `tools/import/validate.js`
```js
import { EXPECTED_LABELS, checkLabels } from './labels.js';

export const MASTERS_EXPECTED = {
  students: 44,
  stages: { 'Admission & Tuition': 24, 'Payment Verified': 8, 'University Applied': 7, 'Documents Under Review': 3, 'Documents Verified': 2 },
  docs: { partial: 32, allMissing: 8, rejected: 3, resubmitted: 1 },
  payment: { Verified: 44 },
  intake: { 'MARCH 2027': 44 }
};
const STAGE_NAMES = ['Application Received','Payment Verified','Documents Under Review','Documents Verified','University Applied','Admission & Tuition','VIN Application','Embassy Submission','Visa Result','Admitted / Completed','Payment Rejected','Documents Requested','Accepted'];
export const stageOf = (cell) => STAGE_NAMES.find((n) => cell.startsWith(n)) ?? null;
export const docsKind = (cell) => /All Missing/.test(cell) ? 'allMissing' : /rejected/.test(cell) ? 'rejected' : /Resubmitted/.test(cell) ? 'resubmitted' : /\d+%/.test(cell) ? 'partial' : 'unknown';
const tally = (xs) => xs.reduce((m, x) => ((m[x] = (m[x] || 0) + 1), m), {});
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

export function validate(run, exp) {
  const problems = [];
  const s = run.students || [];
  if (s.length !== exp.students) problems.push(`${exp.students} students expected, found ${s.length}`);
  const stages = tally(s.map((x) => stageOf(x.list.stage) ?? `unknown stage: ${x.list.stage}`));
  if (!same(stages, exp.stages)) problems.push(`stage totals differ: ${JSON.stringify(stages)}`);
  const docs = tally(s.map((x) => docsKind(x.list.docs)));
  if (!same(docs, exp.docs)) problems.push(`document totals differ: ${JSON.stringify(docs)}`);
  const pay = tally(s.map((x) => x.list.payment.split(' ')[0]));
  if (!same(pay, exp.payment)) problems.push(`payment totals differ: ${JSON.stringify(pay)}`);
  const intake = tally(s.map((x) => (x.list.programIntake.match(/(DECEMBER|MARCH|JUNE|SEPTEMBER) \d{4}/) || ['?'])[0]));
  if (!same(intake, exp.intake)) problems.push(`intake totals differ: ${JSON.stringify(intake)}`);
  s.forEach((x, i) => {
    const { missing, extra } = checkLabels(Object.keys(x.detail));
    missing.forEach((l) => problems.push(`student ${i + 1}: missing label: ${l}`));
    extra.forEach((l) => problems.push(`student ${i + 1}: unexpected label: ${l}`));
    for (const l of EXPECTED_LABELS) if (x.detail[l] === '') problems.push(`student ${i + 1}: ${l} is blank (mark "(empty)" if empty on purpose)`);
  });
  return { ok: problems.length === 0, problems };
}
```
- [ ] **Step 4: Run and pass** · Expected: 5 pass.
- [ ] **Step 5: Commit** `git add tools/import && git commit -m "Add the invented fixture and the import validator"`

---

### Task 8: Transform (portal record → ASTRON rows)

**Files:**
- Create: `tools/import/transform.js`, `tools/import/tests/transform.test.mjs`

**Interfaces:**
- Consumes: `mapHangeulStage`, `evidenceFlags` (Task 2), `stageOf`, `docsKind` (Task 7).
- Produces: `transform(run) => { students: Array<StudentRow>, applications: Array<{hangeulId, university, status}>, flags: Array<{hangeulId, kind}>, review: string[] }`. `StudentRow` uses the column names of `students` in Task 4 plus `hangeul_student_id`, `consultant_name`, `chosen_university_name`.

**Acceptance Criteria:**
- On the invented fixture: 44 student rows; stage totals documents 11, file_ready 2, applied 7, offer_tuition 24; every offer_tuition student with no accepted application gets a `stage_skipped` flag.
- `IELTS/TOEFL` free text maps to type + score (`'IELTS 6.5'`→`IELTS`/`6.5`; `'NOT YET'`/`'N/A'`→`NONE`/null; `'MOI'`→`MOI`/null); anything else goes to `review`, never guessed.
- A missing Student ID goes to `review` and the row is skipped.

- [ ] **Step 1: Failing test** `tools/import/tests/transform.test.mjs`
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transform, parseEnglish } from '../transform.js';
const run = JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8'));

test('44 rows and stage totals', () => {
  const out = transform(run);
  assert.equal(out.students.length, 44);
  const t = out.students.reduce((m, s) => ((m[s.stage] = (m[s.stage] || 0) + 1), m), {});
  assert.deepEqual(t, { documents: 11, file_ready: 2, applied: 7, offer_tuition: 24 });
});
test('offer & tuition without acceptance is flagged', () => {
  const out = transform(run);
  for (const s of out.students.filter((x) => x.stage === 'offer_tuition')) {
    const accepted = out.applications.some((a) => a.hangeulId === s.hangeul_student_id && a.status === 'accepted');
    const flagged = out.flags.some((f) => f.hangeulId === s.hangeul_student_id && f.kind === 'stage_skipped');
    assert.equal(flagged, !accepted);
  }
});
test('english test parsing', () => {
  assert.deepEqual(parseEnglish('IELTS 6.5'), { type: 'IELTS', score: '6.5' });
  assert.deepEqual(parseEnglish('NOT YET'), { type: 'NONE', score: null });
  assert.deepEqual(parseEnglish('MOI'), { type: 'MOI', score: null });
  assert.equal(parseEnglish('maybe later'), null);
});
```
Run · Expected: FAIL.

- [ ] **Step 2: Implement** `tools/import/transform.js`
```js
import { mapHangeulStage, evidenceFlags } from '../../shared/stages.js';
import { stageOf, docsKind } from './validate.js';

export function parseEnglish(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (['NOT YET', 'N/A', 'NO', 'NONE', '(EMPTY)', ''].includes(s)) return { type: 'NONE', score: null };
  if (s === 'MOI') return { type: 'MOI', score: null };
  const m = s.match(/^(IELTS|TOEFL|TOPIK|CEFR)\s*([0-9.]+|[ABC][12])?$/);
  return m ? { type: m[1], score: m[2] ?? null } : null;
}
const num = (v) => (v && !isNaN(Number(v)) ? Number(v) : null);

export function transform(run) {
  const out = { students: [], applications: [], flags: [], review: [] };
  run.students.forEach((x, i) => {
    const d = x.detail;
    const id = (x.list.student.match(/\bHG[-\w]+\b/) || [d['Student ID']])[0];
    if (!id) { out.review.push(`row ${i + 1}: no Student ID, skipped`); return; }
    const hStage = stageOf(x.list.stage);
    const mapped = mapHangeulStage(hStage);
    if (mapped.needsOwner || !mapped.stage) { out.review.push(`${id}: stage "${hStage}" needs the owner`); return; }
    const eng = parseEnglish(d['IELTS/TOEFL']);
    if (!eng) out.review.push(`${id}: English test "${d['IELTS/TOEFL']}" not understood`);
    const [program, intake] = [x.list.programIntake.replace(/ (DECEMBER|MARCH|JUNE|SEPTEMBER) \d{4}$/, ''), (x.list.programIntake.match(/(DECEMBER|MARCH|JUNE|SEPTEMBER) \d{4}/) || [''])[0]];
    out.students.push({
      hangeul_student_id: id, full_name: x.list.student.split(' HG')[0], surname: d['Surname'] || null,
      gender: d['Gender'] || null, mobile: d['Mobile'] || null, email: d['Email'] || null, guardian_whatsapp: d['Guardian WhatsApp'] || null,
      district: d['District'] || null, address: d['Address'] || null, father_name: d['Father'] || null, mother_name: d['Mother'] || null,
      passport_number: d['Passport'] || null,
      ssc_year: num(d['SSC Year']), ssc_gpa: num(d['SSC GPA']), ssc_group: d['SSC Group'] || null, ssc_school: d['SSC School'] || null,
      hsc_year: num(d['HSC Year']), hsc_gpa: num(d['HSC GPA']), hsc_group: d['HSC Group'] || null, hsc_college: d['HSC College'] || null,
      bachelor_university: d['University'] || null, bachelor_subject: d['Subject'] || null, bachelor_degree: d['Degree'] || null, bachelor_cgpa: num(d['CGPA']),
      program, intake, field: d['Field'] || null, english_test_type: eng?.type ?? null, english_test_score: eng?.score ?? null,
      applied_korea_before: d['Applied to Korea Before'] || null, visa_rejection_history: d['Visa Rejection History'] || null,
      consultant_name: d['Consultant'] || null, chosen_university_name: x.list.university.split(/ (Applied|Accepted):/)[0].trim(),
      stage: mapped.stage
    });
    x.applications.forEach((a) => out.applications.push({ hangeulId: id, university: a.university, status: a.status }));
    const flags = new Set([...mapped.flags, ...evidenceFlags({ stage: mapped.stage, applications: x.applications, docsSummary: { missingAll: docsKind(x.list.docs) === 'allMissing', rejected: 0 } })]);
    if (docsKind(x.list.docs) === 'rejected' && mapped.stage === 'documents') flags.add('waiting_on_student');
    flags.forEach((kind) => out.flags.push({ hangeulId: id, kind }));
  });
  return out;
}
```
The fixture generator (Task 7) must put a Student ID in the form `HG-INV-001` inside the list's student cell, and Task 6 Step 1 must confirm where the real Student ID appears; adjust the `id` line to that place before running on real data.

- [ ] **Step 3: Run and pass** · Run: `node --test tools/import/tests/transform.test.mjs` · Expected: 3 pass.
- [ ] **Step 4: Commit** `git add tools/import && git commit -m "Add the transform from portal records to ASTRON rows"`

---

### Task 9: Loader with upsert and import record

**Files:**
- Create: `tools/import/load.js`, `tools/import/run.mjs`, `tools/import/.env.example`, `tools/import/tests/load.test.mjs`
- Uses: `tools/package.json` (`@supabase/supabase-js`, installed in Task 4)

**Interfaces:**
- Consumes: `validate` + `MASTERS_EXPECTED` (Task 7), `transform` (Task 8), tables (Task 4).
- Produces: `load(client, agencyId, out) => {students: number, applications: number, flags: number}`; CLI `node tools/import/run.mjs <path-to-extract.json> --target local|test|live` that validates, stops on any problem, transforms, prints the review list, loads, and writes `import_runs`.

**Acceptance Criteria:**
- Against local Supabase with the invented fixture: first run inserts 44 students; a second run inserts 0 new students (upsert on `hangeul_student_id`) and the totals are unchanged.
- `--target live` refuses to run unless `ASTRON_LIVE_CONFIRM=yes` is set by the owner in their own shell (Claude never sets it).
- After one live import, `--target live` stops unless the owner also sets `ASTRON_LIVE_REIMPORT=I_UNDERSTAND`, and even then prints what would change and needs the owner to type `REIMPORT`.
- The service-role key is read only from `tools/import/.env.local`; `.env.example` holds names only.

- [ ] **Step 1: Failing test** `tools/import/tests/load.test.mjs` (runs against local Supabase; skips with a message if `SUPABASE_URL` is unset)
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { transform } from '../transform.js';
import { load } from '../load.js';
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
test('upsert is idempotent', { skip: !url && 'start local Supabase and export SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY' }, async () => {
  const c = createClient(url, key);
  const { data: ag } = await c.from('agencies').insert({ name: 'Invented Import Test' }).select().single();
  const out = transform(JSON.parse(readFileSync(new URL('../fixtures/masters-invented.json', import.meta.url), 'utf8')));
  const first = await load(c, ag.id, out);
  const second = await load(c, ag.id, out);
  assert.equal(first.students, 44);
  const { count } = await c.from('students').select('*', { count: 'exact', head: true }).eq('agency_id', ag.id);
  assert.equal(count, 44);
  assert.equal(second.students, 44);
});
```
- [ ] **Step 2: Implement** `tools/import/load.js`
```js
export async function load(c, agencyId, out) {
  const uniNames = [...new Set([...out.students.map((s) => s.chosen_university_name), ...out.applications.map((a) => a.university)].filter(Boolean))];
  const { data: unis, error: ue } = await c.from('universities').upsert(uniNames.map((name) => ({ agency_id: agencyId, name })), { onConflict: 'agency_id,name' }).select();
  if (ue) throw ue;
  const uniId = Object.fromEntries(unis.map((u) => [u.name, u.id]));
  const rows = out.students.map(({ consultant_name, chosen_university_name, ...s }) => ({ ...s, agency_id: agencyId, chosen_university_id: uniId[chosen_university_name] ?? null }));
  const { data: studs, error: se } = await c.from('students').upsert(rows, { onConflict: 'hangeul_student_id' }).select('id, hangeul_student_id');
  if (se) throw se;
  const sid = Object.fromEntries(studs.map((s) => [s.hangeul_student_id, s.id]));
  const ids = Object.values(sid);
  await c.from('applications').delete().in('student_id', ids);
  const apps = out.applications.map((a) => ({ agency_id: agencyId, student_id: sid[a.hangeulId], university_id: uniId[a.university], program: "MASTER'S DEGREE", status: a.status }));
  if (apps.length) { const { error } = await c.from('applications').insert(apps); if (error) throw error; }
  await c.from('flags').delete().in('student_id', ids).is('closed_at', null).eq('note', 'import');
  const flags = out.flags.map((f) => ({ agency_id: agencyId, student_id: sid[f.hangeulId], kind: f.kind, note: 'import' }));
  if (flags.length) { const { error } = await c.from('flags').insert(flags); if (error) throw error; }
  return { students: studs.length, applications: apps.length, flags: flags.length };
}
```
- [ ] **Step 3: Implement** `tools/import/run.mjs`
```js
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { validate, MASTERS_EXPECTED } from './validate.js';
import { transform } from './transform.js';
import { load } from './load.js';
process.loadEnvFile(new URL('./.env.local', import.meta.url));
const [file, , target = 'local'] = process.argv.slice(2);
if (target === 'live' && process.env.ASTRON_LIVE_CONFIRM !== 'yes') { console.error('Live import needs ASTRON_LIVE_CONFIRM=yes, set by the owner.'); process.exit(2); }
const run = JSON.parse(readFileSync(file, 'utf8'));
const v = validate(run, MASTERS_EXPECTED);
if (!v.ok) { console.error('Stopped. Problems:\n' + v.problems.join('\n')); process.exit(1); }
const out = transform(run);
console.log(`review list (${out.review.length}):\n` + out.review.join('\n'));
const url = process.env[`SUPABASE_URL_${target.toUpperCase()}`], key = process.env[`SUPABASE_SERVICE_ROLE_KEY_${target.toUpperCase()}`];
const c = createClient(url, key);
const agencyId = process.env[`AGENCY_ID_${target.toUpperCase()}`];
if (target === 'live') {
  const { count } = await c.from('import_runs').select('*', { count: 'exact', head: true }).eq('agency_id', agencyId);
  if (count > 0 && process.env.ASTRON_LIVE_REIMPORT !== 'I_UNDERSTAND') { console.error('A live import already ran. Re-importing would overwrite staff work. Stopped.'); process.exit(3); }
  if (count > 0) {
    const { count: now } = await c.from('students').select('*', { count: 'exact', head: true }).eq('agency_id', agencyId);
    console.log(`Re-import would update ${out.students.length} students (now ${now}) and replace their applications and import flags.`);
    const rl = (await import('node:readline/promises')).createInterface({ input: process.stdin, output: process.stdout });
    const ok = (await rl.question('Type REIMPORT to continue: ')) === 'REIMPORT'; rl.close();
    if (!ok) process.exit(4);
  }
}
const counts = await load(c, agencyId, out);
await c.from('import_runs').insert({ agency_id: agencyId, source: run.page, counts, checks_passed: true });
console.log('loaded', counts);
```
`.env.example`: `SUPABASE_URL_LOCAL=`, `SUPABASE_SERVICE_ROLE_KEY_LOCAL=`, `AGENCY_ID_LOCAL=`, and the same three for `TEST` and `LIVE`.
- [ ] **Step 4: Run** · `npm --prefix tools exec -- supabase start`, export the local URL and service key, `node --test tools/import/tests/load.test.mjs` · Expected: PASS. Then `node tools/import/run.mjs tools/import/fixtures/masters-invented.json --target local` twice; second run prints the same counts.
- [ ] **Step 5: Commit** `git add tools/import && git commit -m "Add the import loader with idempotent upsert and an import record"`

---

### Task 10: Owner's switch-over guide and handoff update

**Files:**
- Create: `docs/SWITCH_OVER.md`
- Modify: `docs/HANDOFF.md` (new section: dashboard foundation, repo must stay private, rules)

**Acceptance Criteria:**
- `SWITCH_OVER.md` lists, in order, the steps **the owner** runs: get Hangeul's written OK; create the live Supabase project (Singapore) and staff logins with 2-step codes; run the 3-student check (`tools/import/compare-full-details.md`); in the evening run the extractor in Chrome and save to `C:\ALL AI\ASTRON\private\import\`; run `node tools/import/run.mjs <file> --target live` with `ASTRON_LIVE_CONFIRM=yes`; compare the printed totals with the portal; spot-check 5 students; tell staff that from tomorrow Master's students are handled only in ASTRON; delete the private import file after loading; if the first week goes wrong, go back to the portal.
- `HANDOFF.md` states that Claude never edits Hangeul's portal and does not operate ASTRON after the build.

- [ ] **Step 1:** Write both files with the content above in plain English.
- [ ] **Step 2:** Run `node scripts/guard-real-data.mjs` on the staged files · Expected: no findings.
- [ ] **Step 3: Commit and push** (website build and 12 tests pass first)
```bash
git add docs && git commit -m "Add the owner's switch-over guide and update the handoff"
npm run build && node --test tests/docRules.test.mjs tests/calendar.test.mjs && git push origin main
```

---

## Deliberate cuts (tracked, not silent)

- **Dashboard screens (spec §4)** are not in this plan: the owner said changes to that section are coming. A second plan is written after §4 is updated. Everything here (rules, database, import) is what those screens read.
- **Uploaded files** (passport scans, receipts) stay in Hangeul's portal, linked, per spec §1.
- **Required document list for Master's**: unknown; `canAutoFileReady` stays off until the owner sets it (spec §3).
- **Real-data load** is never run by Claude; Task 10 hands it to the owner (Global Constraints).
- **2-step login enforcement** is configured in the live Supabase project's Auth settings by the owner (Task 10), because it is a project setting, not a migration.

## Stress Test Results: Master's dashboard plan

### Resolved Decisions
- P1 Website safety (agreed): dashboard tools live in `tools/package.json`; the website's `package.json` and Vercel build never change; the guard is switched on with a one-time `git config` command.
- P2 Guard false alarms (agreed): skip lock files, `dist/`, `node_modules/`; allow the two known safe emails; tests include a lock-file line; seed, fixtures and tests stay fully checked.
- P3 Re-import after switch-over (agreed): the live import refuses a second run unless the owner sets `ASTRON_LIVE_REIMPORT=I_UNDERSTAND` and types `REIMPORT` after seeing what would change.
- P4 Accounts role (agreed): payments only plus name and Student ID via `accounts_students`; two new access tests.
- P5 Real shape (agreed): new Task 6b rebuilds the invented fixture from the real page's shape and dry-runs the real extract against the local database only before the live hand-off.

### Changes Made
- Global Constraints, File Structure and Tasks 1, 4, 5 and 9 updated; Task 6b added.

### Deferred / Parking Lot
- Dashboard screens (owner's changes to spec section 4 pending): second plan.

### Confidence Assessment
- Overall: High for rules, database and import; Medium for the extractor until Task 6 reads the real DOM.
