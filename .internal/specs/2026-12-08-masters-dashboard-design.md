# ASTRON dashboard for Hangeul's Master's students: design

Date: 2026-12-08 · Status: approved in brainstorming, waiting for spec review
Repo: `saemjsjss/astron-ai-solution` (private since 2026-12-08)

## 1. Goal

Build ASTRON's first working dashboard for one real customer group: **Hangeul Bangladesh's 44 Master's
students (MARCH 2027 intake)**. It holds the same data Hangeul's admin portal holds for them today and
follows the same work, but in ASTRON's standard: clear stages with proof, a checklist of the real work
inside each stage, flags for problems, and a clean, structured data model.

When this group works end to end, the same build is repeated for KLP, EAP and Bachelor's.

### Out of scope for this build
- Other programs (KLP, EAP, Bachelor's), partners/B2B, the university portal, staff and leave, tasks,
  AI assistant and website content from Hangeul's portal.
- Uploaded files (passport scans, receipts): they stay in Hangeul's portal, linked, until Hangeul agrees
  to move them.
- The visa bots and ASTRON-Setup.exe (see `docs/BUILD_PLAN.md`).

## 2. What Hangeul's portal shows today (read 2026-12-08, totals only)

Read read-only from `hangeul.com.bd/admin/students.php` filtered to Master's Degree, in the owner's
signed-in Chrome. No action button was pressed.

- 44 students, all MASTER'S DEGREE · MARCH 2027, all payment **Verified**.
- Stages: Admission & Tuition 24 · Payment Verified 8 · University Applied 7 · Documents Under Review 3 ·
  Documents Verified 2.
- Documents column: 32 partly uploaded (a %), 8 "All Missing", 3 with rejected documents, 1 resubmitted.
- University column: the student's chosen university plus each application marked *Applied* or
  *Accepted* (a student can be accepted somewhere other than their first choice).
- Student detail panel fields (about 35): name and surname, date of birth, gender, mobile, email,
  guardian WhatsApp, district, address, father, mother; SSC (year, GPA, group, school), HSC (year, GPA,
  group, college); study status; bachelor's university, subject, degree, CGPA; program, chosen
  university, intake, field; Korean level; IELTS/TOEFL; applied to Korea before; visa rejection history;
  sponsor (relation, occupation); how they found Hangeul; consultant; passport (view, download); receipt;
  stage timeline; notes.
- Portal filters: search, payment status (Verified, Pending, Rejected), university, program, stage, VIN
  (Yes, No, Not Confirmed), VIN status (Not Started, Applied, Submitted, Under Review, Issued, Rejected,
  Not Required), visa (Pending, Under Review, Approved, Rejected), consultant (10), intake, pending
  issues, date range.
- Portal stage values: Application Received, Payment Verified, Documents Under Review, Documents
  Verified, University Applied, Admission & Tuition, VIN Application, Embassy Submission, Visa Result,
  Admitted / Completed; side values Payment Rejected, Documents Requested, Problems / needs action,
  Stage set by staff, Stage review needed.
- Portal actions per student (never used by ASTRON's import): Reject passport, Verify / reject payment,
  Set stage, Next stage, Save note, Transfer intake, Edit info, Edit progress, Delete.

## 3. Stages (approved)

Ten stages in four phases. Each stage has one rule for **done**; ASTRON's work steps are a checklist
inside the stage.

| # | Phase | Stage | Done when | Checklist inside |
|---|---|---|---|---|
| 1 | Enquiry | Lead | the consultant has spoken to them and written a remark | reply within 24 h; eligibility check |
| 2 | Enquiry | Enrolled | staff verified the payment | payment form, passport, picture, receipt |
| 3 | Student file | Documents | every required document is approved (moves on by itself) | one line per required document, each with status and reason |
| 4 | Student file | File ready | (checkpoint) a person confirms the complete file | — |
| 5 | Admission | Applied | at least one application is accepted | one line per application: applied / accepted / rejected |
| 6 | Admission | Offer & tuition | tuition confirmed and admission letter received | COA, invoice, tuition paid, SWIFT copy, SWIFT renamed, originals sent by DHL, admission letter |
| 7 | Visa & departure | VIN | VIN issued | VIN applied, VIN issued |
| 8 | Visa & departure | Visa filed | embassy or e-Visa submission made | documents for embassy, submission date |
| 9 | Visa & departure | Visa decided | result recorded as **granted** or **refused** | refused opens re-apply or refund |
| 10 | Visa & departure | Departure | every item ticked → **Completed** | air ticket (student pays airline), pre-departure briefing, service charge |

**Flags** sit next to the stage and never replace it: Needs action · Waiting on student · Stage skipped,
needs review · Payment rejected · Moved to next intake · Withdrawn / refunded.

**Moving stages:** staff can move a student forward; ASTRON asks for the stage's proof. A move that skips
a stage or lacks its proof is allowed but raises *Stage skipped, needs review* until a person fills it in.
Documents → File ready happens by itself when all required documents are approved.

**Import mapping from Hangeul (Master's group):**

| Hangeul stage | Students | ASTRON stage |
|---|---|---|
| Payment Verified | 8 | 3 Documents (not started; all 8 show "All Missing") |
| Documents Under Review | 3 | 3 Documents |
| Documents Verified | 2 | 4 File ready |
| University Applied | 7 | 5 Applied |
| Admission & Tuition | 24 | 6 Offer & tuition |

For other programs later: Application Received → 2 Enrolled (payment pending); Documents Requested →
3 Documents + flag Waiting on student; Accepted → 6 Offer & tuition; VIN Application → 7; Embassy
Submission → 8; Visa Result → 9; Payment Rejected → flag; **Admitted / Completed → ask Hangeul** what it
means (university acceptance or departure) before mapping.

## 4. Screens

> **Owner's note (2026-12-08): changes to this section are coming.** Build the database, stage rules and
> import first; build these screens after the owner's changes are written in here.

1. **Master's home:** students per stage, open flags, university deadlines in the next 7 days with who
   is not ready, requests waiting, documents waiting for review (the approved mockup's layout).
2. **Student list:** every Hangeul filter (section 2) plus ASTRON's flag and next-deadline filters.
   Columns: student; chosen university with applications marked applied/accepted; stage as a 10-step
   bar; documents (approved of required, rejected count); payment; consultant; next deadline.
3. **Student file:** top: name, program, intake, chosen university, consultant, stage bar, flags. Tabs:
   *Now* (current stage checklist) · *Details* (all fields from section 2, grouped) · *Documents* ·
   *Applications* · *Payments* · *Visa* (VIN, embassy, result) · *History* (who did what, when) ·
   *Notes*. Actions: move stage (asks for proof), add note, move to another intake, view/download
   passport and receipt (links to Hangeul's portal until files move).

**Who sees what:** consultant: own students only; owner: everything; CEO: totals only (no names).

## 5. Data model (Supabase Postgres)

All tables have `id`, `created_at`, `updated_at`, `agency_id`, `branch_id`; Row Level Security on every
table; every table, rule and bucket is a migration file in git (`supabase/migrations`).

- `staff` (user, name, role: owner | ceo | consultant | accounts)
- `students` (source ids: `hangeul_student_id`; program; intake; chosen university; consultant; stage;
  all profile fields from section 2 as typed columns; English test **type + score** separately; Korean
  level from a list)
- `stages` (the 10 stages with order, phase, done-rule key) and `stage_checklist_items` (per stage)
- `student_checklist` (per student, per checklist item: done, by, at, proof link)
- `stage_events` (from, to, by, at, reason, `skipped`, `proof_missing`)
- `flags` (student, kind, opened/closed, by, note)
- `documents` (student, type, status, reason, portal link)
- `universities` (one list with aliases) and `applications` (student, university, status, dates)
- `payments` (student, type, amount, method, verified by/at)
- `visa_cases` (VIN status, embassy date, result granted/refused/pending)
- `notes`, `activity_log` (trigger-written)
- `import_runs` (when, source page, counts, checks passed)

## 6. Import (approved)

1. Read the Master's list page once in the owner's signed-in Chrome (it already holds each student's
   detail panel). View pages only; never an action button or link.
2. Save the result to `C:\ALL AI\ASTRON\private\import\` (outside the repo). The repo's `.gitignore`
   also ignores any `import-output/` folder.
3. Validate before loading: exactly 44 students and every total in section 2 matches; otherwise stop.
4. Translate: stage mapping (section 3); free text to lists (test type/score, university aliases);
   anything that does not map is listed for a person, never guessed.
5. Load into Hangeul's **private** Supabase project with RLS on; the service key lives only in a local
   env file on this PC.
6. Re-runnable until switch-over: matched on `hangeul_student_id`, updates instead of duplicating. After
   switch-over ASTRON is the master copy.

**Before any real data is loaded:** Hangeul's written OK to copy its students' data. Until then all
building and testing uses invented students. Real names never go into screenshots, mockups, the website
or the repo.

## 7. Repo layout (private repo, updated 2026-12-08)

- `/` the public sales website (unchanged; still deploys to Vercel).
- `dashboard/` the dashboard app (Vite, React, Tailwind, Supabase JS), reusing the website's colour
  tokens (`src/index.css`, `tailwind.config.js`).
- `supabase/` migrations, seed with invented students, RLS tests.
- `tools/import/` the reader, validator, mapper and loader, with tests on an invented copy of the page.

## 8. Tests that must pass

- A consultant cannot read or change another consultant's student; a student cannot see another
  student; the CEO view returns no personal fields.
- Stage rules: Documents → File ready only when all required documents are approved; a skipped stage
  always raises the flag; done rules for all 10 stages.
- Import: 44 in = 44 loaded; every section 2 total matches; no unmapped value passes silently; a re-run
  creates no duplicates.
- Screens: no sideways scrolling at 375 px and 1280 px; every control reachable by keyboard.
- Hallmark sweep (`sloplint`) clean on the dashboard.

## 9. Open questions

- Owner: the screen changes for section 4.
- Hangeul: written OK to copy the data; what "Admitted / Completed" means; the required document list
  for Master's; whether and when to move uploaded files.
