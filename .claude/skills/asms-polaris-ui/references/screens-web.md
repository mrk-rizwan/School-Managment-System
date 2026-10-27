# School console: screen map

## 1. Sidebar regrouping (replaces the flat list of about 33 items)

Groups follow the brief's "areas the product naturally has". Hidden-when-not-allowed still applies, and an empty group disappears. The active parent shows its sub-items indented (Shopify style).

```
Home
Approvals            (count)
Inbox                (count)

People ›             Students · Admissions · Guardians · Staff · Documents · Certificates
Teaching ›           Attendance · Timetable · Diary · Marks · Results · Promotion
Money ›              Fees (counter, deposit slips, statements…) · Expenses · Payroll · Finance reports
School ›             Calendar · Events · Transport · Announcements
Me ›                 My attendance · My leave · My payslips
────────── (bottom)
Settings             (academic structure, school settings, messaging, user accounts, custom roles, imports, audit log; as tabs inside)
```

- Staff leave, staff attendance and mark corrections live as tabs inside Staff, Attendance and Results.
- Family logins (parent/student) get a 5-item sidebar: Home · Fees · Results · Inbox · Account.

## 2. Page patterns: use exactly these

| Pattern | Mockup | Use for |
|---|---|---|
| **Index** | `students.png` | Students, Guardians, Staff, Documents, Certificates, Admissions, Expenses, Payments, Payroll runs, Announcements, Events, Transport routes, User accounts, Custom roles, Imports, Audit log, Inbox |
| **Detail** (main column + right sidebar of cards + timeline) | `student.png` | Student, Guardian, Staff member, Expense, Payment/receipt, Payroll run, Event, Route, Announcement |
| **Transaction / form** (line items + summary card + one menu-primary) | `fee-collect.png`, `fee-collect-done.png` | Fee counter, Create charges, Record expense, Run payroll, Issue certificate, New admission (multi-step: a step header in the same card style) |
| **Editable grid + save bar** | `attendance.png` | Attendance register, Marks entry, Result sheet, Timetable editor, Promotion, Staff attendance |
| **Settings** (left list of settings sections + cards on the right, Shopify "Settings") | (new: mockup first) | School settings, Messaging, Academic structure, Fee heads, Roles |
| **Report** (filters bar + metric strip + chart card + table card) | home.png's metric strip and chart + students.png's table | Finance reports, Result reports, Attendance reports, Defaulters |
| **Approvals inbox** (Index with a type tab per approval kind, row opens a right Sheet with the evidence and Approve/Reject) | (new: mockup first) | Approvals |

## 3. Home: role-aware and expanded (the owner asked for "lots of things, not just fees and students")

The Home must cover the **whole school** without becoming crowded. It uses the Shopify Home structure (`home.png`), adds a second tier of compact module cards, and lets each person hide cards.

**Principal / office home, top to bottom:**

1. **Filter chips:** `Today ⌄` (Today, Yesterday, This week, This month), `All classes ⌄`, a live chip `● 352 present`, and on the right a balance chip (`October collected: Rs …`).
2. **Metric strip and chart card.** Up to 4 metrics are visible; ⌄ shows all; the user picks which 4. Choices:
   - Fees collected; Present today (students); Staff present; Outstanding fees; Admissions; Expenses; SMS used.
   Selecting a metric switches the chart, with today against the same day last month.
3. **To-do chips.** These are the decision queue and come from Approvals:
   - "12 fee slips to verify";
   - "2 registers not marked";
   - "3 leave requests";
   - "1 expense over Rs 5,000";
   - "4 documents to verify";
   - "2 result sheets to approve";
   - "1 cash handover".
   Show at most 4; the rest go behind "+3 more". If none: "✓ All caught up".
4. **Module overview grid**, 2 columns of compact cards. Each card has a title, 2–4 lines of facts and one "View" link. No charts except one sparkline at most.
   - **Attendance today:** registers marked 14/16 (unmarked classes named), students absent 32, staff absent 2, cover needed 1.
   - **Fees:** collected this month vs due (a thin progress bar), defaulters 58 (Rs …), next due date.
   - **Academics:** next exam (Mid-term from 2 Nov), result sheets submitted 9/16, marks pending.
   - **Timetable and staff:** periods without a teacher today, staff on leave, substitutions.
   - **Admissions:** new this month, in progress, documents incomplete.
   - **Expenses and payroll:** pending approvals, month spend, next payroll date (1 Nov).
   - **Communication:** SMS used 312 / 1,000, delivery failures today, last announcement.
   - **Transport:** routes running, vans late or absent today.
   - **Coming up:** the next 3 calendar items (PTM, trip, holiday).
5. **Recent activity** card, as in the mockup: receipts, slips uploaded, registers saved, admissions.

**Rules:**
- Cards a person has no capability for don't render.
- A card with nothing to report collapses to one line ("Transport · all 6 routes on time").
- "Customise home" in the page header lets a person show, hide and reorder cards. Save it per user.

**Teacher home:** filter chips (Today), then a "Your day" card with periods and sections and a register status per class, the to-do chips (registers to mark, marks to enter, diary to write), then "My classes" cards, then Coming up.

**Parent home (web):** the same as the approved app home: fee due card (Pay / Upload slip), one card per child, notices.

## 4. Module notes, all pattern-based

- **Fees:** index tabs (Counter · Deposit slips · Charges · Statements · Defaulters · Concessions · Fee heads · Refunds · Daily cash · Reports). Counter = Transaction pattern (`fee-collect`). Deposit slips = Approvals-style index plus a Sheet showing the slip image.
- **Attendance:** tabs (Today · Registers · Staff attendance · Reports). The register = editable grid plus save bar; keyboard P/A/L/O as in the brief.
- **Results:** tabs (Result sheets · Marks · Corrections · Reports · Promotion). The marks grid = editable grid.
- **Timetable:** tabs (By class · By teacher · Rooms · Substitutions · Periods). The grid uses cells as small cards; edit with the save bar.
- **Staff:** index → detail. The detail page keeps the brief's tabs (Details, Login and roles, Assignments, Attendance, Salary, Contracts, Permissions) as Polaris tabs inside the main column. The right sidebar shows contact, roles and status.
- **Student record:** keep the brief's tabs inside the main column (`student.png`). The right sidebar shows guardians, class and section, tags and status.
- **Audit log:** index with filters. Each row opens a Sheet with before and after. Never show CNIC.
- **Print pages** (receipts, report cards, payslips, certificates) are **not** restyled. They stay A4 black-and-white per the brief.
