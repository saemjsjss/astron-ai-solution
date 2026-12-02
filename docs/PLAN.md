# ASTRON product plan

Decisions made 2026-12-02. The sales page in this repo stays as it is; the product is built alongside it.

## Decisions

| Area | Decision |
|---|---|
| Backend + database | Node.js + SQLite, compiled into one `astron-server.exe`. Serves the staff dashboard, the student portal and the API. Documents stored on disk under the data folder. Backup = copy the data folder. |
| Roles | Owner (everything, settings, money, staff, activity log) · Counselor (own students; owner can switch to all) · Student (own file only). Every record carries a hidden `branch` field for later multi-branch. Every change is logged with who and when. |
| Staff login | Email or phone + password. Owner resets. |
| Student login | Counselor creates the student; the system generates a password; the counselor sends the ready WhatsApp message. One-click reset. (Magic link / SMS OTP can be added later.) |
| Dashboard | Start from the dashboard the owner is already building; reuse what fits, build the rest. Student file page and phone-first student portal (Bangla + English) in all cases. Clickable mockups before code. |
| Installer | `ASTRON-Setup.exe` (Inno Setup): installs as a Windows service, data in `C:\ASTRON\data`, browser setup wizard on first run, code-signed. Auto-update from GitHub Releases via an Update button or nightly check; database migrates itself. Bots ship inside the same installer. |
| Where it runs | Same binary for an office PC (Cloudflare Tunnel gives students an HTTPS address) or a rented VPS in the agency's name. Chosen in the setup wizard. Bots always run on staff PCs. |
| Bots connection | v1: dashboard exports the exact Excel + folder the bots already read and imports their result files. No bot changes. v2: tray "ASTRON Agent" on staff PCs that takes jobs from the server. |

## Order of work

1. Mockups of the three screens (staff home, student file, student portal) → owner approves.
2. Server: data model, SQLite, auth, students, 13 steps, documents, Document Checker (reuse `src/docRules.js`), student portal.
3. Staff dashboard.
4. Installer + update mechanism.
5. Excel bridge to the bots.

## Still needed from the owner

- Location of the dashboard already being built (folder or repo).
- The visa bots' code (language, repo) for the Excel bridge.
- The real document checklist per step, as Hangeul's office uses it.
- Domain name for the site and for agency portals.
