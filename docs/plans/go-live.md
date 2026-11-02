# From demo to go-live — build plan (2026-10-31)

Phases 1-5 of the product are built and closed. This plan covers what is left before a first
school uses ASMS for real. Each step goes through the usual gate (CLAUDE.md "Phase gate"):
implemented → tested → security reviewed → audited → approved.

**Owner actions** are marked *(owner)*; nothing can replace them, and the slowest one (the PTA
sender registration, 15-30 days) should start today.

## G0. Close the demo-data work (1 day)
- Security review of `src/modules/platform/demo/` and its web form (`security-reviewer`).
- Fix findings, run the touched suites, commit. Owner confirms the CLAUDE.md note under exception 1.

## G1. UI restyle, school console, rest of the modules (≈ 2 weeks)
Skill `.claude/skills/asms-polaris-ui/`, `references/screens-web.md`.
1. **Mockups first** for the two new patterns: **Settings** (section list + cards) and
   **Approvals inbox** (type tabs, row opens a Sheet with Approve/Reject) — `product-designer`,
   then *(owner)* approval.
2. Build, module by module, on approved patterns (no further mockups needed):
   Index pages (staff, guardians, expenses, payments, charges, certificates, events, transport,
   reports, audit log); Detail pages (staff, guardian, event); editable grids with the save bar
   (marks entry, timetable, staff attendance); then Settings and Approvals once approved.
3. Each module: screenshots at 1280 and 1440 against the pattern; existing e2e green; print
   pages untouched.

## G2. UI restyle, platform console (≈ 4 days)
`references/platform-console.md`. Mockups of **Schools list** and **School detail** first
(`product-designer`), *(owner)* approval, then build the platform sidebar and every platform
screen on those patterns.

## G3. UI restyle, Android app (≈ 2 weeks)
`references/mobile-app.md`, approved `mockups/parent-app.png`. Theme (`src/ui/theme.ts`), bottom
tab bar, Home for each role (parent, teacher, principal approvals inbox, student), then the key
screens. Offline states and FLAG_SECURE kept; Maestro flows green in CI.

## G4. Production deployment (≈ 1 week, parallel with G1-G3)
`devops`, `docs/deployment.md`.
- Production images for the API, the single worker and the web app; a production compose file;
  the edge proxy (Caddy) that overwrites `X-Forwarded-For` and terminates HTTPS.
- Migrations on deploy, health checks, log shipping, uptime alerts.
- Nightly Postgres backups and object-storage backups, with one restore rehearsed.
- CI: build and push images; deploy to staging on `master`.
- *(owner)* choose the host (a Pakistani or nearby VPS), buy the domain, provide credentials
  out of band (never in git).

## G5. Messaging go-live proof — WORKLOG "Left to do" item 1 (blocked on the owner)
- *(owner)* Sendpk account and PTA sender-name registration; a WAHA host; the Meta Cloud API
  account if wanted; the Firebase project and the Play developer account.
- Then on staging: one real WhatsApp and one real SMS delivered, rows `delivered`; vendor answers
  recorded in `contracts/slice-9.md` §9; push to a real device.

## G6. First school onboarding
- *(owner)* settle the open provisional decisions (WORKLOG "Left to do" items 4 and 5).
- Import the school's students, opening balances and past results with the built importers.
- Train the office and principal; a week of parallel running against their paper registers.

## Order and parallelism
Start now: G0, G1.1 and G2 mockups, G4 — all independent. G1.2 starts with screens on approved
patterns while the mockups wait for the owner. G3 after G1's components settle. G5 whenever the
owner's accounts exist; G6 last.
