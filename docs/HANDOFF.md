# ASTRON handoff

Last updated: 2026-12-08. Read this first if you are a new agent or developer picking up ASTRON.

## 1. What ASTRON is

ASTRON is the owner's own startup (company: ASM Traders). It sells a system to **study-abroad agencies
in Dhaka that send students to Korea**: a student pipeline, a document checker, a calendar, and bots
that type the Korean visa form and check visa status. Staff always review and press submit; the bots
never submit anything.

First customer being prepared: **Hangeul Bangladesh**. The public website names Hangeul Bangladesh and
Keystone Overseas BD as users.

## 2. The repository you work in

| What | Where |
|---|---|
| **GitHub repo (private since 2026-12-08)** | https://github.com/saemjsjss/astron-ai-solution |
| Branch to work on | `main` (deployed). `old-site` keeps the previous website (commit `64b3b40`) |
| **Local checkout on the owner's PC** | `C:\ALL AI\astron-ai-solution` |
| **Live website** | https://astron-ai-solution.vercel.app (Vercel, imported from GitHub) |
| Deploys | Every push to `main` goes live on Vercel in about a minute |

**Not the repo:** `C:\ALL AI\ASTRON` is an older local copy of the same site. It is **not** a git
repository. It only holds private working files (see section 9) and the dev-server setting
`C:\ALL AI\ASTRON\.claude\launch.json`. Do not build features there.

**Never touch:** `C:\ALL AI\SHOHOG_BOT` (the separate "Jarvis" project). It is a different product.

**The repo is private and must stay private while it holds the dashboard.** The website it deploys
is public, so a push to `main` still goes live. Private repo or not, real student data and the
customer's business figures never go into it. To make the website's code public again, move the
website to its own repo first.

## 3. What is built today

Only the **sales website** exists. There is **no backend, no database and no logins yet**.

- Stack: Vite 6, React 18, Tailwind 3, lucide-react icons. Plain JavaScript (no TypeScript).
- The demo form opens WhatsApp to the business number; nothing is sent to a server.
- The document checker runs only in the visitor's browser; nothing is uploaded.
- All students, names and amounts on the site are **invented**.

Website sections, top to bottom (all in `src/`):

| Section | id | File |
|---|---|---|
| Hero, partners, Book a Demo | `#top` | `App.jsx` |
| Before / after | — | `SellSections.jsx` (`BeforeAfterSection`) |
| **Product preview** (4 tabs, see below) | `#product` | `ProductPreview.jsx`, `ExecPreview.jsx` |
| 13-step pipeline explorer | `#lifecycle` | `App.jsx` (`ThirteenStepLifecycleSection`) |
| Visa form bot + status bot animations | `#videos` | `App.jsx` (`DualVideoCinemaSection`) |
| Document checker video | `#doc-checker` | `DocumentChecker.jsx`, `DocCheckVideo.jsx`, rules in `docRules.js` |
| Agency calendar | `#calendar` | `AgencyCalendar.jsx`, rules in `calendarRules.js` |
| 27 tool videos | `#features` | `ToolVideos.jsx`, data in `tools.js` |
| Student checker demo | `#student-portal` | `App.jsx` |
| Pricing (one-time, in taka) | `#pricing` | `App.jsx` |
| FAQ, final call to action | `#faq` | `SellSections.jsx` |

**Product preview tabs** (added 8 Dec, commits `8049bdf`, `6f41a4a`):
1. **Staff home**: deadlines in the next 7 days with the students who are not ready and why, a
   "Remind the N not ready" button, consultation requests with a reply clock (red after 24 h),
   "Paid, no documents", documents waiting for staff, skipped stages, students per stage.
2. **Student file**: one invented student (Farhan Sadik) with documents, checker results, fix
   message, "Reset portal password" (one-time link, never a password), deadlines, history.
3. **Student's phone**: the student's portal, EN / বাংলা, upload again.
4. **Owner & CEO**: finance (collected, due, overdue, by consultant, by type; CEO sees totals
   only), staff list with attendance and an Add staff form, one list of universities and deadlines
   with Add university / Add deadline forms.

The sample day in the preview is fixed: **Tuesday 8 December 2026, 09:30**. All its numbers are
consistent with each other (e.g. 104 students in stages = 31+27+24+22 per consultant; finance
totals ৳4,85,000 by consultant and by type). If you change one number, check the others.

Other files:
- A LinkedIn cover for ASTRON (not in the repo) is at `C:\ALL AI\ASTRON\linkedin\`:
  `cover.html` is the source, rendered with Edge headless to `astron-linkedin-cover@2x.png`
  (3168×792) and `astron-linkedin-cover.png` (1584×396).
- `src/config.js`: business WhatsApp `8801878073889` and phone `01878073889` (public business number).
- `index.html`: page title and JSON-LD company details. `public/llms.txt`, `public/robots.txt`.
- `docs/PLAN.md`: first product plan (2 Dec). `docs/BUILD_PLAN.md`: the full build plan (below).

## 4. Run, test, deploy

```powershell
cd "C:\ALL AI\astron-ai-solution"
npm ci
npm run dev                                   # http://localhost:5173
npm run build                                 # must pass before pushing
node --test tests/docRules.test.mjs tests/calendar.test.mjs   # 12 tests, all must pass
```

`node --test tests/` does not find the files on this Windows PC; name them as above.

The Claude desktop preview uses the config "astron-repo" in `C:\ALL AI\ASTRON\.claude\launch.json`,
which runs this repo on port **5174** with `--host` (so other PCs on the office network can open
it at this PC's network address, port 5174, while this PC runs it).

Deploy = push to `main`. Check the live site afterwards (the JS bundle name changes when it is live).

Commits so far were made as `saemjsjss` with the GitHub no-reply email:
`git -c user.name=saemjsjss -c user.email=131253259+saemjsjss@users.noreply.github.com commit ...`
End commit messages with the co-author line your tool requires.

### Commit guard

Run this once after cloning, in the repo folder:

```powershell
git config core.hooksPath .githooks
```

The pre-commit guard (`scripts/guard-real-data.mjs`) blocks commits that look like real student data:
phone numbers, passport numbers, email addresses, and any file from `import-output/` or `private/`.
It prints the file and line. Replace the value with an invented one. Never bypass it with `--no-verify`.

## 5. History (newest first)

| Commit | Who | What |
|---|---|---|
| `6f41a4a` | saemjsjss | Owner & CEO tab in the product preview |
| `8049bdf` | saemjsjss | Product preview section (staff home, student file, student's phone) |
| `84bb375` | saemjsjss | `docs/BUILD_PLAN.md` (public-safe copy) |
| `1fee3cf` | "Your Name" | Hid the Full System price, removed the try-it-yourself checker, added `docs/PLAN.md` |
| `4f28eaa` | "Your Name" | One-time pricing, partners, company details, crawler metadata |
| `344cb44` | saemjsjss | Replaced the old site with the agency sales page |

The two "Your Name" commits were made by someone else working on the repo; keep their changes.

## 6. Decisions already made by the owner

- **Backend: Supabase cloud now** (Singapore region, one project per agency). **Later, each agency
  moves to its own private server** (self-hosted Supabase). Build so that move needs no rewrite:
  every table, rule and bucket as migration files in git; only Postgres, Auth, Storage and Edge
  Functions; addresses and keys in settings, never in code. See `docs/BUILD_PLAN.md` sections 1 and 10.
- **ASTRON-Setup.exe** installs only the staff-PC side: the ASTRON Agent (tray) and the bots. Staff
  and students use the web app in a browser.
- **Roles:** Owner, CEO (totals only), Consultant (never "counselor"), plus Accounts in the preview.
- **Students never get a password from staff.** They set it through a one-time link.
- **Stages are set by each agency.** Hangeul's are: Application Received, Payment Verified,
  Documents Under Review, Documents Verified, University Applied, Admission & Tuition, VIN
  Application, Embassy Submission, Visa Result, Admitted / Completed (+ side states Payment
  Rejected, Documents Requested, Accepted).
- Pricing on the site: Visa Bots from ৳80,000 to ৳1,20,000 one-time; Full System negotiable.
- The bots stay unchanged in version 1: the Agent writes the Excel files they already read.

## 7. What to do next (in order)

1. **Mockups for Hangeul** (private canvas, see the private handoff): all four screens are built,
   including Owner & CEO (added 8 Dec). Next: the owner clicks through them with Hangeul.
2. Get answers from Hangeul's owner (section 8), then fill them into the mockups and the plan.
3. Build the backend, following `docs/BUILD_PLAN.md` section 7 "Order of work": Supabase project,
   tables + RLS with tests, logins, student portal, staff dashboard, import, Agent + Setup.exe,
   two-week pilot.
4. Website wording: the site still says "runs on your own server" and "your data never leaves".
   With Supabase cloud that is not true yet; change it before selling (BUILD_PLAN section 1).

## 8. Open questions only the customer can answer

Document checklist per program (and bank certificate age limit); fees, amounts and instalments;
what happens in Admission & Tuition (COA, SWIFT, DHL) and how long; VIN, embassy, visa and travel
dates per intake; whether visa results are recorded; WhatsApp message wording and greeting; who
sees which students and how many branches; university entry rules (GPA, IELTS/TOPIK); what "DHL to
send" carries; who owns the old portal's code and data (for the import).

## 9. Private material (never push to this repo)

Some files contain the customer's real business figures. They live only on the owner's PC, in
`C:\ALL AI\ASTRON\private\` and `C:\ALL AI\ASTRON\from-jarvis\`, with a private handoff at
`C:\ALL AI\ASTRON\private\HANDOFF_PRIVATE.md`. Read it there; do not copy its numbers, the customer's
admin-portal address or anything from `from-jarvis` into this repo, the website or any public page.

## 10. Rules for whoever continues

- Keep replies to the owner in simple English, no jargon.
- Never invent claims on the website: invented students and sample numbers must be labelled.
- Never put real student data anywhere public. Treat the owner's personal details as private; the
  business number above is the only contact on the site.
- Do not edit `C:\ALL AI\SHOHOG_BOT`. Jarvis may only **read** the customer's portal.
- Never run the real visa tools (`C:\ALL AI\VISAGOKR AI`, `C:\ALL AI\visa_checker`) on real students,
  log in anywhere, or submit anything.
- Ask the owner before deploying anything new outside the website, creating accounts, or sending
  anything off the PC.
- Before every push: build passes, the 12 tests pass, and check the page on a phone-sized screen
  (375 px) and a laptop (1280 px) for sideways scrolling.

## 11. Dashboard foundation (branch `feature/masters-dashboard`, 2026-12-08)

The first working part of the product, for Hangeul's Master's students. Design:
`.internal/specs/2026-12-08-masters-dashboard-design.md`. Plan: `.internal/plans/2026-12-08-masters-dashboard.md`.

| Part | Where | Test |
|---|---|---|
| Stage rules (10 stages, flags, Hangeul mapping, evidence check, one stage at a time with proof) | `shared/stages.js` | `node --test shared/tests/stages.test.mjs` |
| Same stage order enforced in the database | `supabase/migrations/20261208000004_stage_order.sql` | in the database tests |
| Database: tables, access rules, CEO totals, view log | `supabase/migrations/` | `npm --prefix tools exec -- supabase test db` (19 tests) |
| Import: labels, read-only extractor, validator, transform, loader | `tools/import/` | `node --test tools/import/tests/readonly.test.mjs tools/import/tests/validate.test.mjs tools/import/tests/transform.test.mjs` |
| Owner's switch-over steps | `docs/SWITCH_OVER.md` | — |

- Local database: start Docker Desktop, then `npm --prefix tools exec -- supabase start` and
  `npm --prefix tools exec -- supabase db reset` (loads invented students only).
- The website's `package.json` never changes; dashboard tools have their own `tools/package.json`.
- **Claude never edits Hangeul's portal** (view pages only) and **does not operate ASTRON after the
  build**: it tells the owner what to do and the owner does it. Claude never loads real data into the
  live project; `--target live` needs `ASTRON_LIVE_CONFIRM=yes`, set by the owner.
- The owner runs Hangeul, so their OK covers copying Hangeul's data. Real data still never goes into the
  repo, chat, mockups or anything public; it lives only in `C:\ALL AI\ASTRON\private\import\` and the
  private Supabase project.
- **No stage is ever skipped** (owner's rule): a new student starts at Lead by uploading passport and
  payment receipt, then moves one stage at a time, only with that stage's proof. No masking: every field
  is shown in full, as Hangeul's portal shows it.
- Imported payments are recorded as verified by two Accounts staff, set in `PAYMENT_VERIFIERS`
  (private `.env.local`): the first 10 in ASTRON's order (earliest stage first) by the first name, the rest by the second.
- **ASTRON's own stages, from proof (owner, 2026-12-08):** the import does not copy Hangeul's stage. It walks each
  student from Lead, one stage at a time, and stops at the first stage whose proof is missing
  (`deriveStage` in `shared/stages.js`). Hangeul's stage stays in `students.hangeul_record`; where Hangeul is
  further than the proof, the student gets the flag *Stage skipped, needs review* with the reason.
- **Real data path:** the owner downloads the portal's *Export* CSV and saves the Master's list page (Ctrl+S)
  into `C:\ALL AI\ASTRON\private\import\`; `node tools/import/from-export.mjs <page.html> <export.csv> <out.json>`
  combines them; `run.mjs` validates and loads. Field names were read view-only from the live page.
- **Dashboard** (`dashboard/`, its own package): login, Home (students per stage, flags, payment verifiers,
  latest moves), Students (search and filters), Student file (Now with the next-stage move, Details,
  Documents, Applications, Payments, Visa, History, Notes, Hangeul record). Local run:
  `node tools/dev/local-owner.mjs` (creates the local agency, checklists and an owner login written to
  `C:\ALL AI\ASTRON\private\local-login.txt`), then `npm --prefix dashboard run dev` → http://localhost:5180.
- **Runs on this PC only (owner, 2026-12-09):** local Supabase in Docker, no cloud. `C:\ALL AI\ASTRON\Start ASTRON.cmd`
  starts Docker, the database and the dashboard. Each student starts at Hangeul's latest stage with a history from
  Lead; documents are one row each from the portal, and their files sit in the private `student-files` bucket.
- **Student portal** (same app; a student login sees only `Portal.jsx`): stage, what to do now, documents with upload,
  payment, visa, universities, English / বাংলা. Staff make a one-time link in the student file (function
  `supabase/functions/portal-invite`); the student chooses their own password. A student can only read their own
  file and hand in a not-yet-approved document (`student_submit_document`); tests in `supabase/tests/portal.test.sql`.
  Because everything is local, the link and portal open only on this PC until ASTRON is reachable on the network.
- **Office network (owner, 2026-12-09):** phones and PCs on the office network open `http://<this PC's address>:5180`
  (shown by the launcher). Windows Firewall rules on this PC: "ASTRON - block database ports" (54321-54329 inbound)
  and "ASTRON - dashboard (office network only)" (5180 from the local subnet). The app forwards `/sb/*` to the local
  database and refuses admin-level keys and database-admin routes (`dashboard/vite.config.js`). The signing secret
  and the office address live only in `supabase/.env` (gitignored); the launcher refreshes the address.
- Still open: required document list for Master's, staff logins for
  consultants and accounts, 8 passport copies.
