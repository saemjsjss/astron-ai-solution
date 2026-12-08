# Switch-over day: moving Hangeul's Master's students into ASTRON

Written 2026-12-08. **You (the owner) run every step here.** Claude never edits Hangeul's portal,
never loads real data into the live ASTRON project, and does not operate ASTRON after the build.
Claude can explain any step; you press the buttons.

Hangeul's portal is only ever **viewed**. Never press Set stage, Next stage, Verify / Reject payment,
Reject passport, Transfer, Edit, Delete, Save note, or "Got it" on the reminder pop-up during these steps.

## Before the day

1. **Agreement.** You run Hangeul, so your OK counts as Hangeul's. Write one line, dated, saying ASTRON
   may store the Master's students' data in Supabase (Singapore), and keep it with the company papers.
2. **Live project.** In Supabase, create a new project for Hangeul in the Singapore region. Write down
   its address (URL). The service key stays in `tools/import/.env.local` on this PC only. Never paste it
   in chat, email, the repo or the dashboard.
3. **Staff logins.** Create each staff login and switch on 2-step codes for every staff account
   (Supabase: Authentication settings, MFA). Students get a one-time link later, never a password.
4. **Practice.** Run the import against the local database at least once (`--target local`) and check
   the printed totals match the portal.

## On the day

5. **3-student check.** Follow `tools/import/compare-full-details.md` again. If any field differs between
   the list and *Full Details*, stop and ask Claude to switch the import to Full Details pages.
6. **Evening extract.** In Chrome, open the Master's student list on the portal (view only). Run the
   extractor (`tools/import/extract-in-browser.js`) and save the result as
   `C:\ALL AI\ASTRON\private\import\masters-YYYY-MM-DD.json`. This folder is outside the repo.
7. **Live import.** In your own PowerShell window, in the repo folder:

   ```powershell
   $env:ASTRON_LIVE_CONFIRM = 'yes'
   node tools/import/run.mjs "C:\ALL AI\ASTRON\private\import\masters-YYYY-MM-DD.json" --target live
   ```

   If the checks fail, it stops and lists the problems. Nothing is loaded. A second live import is
   refused unless you also set `ASTRON_LIVE_REIMPORT=I_UNDERSTAND` and type `REIMPORT`, because it
   would overwrite staff work done in ASTRON.
8. **Totals.** Compare the printed totals with the portal: 44 students, the five stage counts, documents,
   payments and intake.
9. **Spot-check.** Open 5 students in ASTRON and compare them with the portal field by field.
10. **Review list.** Go through the printed review list. Each item is something the import would not
    guess, for example an English test it could not read or a stage that needs your decision.
11. **Delete the private file.** Delete `C:\ALL AI\ASTRON\private\import\masters-YYYY-MM-DD.json`
    once the data is in ASTRON.

## From the next morning

12. Tell staff: Master's students are handled **only in ASTRON** from today.
13. If the first week goes wrong, staff go back to the portal. Claude fixes ASTRON, then you re-import once.
