# Demo data (development only)

The platform console's **New school** form has a **Fill with demo data for testing** box. Tick it
and the new school is filled with a working school's data, so every screen has something to show.
It is for a developer's machine only and never exists in production.

## Turning it on

1. Add `DEMO_DATA_ENABLED=true` to `.env`, then restart `pnpm dev`.
   The API refuses to start with it in production, against a database that is not `localhost`,
   or while `SMS_API_KEY`, `WAHA_URL` or `META_APP_SECRET` is set, so made-up families are never
   messaged.
2. Start the background worker in a second terminal: `pnpm --filter @asms/api worker`.
   It creates the monthly fee charges; without it the fill waits at "Monthly charges".
3. In the platform console, create a school with the box ticked. **Do not issue a principal
   login yourself**: the fill issues the demo principal. The school's page shows the progress. A
   fill takes about seven minutes, because the API limits admissions to 30 a minute.

## What it adds

All rows go through the API's own routes as the demo principal, so they pass every rule a real
user's would.

- **The academic year** covering today (April to March), active, with its two default terms.
- **Subjects:** English, Urdu, Mathematics, Science, Islamiat and Computer.
- **Classes and subjects:** Class 1 to Class 5, each with sections A and B. Each class has its subject list (Class 1 and 2 have no Computer) and is linked to the next class. Class 5 is the final class.
- **Staff:**
  - the principal;
  - an office assistant;
  - ten teachers, each the class teacher of one section and a subject teacher in the other section of the same class.
- **Students:** sixty, six per section, admitted on the first day of the year. Every seventh child is a sibling sharing a family. Guardians have a mix of WhatsApp, smartphone and keypad phones.
- **Attendance:** the last ten teaching days' registers for every section, and the staff register. Most children are present, some are absent, late or on leave. Today is left unmarked, for you to mark.
- **Marks:** a monthly test in every subject of every section, three weeks ago, out of 25, with marks.
- **Expenses:** six. The paint for the gate is above the approval threshold, so it waits in the approvals inbox.
- **Fees:** a tuition fee for each class, from Rs 1,750 to Rs 2,750. Monthly charges run from April to the current month. Payments are paid month by month. Most families are up to date, some owe the latest month and a few owe two or three.

## The demo logins

Sign in at `/login` with the school's code. Every password is the same 13 digits as the username.
These numbers are made up and published here; never use them for a real person.

| Who | CNIC (username and password) |
|---|---|
| Principal | `35202-0000000-1` |
| Office assistant | `35202-0000000-2` |
| Teachers 1–10 (teacher 1, Ayesha Malik, is class teacher of Class 1 A; teacher 2, Imran Qureshi, of 1 B; and so on to teacher 10 in 5 B) | `3520200000011` (teacher 1) to `3520200000020` (teacher 10) |
| Parents 1–3 (the first child of Class 1 A, 2 A and 3 A) | `3520200000101`, `3520200000102`, `3520200000103` |

Dashes are optional when signing in.

## If it stops

The school page says where it stopped and why, and everything added up to that point stays. Rows
are never deleted, so to start again, create another school.
