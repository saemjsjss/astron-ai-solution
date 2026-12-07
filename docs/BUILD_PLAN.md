# ASTRON build plan: backend, database and ASTRON-Setup.exe

Written 2026-12-07. First customer: Hangeul Bangladesh. Builds on `docs/PLAN.md` and changes one
decision there: the database becomes **Supabase** (Postgres) instead of SQLite inside one exe.
Nothing here is built yet.

**Decision (owner, 2026-12-08): Supabase cloud for now; later each agency moves to its own private
server.** Everything is built so that move needs no rewrite (section 10).

## 1. The big picture

ASTRON has three parts:

| Part | What it is | Where it runs |
|---|---|---|
| **Database + backend** | Supabase project: Postgres tables, logins, file storage, small server functions | Supabase cloud, Singapore region (closest to Dhaka). One project per agency, so Hangeul's data is never mixed with another agency's |
| **Web app** | One React app (same tools as this website) with two faces: the **staff dashboard** and the **student portal** (phone-first, Bangla + English) | Vercel, on an address such as `portal.<agency-domain>` |
| **ASTRON-Setup.exe** | Installer for the agency's staff PCs: the **ASTRON Agent** (tray icon) plus the visa form bot, visa status bot and SWIFT renamer | Each Windows staff PC |

```
 Students (phone)          Staff (browser)              Staff PC
      |                          |                          |
      v                          v                          v
 Student portal  ----->   Staff dashboard            ASTRON Agent (tray)
      \                         |                    runs fill_visa.exe,
       \________________________|                    visa_checker, renamer
                                v                          |
                     Supabase (Singapore)  <---------------+
                     Postgres + Auth + Storage + Functions
```

### Why Supabase changes the Setup.exe
Supabase cannot be packed inside a Windows installer (self-hosting it needs Docker and about ten
services). So the database lives in the cloud and **ASTRON-Setup.exe only installs the staff-PC
side**: the Agent and the bots. Staff and students use the web app in a browser; nothing to install
for them.

### What this means for the sales page (must change before selling)
The website says "runs on your own server" and "your data never leaves". With Supabase cloud that is
no longer true. New honest wording: "Your agency gets its own private database, not shared with any
other agency. Daily backups. You can download a full copy any time." If an agency insists on its own
server later, the same database design can move to self-hosted Supabase on a VPS.

## 2. Before writing code: decide with Hangeul

1. **Hangeul already has its own admin portal** with students, payments,
   consultation requests, calendar, attendance and leave. Choose one:
   - **A. ASTRON replaces it** (recommended for a clean product): one-time import of current
     students, then staff work only in ASTRON.
   - **B. ASTRON sits next to it**: double typing for staff. Not recommended.
   Who owns the code and data of that portal decides how the import is done; the import uses an
   export from the portal's owner.
2. **Written agreement**: what ASTRON stores (passports, bank papers), where (Supabase Singapore),
   who can see it, what happens when the contract ends (full export, then delete).
3. **Real rules from Hangeul's office**: the document checklist for each step, the date limits
   (e.g. bank certificate within 30 days), and the calendar timing.
4. **Domain**: which address students and staff open.

## 3. Database design (Postgres on Supabase)

Every table has `id uuid`, `created_at`, `updated_at`, `branch_id` (for multi-branch later).
Row Level Security is switched **on for every table**.

| Table | Holds |
|---|---|
| `branches` | Office branches (Hangeul starts with one) |
| `staff` | One row per staff login: `user_id` → `auth.users`, name, phone, role (`owner`, `ceo`, `consultant`), active |
| `consultation_requests` | Leads: source (WhatsApp, Facebook, 096, portal), name, phone, consultant, `received_at`, `first_remark_at`, status (`new`, …), remark. **Waiting** = status new and no remark; the reply clock is `now − received_at` |
| `stages` | The agency's own stage list, **set by the owner**, in order. Example: Application Received, Payment Verified, Documents Under Review, Documents Verified, University Applied, Admission & Tuition, VIN Application, Embassy Submission, Visa Result, Admitted / Completed, plus side states (Payment Rejected, Documents Requested, Accepted). Each stage lists the **proof** it needs (e.g. Admission & Tuition needs a COA; VIN Application needs a VIN) |
| `students` | From payment onward: `user_id` (student's own login, nullable), consultant, program (KLP, EAP, Bachelor's, Master's, PhD), intake (DECEMBER / MARCH / JUNE / SEPTEMBER + year), `stage_id`, `payment_verified_at`, `payment_verified_by`, passport no. Structured profile fields: study status, **English test type** (IELTS, TOPIK, CEFR, MOI, none) **+ score** as separate fields, Korean level (pick list), passport status, bank certificate status + **`bank_certificate_follow_up`** date, visa rejection history |
| `stage_events` | Every stage move: student, from, to, by, at, reason. A trigger fills `skipped` (stages jumped) and `proof_missing` (the stage's proof not on file); both show on the home screen until a person fixes them |
| `document_types` | The checklist per program and stage, **set by the owner**: name, required, allowed file types, max age in days, name must match passport |
| `documents` | Each uploaded file: student, type, storage path, check result (JSON from the rules), status (`checking`, `failed`, `waiting_staff`, `approved`, `rejected`), **reason** in plain words, checked_by. When every required document is approved, the student moves to Documents Verified by itself |
| `universities` | **One list** with an `aliases` field (differently typed names map here, so each university appears once), plus the agency's rules (GPA, test score) |
| `deadlines` | University dates from the calendar: university, program, intake, type (`application_period`, `dhl_to_send`, `other`), start, end, time. An agency's existing calendar jobs import straight into this |
| `deadline_students` | Which students each deadline affects. **Ready / not ready is worked out**, not typed: not ready = a required document missing, failed or waiting for staff |
| `applications` | Student, university, program, intake, status, result |
| `payments` | Fees and instalments: type, amount, due date, method (cash, bKash, bank), verified_by, receipt file. Amounts and instalments: [ASK HANGEUL] |
| `shipments` | DHL: tracking no., what was sent, date |
| `swift_slips` | Original file, renamed file (`NAME_PASSPORT.pdf`), bank |
| `visa_cases` | VIN, e-Visa, embassy date, **result (`granted`, `refused`, `pending`)**, last checked, result PDF path. Gives the success rate per university and per consultant |
| `reminders` | Every WhatsApp reminder: student, why (no documents, failed document, deadline), sent_at, by (person or automatic). How often: set by the owner |
| `tasks` | Work given to staff: who, what, due, done |
| `bot_jobs` | Work for the ASTRON Agent: type (`visa_form`, `visa_status`, `swift_rename`), student list, status, result file, PC that ran it |
| `activity_log` | Who changed what and when. Written by a database trigger, so it cannot be skipped |
| `settings` | Agency name, logo, calendar timing, message templates |

### Who can see what (Row Level Security)
- The role is stored in the login's **app metadata** (set only by the server), never in data the
  user can edit.
- **Owner**: everything in the agency.
- **Consultant**: consultation requests and students where `consultant_id` is them; the owner can
  switch a consultant to "see all". (Which students each role sees at Hangeul: [ASK HANGEUL].)
- **Student**: only their own `students` row, their own documents and their own checklist. They can
  upload; they cannot approve, delete or see staff notes.
- **CEO view**: totals only, through a database view with no personal fields.
- Every column used in these rules gets an index (`consultant_id`, `user_id`, `student_id`,
  `branch_id`).

### Files (Supabase Storage)
- One **private** bucket `documents`, path `student_id/document_id.ext`.
- Allowed types: PDF, JPG, PNG; size limit 10 MB per file.
- Students may upload only into their own folder; staff open files through short-lived signed
  links. No file is ever public.

## 4. Logins

| Who | How they log in | Who creates it |
|---|---|---|
| Owner | Email + password, 2-step code (MFA) on | Set up in the setup wizard |
| Consultant | Email or phone + password | Owner, from the dashboard |
| Student | Phone + password | The account is made when the consultant verifies the payment. The student sets their own password through a **one-time link** sent on WhatsApp (works once, 24 hours). Staff never see a password; "Reset portal password" sends a new link |

Account creation and password resets run in a **server function** (Supabase Edge Function) that
holds the secret admin key. That key never goes into the web app or the Setup.exe.
Test phone + password login early: it must work without sending SMS.

## 5. The web app

**Staff dashboard** (screens, in build order):
The screens follow the mockups (canvas "ASTRON mockups", page Screens).

1. **Home: who is not ready for which deadline.** In this order:
   - every deadline in the next 7 days with its ready / not-ready students and the reason, and a
     "Remind the N not ready" button (a weekend deadline says "finish by Thursday");
   - consultation requests waiting, with a reply clock that turns red after 24 hours;
   - **Paid, no documents**, sorted by the nearest deadline, with days since payment and reminders sent;
   - documents waiting for staff, each with the deadline it is needed for;
   - **skipped stages to check** (from `stage_events`);
   - students in each stage.
2. Stage board: every student and their stage; filter by consultant, intake, program, university.
3. Student file: deadlines for this student, documents with check result and reason, structured
   details, payment, university, visa result, and "who did what" from `activity_log`.
4. Consultation requests with the reply clock.
5. Deadlines / calendar (month view + Google Calendar download, already written in
   `src/calendarRules.js`).
6. Bots: send students to the visa form bot or status bot; see results.
7. Settings (owner only): staff, stages and their proof, checklist per program, reminder timing,
   message templates, backup download.
8. **Owner reports**: time from payment to first document, reply time per consultant, visa success
   rate per university and per consultant.

**Student portal** (phone-first, Bangla + English):
- My next deadline, in hours, at the top.
- My checklist: what is missing, what failed and why, what is approved.
- Upload: the Document Checker rules (`src/docRules.js`) run on the phone **before** upload and
  show the fix message at once. The result is saved with the file; staff still make the final
  approval.
- My stage (e.g. "Stage 3 of 10: Documents Under Review").
- A button to WhatsApp my consultant.

## 6. ASTRON-Setup.exe (staff PCs)

What it installs:
- **ASTRON Agent**: a small tray program. Staff sign in once with their ASTRON login.
- **The bots**: `fill_visa.exe` (already a single exe), the visa status checker (today a Python
  script: package it as an exe the same way), the SWIFT renamer.
- Start-menu shortcut that opens the dashboard in the browser.

How a bot job runs (version 1, **no change to the bots**):
1. Staff choose students in the dashboard and press "Fill visa forms" → a row in `bot_jobs`.
2. The Agent on that PC picks the job, writes the exact Excel file and photo folder the bot already
   reads (`KoreaVisa_Students_Template.xlsx`, `students.xlsx`), and starts the bot.
3. The bot runs as today; staff still pick the embassy, solve the CAPTCHA and press submit.
4. The Agent reads the bot's result files (Excel report, change log, PDFs) and uploads them to the
   student's file and `visa_cases`.

Installer details: Inno Setup; installs to `C:\Program Files\ASTRON`, working files in
`C:\ASTRON\work`; updates itself from GitHub Releases; signed with a code-signing certificate so
Windows does not warn (buy one before the first sale).

## 7. Order of work

| # | Step | Done when |
|---|---|---|
| 0 | Decisions in section 2 with Hangeul; update the website wording | Written down and signed |
| 1 | Clickable mockups: staff home, student file, student portal (built 8 Dec) | Hangeul's owner approves them and answers the [ASK HANGEUL] questions |
| 2 | Supabase project (dev + production), tables, RLS, storage, migrations in git (`supabase/migrations`) | Tests prove a consultant cannot see another consultant's student and a student cannot see another student |
| 3 | Logins + account-creation function + one-time password links | Owner creates a consultant; verifying a payment creates the student; the student sets a password from the link on a phone |
| 4 | Student portal: next deadline, checklist, upload with checker, stage | A test student uploads all documents, gets correct fix messages, and moves to Documents Verified by itself |
| 5 | Staff dashboard screens 1–5, 7 and 8 | One invented student goes through every stage; a skipped stage shows on the home screen |
| 6 | Import Hangeul's current students, **cleaning as we go**: free-text test scores split into type + score, university spellings mapped to the one list, stage history kept, calendar jobs into `deadlines` | Counts per stage, program and intake match the old portal; every university and test value maps; owner checks 10 students by hand |
| 7 | ASTRON Agent + Setup.exe + bot bridge (screen 6) | Visa form bot and status bot run from the dashboard on a staff PC |
| 8 | Pilot at Hangeul: one consultant, one intake, two weeks | Staff use it daily; problems list is empty or agreed; the section 11 numbers are measured before and after |
| 9 | Full use at Hangeul, then sell to the next agency (new Supabase project + same Setup.exe) | |

Version 1 covers the pipeline, documents, portal, calendar and visa bots. The other website tools
(096 calls, WhatsApp inbox, AI chat and voice, bKash links, Meta ads, KPIs) connect later, one at a
time.

## 8. Safety checklist (every release)

- RLS on for every table; no rule that lets everyone read (`USING (true)`).
- The admin (service-role) key only in server functions, never in the web app or Setup.exe.
- Role checks use the server-set app metadata, never user-editable data.
- Storage bucket private, with file-type and size limits.
- Owner and staff accounts use 2-step login.
- Daily backups on (paid plan) plus a monthly full export kept by the owner.
- `supabase db lint` and the RLS tests pass before every deploy.

## 9. Running costs to check before quoting Hangeul

- Supabase paid plan per agency (free projects pause when idle and have no daily backups).
- Vercel (free tier may be enough for one agency).
- Code-signing certificate (yearly).
- Domain.
Check current prices before putting them in a quote.

## 10. Later: moving an agency to its own private server

The goal: the same ASTRON, but the database and files sit on a server the agency owns (a rented
VPS in the agency's name, or an office machine). Supabase can be self-hosted with Docker, so the
code stays the same; only the address and keys change.

### Rules from day one, so the move stays easy
- Every table, rule (RLS), trigger and bucket setting is a **migration file in git**
  (`supabase/migrations`). Nothing is clicked together in the Supabase website only.
- Use only Postgres, Auth, Storage and Edge Functions, which the self-hosted version also has.
  Avoid cloud-only extras (for example paid add-ons or features marked "platform only").
- The web app and the Agent read the database address and public key from settings, never
  written into the code. Moving = changing those settings.
- Files are reached only through Supabase Storage, never by a cloud-only link format.
- Keep a tested **export script**: full database dump + all files, and a matching import script.
  Run it every month as the backup check; the same scripts do the move.

### The move itself
1. Rent the server in the agency's name (or prepare the office machine); install Docker and
   self-hosted Supabase; HTTPS address such as `db.<agency-domain>`.
2. Run all migrations on the new server.
3. Evening cut-over: stop changes, export from cloud, import to the private server, copy files.
4. Point the web app and every Agent to the new address (one setting; the Agent updates itself).
5. Check: counts match, the owner opens 10 students, a student logs in, one bot job runs.
6. Keep the cloud project read-only for two weeks, then delete it with the agency's written OK.

### What changes for the agency
- They (or we, under the support contract) look after the server: updates, disk space, backups.
- Students must log in again only if passwords cannot be carried over; test this in the
  trial move.
- Then the website wording "your data stays on your own server" becomes true for that agency.

Do a **practice move** with test data before the first real one.

## 11. Problems we plan for, and how we measure them

Seen while preparing the first customer's pilot. The customer's exact figures stay private with
them and are not in this repository.

| Problem at many agencies | What ASTRON does | Number to watch in the pilot |
|---|---|---|
| Many students pay but upload no documents for weeks | "Paid, no documents" list sorted by nearest deadline; WhatsApp reminders; phone checklist | Share of paid students with no documents; days from payment to first document |
| University deadlines sit in a calendar, not linked to students | `deadlines` + `deadline_students`: every deadline shows who is not ready and why; one-button reminder | Students not ready on the morning of a deadline |
| The student list says a document was rejected, but not which or why | Per-document status and plain reason; fix message on the student's phone | Days from a failed document to a passing one |
| Stages get skipped (e.g. University Applied straight to Admitted / Completed) | Stages move with proof; `stage_events` flags skipped stages and missing proof | Open "skipped stage" flags |
| Consultation requests wait more than a day for a first reply | Reply clock, red after 24 h, on the home screen | Requests waiting over 24 h; reply time per consultant |
| Test scores and university names are typed many different ways | Pick lists; one university list with aliases; cleaned on import | Unmapped values after import (target: 0) |
| Whether a visa was granted or refused is not kept in the student list | `visa_cases.result` | Visa success rate per university and per consultant |
| Bank certificates marked "will arrange" are not followed up | Follow-up date counted back from the deadline, with reminders | Bank certificates still "will arrange" 30 days before a deadline |

Still needed from the customer before the data model is final: the document checklist per program,
fees and instalments, what happens in Admission & Tuition, visa dates, message wording and greeting,
who sees which students, and university entry rules.
