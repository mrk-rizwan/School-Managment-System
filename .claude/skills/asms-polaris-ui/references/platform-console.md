# Platform console (`/platform`): the ASMS provider's own admin

This uses the same Polaris frame and components as the school console, so it feels like the same product family. Two differences tell the operator they are in the provider console:
- the top bar shows **"ASMS Platform"** and a small **"Platform"** badge next to the logo;
- the sidebar uses the same grey but with a different set of items.

Sign-in with TOTP stays as the brief defines it.

## Sidebar

```
Overview
Schools            (count)
Invoices           (count overdue)
Plans
Delivery health    (count of failing providers)
Support access     (count of active sessions)
────────── (bottom)
Platform settings
```

## Screens

The patterns are the same as the school console. Each first screen of a pattern needs a mockup approved before it is built.

1. **Overview** (new; Home pattern):
   - Metric strip: Active schools, Students under contract, MRR (Rs), Overdue invoices (Rs), SMS sent today, plus a chart of MRR or SMS over time.
   - To-do chips: "2 schools past due", "1 school in grace (9 days left)", "3 invoices to issue", "1 support session active", "WhatsApp provider degraded".
   - Recent activity: school created, invoice paid, plan changed, support session opened or closed.
2. **Schools** (Index pattern):
   - Tabs: All · Active · Trial · Past due · Suspended.
   - Columns: School (name + code) · City · Plan · Students · Status badge · SMS used (a small bar + "312 / 1,000") · Latest invoice (number + badge).
   - Bulk actions: "Send reminder", "Export".
   - Use the sample data in DESIGN-BRIEF §5.14.
3. **School detail** (Detail pattern):
   - Header: name, status badge, plan badge; actions "Open support session" (secondary, reason + 2FA dialog), "More actions ⌄" (Change plan, Suspend, Reactivate, Reset principal login), with **no** primary unless an invoice is due ("Record payment").
   - **Main column:** a subscription card (plan, price, period, next invoice), an invoices table card, a messaging card (SMS cap, used, provider), and the timeline (all provider actions on this school with reason, admin and time).
   - **Right sidebar:** contact (principal name and phone; never CNIC), school info (city, code, created), usage (students, staff, active logins), and support access status.
4. **Invoices** (Index), and an **Invoice detail / record payment** screen (Transaction pattern, like the fee counter: line items, summary, "Record payment ⌄" with Bank transfer / JazzCash / Easypaisa / Cheque / Cash).
5. **Plans:**
   - Settings pattern: a list of plans as cards (Small / Medium / Large / Trial), each showing price, student limit, SMS allowance and features.
   - Editing opens a Sheet.
   - A change takes effect from the next invoice, and the screen says so.
6. **Delivery health:**
   - Report pattern: a metric strip (sent, delivered, failed, delivery rate, by SMS and WhatsApp) with a chart, a provider status card (Operational / Degraded / Down badges), and a failures table (school, message type, error, time).
7. **Support access:**
   - Index of sessions. Columns: school, admin, reason, started, expires, status badge (Active / Ended / Expired), what was read.
   - "End session" is a critical button with a reason.
   - The rule from the brief is kept: sessions are read-only and time-boxed, and the school sees a banner.
8. **Platform settings:** Settings pattern, covering message providers, default SMS caps, invoice numbering, platform admins (with 2FA status), and the audit log.

## Rules specific to the platform

- Actions that affect a school (suspend, change plan, open support) always ask for a reason, and suspend and support also ask for a 2FA re-check. Every one of them lands on the school's timeline.
- Money uses the same formatter as the school console. Show the invoice status as a badge, never as colour alone.
