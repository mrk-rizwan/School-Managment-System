# ASMS — Design brief for four premium visual directions

**Prepared:** 22 Oct 2026, from the codebase, specs and client documents as built.
**For:** an external UI designer who will not see the code. Everything you need should be here; anything we could not find is listed in section 10.

**Status of the product.** ASMS is **built and working**: all five build phases are complete. The job is **not** to invent features. It is to give the existing product a premium, coherent visual language, plus the few structural screens it lacks (a home or dashboard, grouped navigation). Every screen in section 4 exists today, with the labels quoted. You may restyle, regroup and re-lay-out freely. Please do not add or remove functionality without flagging it.

**What we are asking for.** Four distinct visual directions. Each should show at least:
- the top 5 screens marked ★ in section 4;
- one dense list screen;
- one form or dialog;
- one empty, error and offline state;
- one printable document (receipt or report card);

across **web (desktop 1280–1440 px and tablet 768 px)** and **Android phone (360–412 px wide)**.

**Screenshots.** **No screenshots of the product exist** in the repository today; see "Appendix — files you can share" at the end. The owner can capture screenshots from the running system if you want them.

---

## 1. Product in one paragraph

**ASMS** is a multi-tenant, cloud-hosted school management system **sold to private schools in Pakistan on a monthly subscription**. The school pays the platform each month, priced by student-count tier, and each tier includes a monthly SMS allowance.

One system serves many schools, and each school's data is fully isolated. It replaces paper attendance registers, receipt books, ledgers, teacher diaries copied into spreadsheets and informal WhatsApp groups with one record covering:
- students and admissions;
- daily and period attendance;
- timetable, diary and homework;
- tests, exams, result sheets, report cards, promotion and certificates;
- fees, concessions, deposit-slip verification and the cash counter;
- expenses, payroll, staff leave, contracts and biometric staff attendance;
- transport, events and parent–teacher meetings;
- announcements;
- financial reports.

The problem it solves is practical. Absences, unpaid fees and expiring staff contracts are found weeks too late. Marks are entered two or three times. Nothing sent to parents is on record. The client deck puts it as: *"a parent should not learn in March that their child has been absent since January."*

It is built for Pakistani realities. Identity is the CNIC or B-Form number; money is whole rupees; many parents have **keypad phones or social-only data bundles**; cash is collected at the office or in class. So **WhatsApp and SMS are the primary channels to parents and the parent app is secondary.**

There are two surfaces:
- a **web console** for office and principal work that needs a keyboard;
- **one role-aware Android app** for teachers, the principal, parents and students.

The interface is **English only**.

---

## 2. Users

Every person signs in with the **school code + their CNIC (13 digits, no dashes)**; students sign in with their **B-Form number**. The default password is the same digits. Nobody self-registers: the school office creates every account.

One person can hold several capacities. A teacher who is also a parent gets **one login** with both sets of screens.

Staff permissions are role defaults, which the principal can grant or revoke per person. Schools can also create custom staff roles.

| Role | What they are trying to do | Tech comfort | Device and screen | Language | How often |
|---|---|---|---|---|---|
| **Platform admin** (the ASMS provider, our team) | Create schools and issue the first principal login; set subscription plans; issue platform invoices and record payments; set SMS caps and WhatsApp/SMS providers; watch message delivery health; open a time-boxed, **read-only** support session on a school (with reason and second-factor check) | High (technical) | Desktop/laptop web, 1280 px+. Login requires an authenticator app (TOTP) | English | Daily to weekly, back office |
| **Principal** | Decide what is waiting (deposit slips, cash handovers, expenses over Rs 5,000, staff leave with cover, result sheets, concessions, refunds, documents, attendance disputes); see today's attendance and collections; publish results; run payroll; read finance reports; set up the year, terms, classes and settings; grant permissions | Low to medium; busy; "walking the corridor" | **Phone first for decisions** ("the principal does not carry a laptop around the school"; the phone app is an *approvals inbox*). Laptop web for setup, reports and payroll | English UI; personally likely Urdu-speaking (assumption) | Many times a day |
| **Office staff** (clerk, accountant, receptionist) | Admissions; guardian and student records; the **fee counter** (cash and receipts); verifying deposit-slip photos; recording expenses; verifying documents; issuing certificates; recording late arrivals at the gate; user accounts; imports at commencement | Low to medium; "not technical and usually in a hurry"; keyboard users at a desk | **Desktop web at a desk**, often an older PC and monitor (assumption). Tested at 1280 px and tablet 768 px. Also the phone app (Today view, expenses) | English UI | All day, every working day |
| **Teacher** (one role; *class teacher*, *subject teacher* and *cover teacher* are assignments, not roles) | Take the morning register (target **under one minute**, exceptions only); per-period attendance in period mode; write the diary (topic, homework); create tests and enter marks; write remarks; submit the section's result sheet; see own timetable, events and duties; collect event money; request leave; see own payslips | Mixed; adoption is a known risk | **Android phone, often a low-end device, often offline** ("a teacher's day works in airplane mode until the walk back to the staff room"). Web console for heavier work (marks grid, result sheets) | English UI | Several times every school day (8:00–8:15 am register) |
| **Parent / guardian** | See each child's attendance, diary, remarks, results and report card, timetable, transport, events and fees owed; **upload a bank or wallet deposit-slip photo**; see receipts; read school messages and the calendar. **One login covers all their children** | Low on average; old devices, poor connections | **Mostly not the app at all.** Each guardian is recorded as **WhatsApp**, **smartphone with data** or **keypad phone**, and messages route by that. App users: Android phone 360 px. A web console exists for parents (Children's fees and results) but is secondary | English messages and UI | Daily to weekly; mostly by WhatsApp or SMS |
| **Student** | Own diary, attendance, timetable, transport, events, remarks and results. **Never sees any fee figure** ("please ask your parent or the school office") | Children and teenagers | Android phone (shared family phone is common, assumption). Web "My results" page also exists | English | Daily |
| **Custom staff roles** (e.g. "Accounts clerk", "Transport in-charge", "Driver") | A school-defined bundle of staff permissions. Drivers see their own routes in the app | Varies | Web or phone | English | Varies |

**Guardian contact capability** has three values: WhatsApp, smartphone with data, or keypad phone. The office must pick one at admission ("unknown" is not allowed), and every notification reads it. Routing:
- smartphone users get an app notification plus WhatsApp;
- social-bundle users get WhatsApp;
- keypad users get SMS with the full detail written in the message.

The UI shows *delivered*, never *read*.

---

## 3. Brand

- **Name:** **ASMS**. No expansion is stated anywhere; the client deck heads itself "School Management System", so the implied reading is "A School Management System" (to be confirmed, section 10). The web tab title is "<Page> · ASMS", description "School management". The Android app is called "ASMS", with a provisional package `pk.asms.app`.
- **Logo:** **none exists.**
  - The web uses a default favicon.
  - The Android splash is "a transparent placeholder until the school-facing logo exists".
  - The app icon is the Expo default.
  - The sign-in pages carry no product or school identity at all.
  - **Schools have no logo field**: their name appears as plain text only, on screens and on printed receipts, report cards and certificates.
- **Colours today. There are two unrelated palettes, and nobody has decided which is the brand.**
  - **The product (web and app)** uses the shadcn/ui neutral greys with one blue accent:
    - primary `oklch(0.48 0.15 258)` ≈ **`#1D5AB0`**, ring `#5787CE`;
    - foreground `#0A0A0A`, muted text `#737373`, borders `#E5E5E5`, muted fills `#F5F5F5`, white background;
    - destructive `#E7000B`.
  - **Chart colours** are five greys: there are no data-visualisation colours.
  - **Mobile attendance status colours**, always paired with a letter: present `#15803D` "P", absent `#B91C1C` "A", late `#B45309` "L", on leave `#475569` "O", partly absent `#B45309` with a dashed border, not recorded = hollow grey.
  - **Radius** 10 px everywhere.
  - **The client documents** (sales deck, system design, announcements concept) use a **teal** institutional palette:
    - accent `#0F5C63`;
    - ink `#101F2A` / `#41545D` / `#697C83`;
    - paper `#E9EEEE` / `#FBFCFC`, soft `#F2F6F6`, rules `#D2DBDB`;
    - good `#2E7D5B`, warn `#9A6B14`, critical `#A33A2A`;
    - cover tints `#C6E4E5` / `#8FC9CC`;
    - a very soft card shadow.
- **Fonts today:**
  - **Web product:** **Geist Sans** and **Geist Mono** (self-hosted).
  - **Android app:** the system font (Roboto); no custom font is bundled.
  - **Client documents:** **Archivo** for headings, **Source Serif 4** for body, **IBM Plex Mono** for labels and uppercase table heads.
- **The feel we want** (from the project's design rules and the owner):
  - **Trustworthy, institutional, calm, premium-but-practical.**
    - It handles children's records and family money, so it must feel *official and dependable*, the way a well-run school office or a good bank app feels.
    - It must not feel like a toy or a startup template.
  - **Local without being folksy.** It should be clearly at home in a Pakistani school: rupees, CNIC/B-Form, "Class 5 A", WhatsApp, keypad phones. It must not look like cartoon "school" clip art.
  - **Fast and legible for people in a hurry:**
    - clear hierarchy, restrained colour, strong contrast;
    - big tap targets on phones (48 dp minimum);
    - dense but readable tables on desktop.
  - The product's own copy is plain and direct ("Save register", "Verify Rs 3,500", "Arrange cover", "Not saved: …").
  - The client documents' tone is formal and honest ("Limitation, stated plainly").
- **Competitors:** **none are named anywhere** in the docs. We have no competitor screenshots or benchmarks; see section 10.
- **Apps or sites the owner likes:** **none recorded.** One clear statement from the owner: **they do not want the "default AI design" look**: gradient washes, two or three generic dashboard templates, glassy cards.

---

## 4. Screen inventory

**How to read this section.**
- Every screen that exists today is numbered once, in this order:
  - web school console;
  - web sign-in;
  - web platform console;
  - Android app.
- Each entry gives:
  - **Purpose**;
  - **Used by**: role and permission;
  - **Shows**: fields, columns, numbers, statuses, with real on-screen labels in quotes;
  - **Actions**: buttons and what they do;
  - **States**;
  - **Source**: file path, for our team, not you.
- Dialogs that behave like their own screen are listed inside their parent entry.
- "Secure" (mobile) means Android blocks screenshots on that screen because it shows a child's name or family money.
- **Out of scope** (a screen outside a person's school or scope) answers *"not found"*, never *"forbidden"*.
- **No screen has a Delete button.** Records are *ended, archived, voided or reversed with a reason* (a "confirm with reason" dialog).

**★ The top 5 screens that must look amazing**:

| ★ | Screen | Why |
|---|---|---|
| 1 | **Approvals, Android** (principal's decision inbox) | The principal's whole phone experience; decisions on money, leave and results in one tap |
| 2 | **Register, Android** (teacher takes attendance) | Used by every teacher every morning; must take under a minute, offline, one-handed |
| 3 | **Fee counter, web** (`/fees/counter`) | The office's busiest screen: find the family, see dues, take cash, print a receipt |
| 4 | **Student record, web** (`/students/[id]`) | The hub of the school: profile, guardians, enrolment, fees, attendance, results, documents |
| 5 | **Children, Android** (parent's home: one card per child) | The parent's whole app; how families judge the school's professionalism |

**Next tier**, which also matters a lot:
- web **Approvals**;
- web **Take register**;
- web **Result sheet** and the printed **report card**;
- Android **Fees** and **Upload deposit slip**;
- web **School sign in**;
- the printed **fee receipt**.

**Screens that do not exist yet but are needed** (structural gaps; please include them in your directions):
- **A. Home / dashboard (web)**:
  - Today every user lands on "Your account" after signing in. There is no overview.
  - The principal's only overview is a row of figure tiles at the top of Approvals.
  - Needed: a role-aware home. For the principal and office, that means what needs action today plus a few live figures (present today, collected today, owed this month, staff in, registers not marked). Teachers need their sections and periods for today.
  - Design rule from the project: *"Everything on this screen is an action, not a number to look at. A dashboard of statistics gets opened twice and then ignored; a list of things waiting gets opened every day."*
- **B. Grouped web navigation and a header**:
  - Today the sidebar is up to 39 entries in one ungrouped list.
  - The header holds only the user's name and "Sign out": no page title, breadcrumb, search, notifications or unread count.
- **C. Global search (web)**: find a student, guardian or staff member by name, admission number or phone from anywhere. Never by CNIC in a URL.
- **D. Parent and student Home (Android)**: today it shows only the name, school and an "as of" time. The parent's real home is the Children tab.
- **E. Branded sign-in** for web and app, and an **app icon and splash**.
- **F. Printable documents restyled**: receipt, payslip, report card, certificates and student profile. They are plain server HTML today.

---
### 4.A Web console — the frame and shared building blocks (applies to every web screen)
Role shorthand used throughout. "Principal" holds every capability by default. "Office staff" default: user accounts, students (view, admit, edit, change status, enrolments), guardians, documents (view, upload, verify), staff (view only), student attendance (mark, view all), certificates, create charges, record payments, fee statements, record expenses, announcements to own classes, transport. "Teacher" default: view students, mark attendance, enter marks, write diary, write remarks, announcements to own classes; all scoped to the teacher's assigned sections. Parent and student logins hold no capabilities. A principal can grant or revoke individual capabilities and define custom roles, so "office staff" below means "office staff by default".

#### Layout
- Two-column layout at desktop width (1024px and up): a fixed left sidebar 15rem (240px) wide, full viewport height, sticky; and a content column.
- Below 1024px the sidebar is hidden and opens as a drawer from the left over a 20% black backdrop. A menu (hamburger) icon button in the header opens it; an X button in the drawer header closes it; tapping the backdrop or any nav link closes it.
- Sidebar header (56px tall, bottom border): the school's name as small semibold text (falls back to "ASMS" while loading). No logo, no icon, no school code, no user block.
- Sidebar body: a single flat vertical list of links, no section headings or groups, no dividers, no collapse. Each link is a 16px lucide line icon plus a label, 14px text, rounded hover background. The current entry (longest matching route prefix, so /settings/messaging lights only "Messaging") gets an accent background, medium weight and primary-colour text; others are muted grey.
- Header bar (56px, bottom border, sticky, white): on the left only the mobile menu button; then empty space; on the right the signed-in user's full name (hidden below 640px) and a ghost "Sign out" button with a log-out icon. There is no page title, breadcrumb, search, notification bell, school switcher or avatar in the header.
- Content area: padding 16px (mobile), 24px (640px+), 32px horizontal (1024px+), 24px vertical. Pages are not width-constrained by the shell; individual pages cap forms at max-w-2xl / 3xl.
- Print: the sidebar and header are hidden when printing.
- Theme: shadcn/ui default neutral palette, white background, primary is a single blue (oklch 0.48 0.15 258); font Geist Sans / Geist Mono; radius 0.625rem. A `.dark` theme exists in CSS but there is no toggle in the UI.

#### Page header pattern (every screen)
- `PageHeader`: H1 (20px semibold) with an optional one-line muted description below, and optional action buttons right-aligned on the same row (wraps under on small screens). 24px bottom margin.
- Detail screens put a small muted "← Back to list" link (`BackLink`, arrow icon + label such as "Students") above the header.

#### Session handling and global banners
- On load the console calls GET /me. While it loads, the content area shows a skeleton (5 grey bars). If /me fails for a non-session reason, the content area shows a bordered card with the error state ("Something went wrong", message, optional "Reference: <id>", "Try again"). A 401 redirects to /login.
- After sign-in the user lands on /account ("Your account"). There is no home/dashboard route; "/" redirects to /login.
- Persistent notices sit above every screen's content, stacked in a grid with 12px gaps, each a shadcn Alert (bordered box, icon, title, text). They appear in this order, only when they apply:
  1. Support-session banner (staff only, while a platform support session can read the school). Eye icon. Title "ASMS support can read this school". Text "Read-only access until <date time>. Reason: <reason>." followed by links "See what support read" (only if the user holds the audit-log capability; goes to /audit filtered by that session) and "End the access" (only if the user holds school settings; goes to /settings#support-sessions), separated by " · ".
  2. Suspended-school banner. Pause icon. Title "Subscription suspended". Text "This school’s subscription is suspended. Contact the platform." (Informational only; the school keeps working.)
  3. Default-password prompt. Key icon. Title "You are still using the default password". Text "Anyone who knows your identity number can sign in as you. Choose your own password." or, if the user has no verified email, "...Add and verify an email address, then choose your own password." plus link "Go to your account" (hidden when already on /account). It prompts, never forces.
  4. Blocked-capabilities banner (when the default password disables privileged actions). Lock icon, no title. Text "Change your password to manage user accounts and roles." plus link "Change your password" (hidden on /account).
- Elsewhere, a button that the default password disables is greyed with the tooltip "Change your password first: this is off while you use the default password."
- A session that expires mid-way through the admission wizard or readmission opens a "Sign in to continue" dialog in place (fields "CNIC" with hint "Your own login: 13 digits." and "Password"; buttons "Cancel" / "Sign in"; text "Your session ended. Sign in again and carry on where you left off; nothing you entered is lost and nothing is saved twice.").
- Toasts (sonner) confirm saves and show some refusals.

#### How navigation is shown or hidden
- Each nav entry names either one capability, a list (any one of which shows it), or none (every signed-in user of the school console sees it). Some entries also require a "capacity": staff, guardian or student.
- Entries are hidden, not disabled, when the user lacks the capability. Hiding is a convenience; the API checks every request.
- Hidden screens reached by URL show a "You do not have access" card (lock icon, "Your account does not have access to this. Ask your principal if you need it." or a screen-specific sentence). A record outside the user's school or scope answers 404 and shows a "<Thing> not found" empty card instead.
- Note: "capability: none" entries without a capacity (My attendance, My leave, Academic structure, Calendar, My payslips, Inbox, Your account) appear even for parent and student logins; the pages themselves refuse non-staff.

#### Shared building blocks the designer should know
- Four standard states (`page-states.tsx`), all centred inside a bordered card with a 40px round grey icon chip:
  - Loading: skeleton bars (default 5 rows, 32px tall each), `aria-label="Loading"`.
  - Empty: inbox icon, title default "Nothing here yet", optional description and action button.
  - Error: alert-circle icon, "Something went wrong", the API's message or "The request failed. Check your connection and try again.", "Reference: <id>" in mono, "Try again" outline button. Special case for the default-password refusal: lock icon, "Change your password first", "This is off while you use the default password.", link "Change your password".
  - No permission: lock icon, "You do not have access", "Your account does not have access to this. Ask your principal if you need it." (screens override the sentence).
  - Not found (404) reuses the Empty state with a screen-specific title and description.
- DataTable (`data-table.tsx`): the one list table. Bordered rounded card; header row muted text; 16px cell padding; server-side pagination with footer "Showing x–y of n", "Page p of n" (hidden on mobile) and previous/next icon buttons; loading shows skeleton rows inside the table; errors/empty replace the whole table with the state card. Sortable headers show an up/down/both arrow icon and toggle ascending/descending. Row actions are a "…" ghost icon button opening a dropdown menu (destructive items in red, disabled items greyed with a tooltip). `MissingBadge` is an outline badge for missing data ("No CNIC", "No phone"). Page size is 25 almost everywhere.
- Filter row (`list-filters.tsx`): a "Search" input with a search icon and a hint line under it, and labelled native selects; laid out in a wrapping flex row above the table.
- ConfirmWithReasonDialog: every action that records a reason. Title, description, optional extra fields, a "Reason" textarea (3 rows) with a live hint "At least N characters (k so far)." / "k of 500 characters.", buttons "Cancel" and the confirm label (red when destructive; shows "Working…" while pending). Cannot be dismissed mid-request. Most screens set minimum 3 characters.
- IssueLoginDialog: "Issue a login to <name>?" with an explanation of username/password, an optional "Reason (optional)" textarea with hint "Recorded in the audit log.", buttons "Cancel" / "Issue login" ("Issuing…").
- Badges: only five looks exist: default (solid primary blue), secondary (light grey fill), destructive (light red fill, red text), outline (border only), ghost (no border, no fill). There is no green/amber "success/warning" badge.
- Forms: react-hook-form fields with label above, hint text below in muted 12px, error text in red 12px. Selects are native `<select>` elements; checkboxes and radios are native inputs tinted with the primary colour; dates are native date inputs.

---

#### More shared conventions (daily operations and academics)

- **Page states** (`apps/web/components/page-states.tsx`), one look everywhere, centred in a
  bordered card with a round grey icon:
  - Loading: stacked grey skeleton bars (row count varies per screen).
  - Empty: inbox icon, title (default "Nothing here yet") + optional grey description + optional action.
  - Error: "Something went wrong" + API message or "The request failed. Check your connection and
    try again." + "Reference: <request id>" (monospace) + "Try again" button. Special case when the
    user still has a default password and the action is blocked (rule 24): lock icon, "Change your
    password first", "This is off while you use the default password." + link "Change your password".
  - No permission: lock icon, "You do not have access", default "Your account does not have access
    to this. Ask your principal if you need it." (screens may override the sentence).
  - Not found (404): screen-specific title + description.
  - Back link: small grey "← <label>" above the page header on detail screens.
- **DataTable** (`apps/web/components/data-table.tsx`): bordered card table, grey header row,
  sortable headers show an arrow icon (click toggles), skeleton rows while loading, footer
  "Showing x–y of n" + "Page p of n" (hidden on phones) + Previous/Next icon buttons. 25 rows per
  page in most lists. Row menus are a "…" (MoreHorizontal) icon button opening a dropdown.
- **Filter row** (`list-filters.tsx`): search box + labelled native selects, wrapped left to right.
  **PlacementSelects**: three labelled native selects Year → Class → Section (option "Any" in
  filters, "Choose…" in forms; "Loading…" while fetching).
- **ConfirmWithReasonDialog** (`confirm-with-reason-dialog.tsx`): title, description, optional
  extra content, a "Reason" textarea with a live counter ("At least N characters (k so far)." /
  "k of max characters."), Cancel + confirm button. Default minimum 10 characters; some screens use 3.
- **Download CSV** button (`download-csv-button.tsx`): outline button with download icon, label
  "Download CSV", a plain link to the API with the current filters; disabled when there is nothing.
- **Toasts** (sonner) confirm every successful action, bottom of screen.
- Tabs: two different tab styles exist — underline tab rows (links between routes) and a
  segmented pill control (in-page switch). See Observations.

---

#### More shared conventions (money, reports, family pages, sign-in, platform)

These come from `apps/web/components/*` and apply wherever a screen says "standard states".

- **Page header** (`PageHeader` from `components/app-shell.tsx`): a title and a one-line
  description above the content.
- **Area tabs**: an underline tab strip under the header (`components/area-tabs.tsx`; Fees has its
  own copy in `fees/_lib/fees-ui.tsx`). The active tab has a primary-coloured underline and medium
  weight; the others are muted. Tabs a user may not use are hidden, not greyed.
- **Data table** (`components/data-table.tsx`): bordered card, muted column headers, server-side
  pages of 25 (most lists). Footer: "Showing x–y of n", "Page p of q", Previous/Next icon buttons
  (aria "Previous page" / "Next page"). While loading or changing page, skeleton rows replace the
  body (up to 8). No client-side sort except where a column header is a sort button.
- **Row actions**: a "…" (horizontal dots) icon button at the end of a row opening a dropdown menu
  ("Actions for <row>"). If the user may take no action on that row, the button is not rendered at
  all. Destructive items are red. An action blocked by rule 24 (still on the default password) is
  shown greyed with the tooltip "Change your password first: this is off while you use the default
  password."
- **Standard states** (`components/page-states.tsx`), all centred in a card with a round muted icon:
  - Loading: 5 (or n) grey skeleton bars, `role=status` "Loading".
  - Empty: inbox icon, title (default "Nothing here yet") and an optional description and action.
  - Error: alert icon, "Something went wrong", the API's message or "The request failed. Check your
    connection and try again.", "Reference: <request id>" in monospace when present, and a
    "Try again" outline button.
  - Default-password block (rule 24): lock icon, "Change your password first", "This is off while
    you use the default password." and a "Change your password" link to `/account`.
  - No permission: lock icon, "You do not have access", "Your account does not have access to this.
    Ask your principal if you need it." (some screens override the sentence).
  - Not found (404): an Empty state with a screen-specific title and description.
- **Confirm-with-reason dialog** (`components/confirm-with-reason-dialog.tsx`): the one dialog for
  every action that records a reason (void, reject, cancel, end, archive, revoke…). Title,
  optional description, optional extra fields above, a "Reason" textarea with a live counter
  ("At least N characters (k so far)." then "k of 500 characters."), Cancel and a confirm button
  (red when destructive). Confirm stays disabled until the reason is long enough; while the request
  runs it reads "Working…" and the dialog cannot be dismissed. Minimum length is 10 unless a
  screen sets it (most money screens use 3).
- **Filters** (`components/list-filters.tsx`): labelled native selects ("Status", "Kind"…) and a
  labelled "Search" box with a magnifier icon. Date and month filters are plain labelled
  `<input type=date|month>`.
- **CSV download** (`components/download-csv-button.tsx`): an outline button with a download icon,
  "Download CSV". It is a plain link carrying the tab's current filters; it is greyed while the
  report loads, fails or has no rows.
- **Toasts** (sonner) confirm every successful write ("Receipt R-… recorded.") and show API errors.
- **Form dialogs**: shadcn dialog, title, grey description line, fields in a one- or two-column
  grid, a red form-level error line at the top when the API refuses, footer Cancel (outline) +
  primary submit whose label changes to "Saving…" / "Copying…" etc. while pending.
- **Printable views** (receipts, payslips): server-rendered HTML pages opened in a new browser tab,
  no script, plain system font, 14px, 24px margin, tables with thin grey row rules, amounts right
  aligned, no logo, no links. They are printed with the browser's own print command (there is no
  print button on the page). Described where they appear.

---

### 4.B Web — school console screens
**Area: People, administration and communication**

#### 1. Students — `/students`
- Purpose: find and open student records; start an admission.
- Used by: principal, office staff, teachers (view students). A teacher's list is limited by the API to their own sections.
- Shows:
  - Header "Students", description "Admissions, guardians, classes and documents."
  - Filters: Search (placeholder "Name or admission no."); if the typed text looks like a B-Form number, hint "That looks like a B-Form number." plus a link button "Use Find by B-Form" (or, without admit rights, "Search by name or admission number."). Status select (Any, Active, Suspended, Withdrawn, Transferred, Alumni; defaults to Active). Academic year → Class → Section dependent selects (each "Any"; class disabled until a year is chosen; section until a class; closed years included). Login select (Any, Has login, No login).
  - Table columns: Name (sortable, link to record; plus outline badge "Documents incomplete" when required documents are missing) · Admission no. (sortable) · Class ("Class 5 A" or "—") · Roll no. (click header to sort ascending only) · Status (badge: Active = grey, Suspended = red, Withdrawn = outline, Transferred = outline, Alumni = ghost) · Admitted (sortable date) · Login (grey badge "Has login" or muted "None").
- Actions (only with admit rights): "Find by B-Form" (outline, search icon) opens a dialog; "New admission" (primary, plus icon) → /admissions/new.
- Dialogs:
  - Find by B-Form: title "Find by B-Form", description "Look a student up by their B-Form or CRC number.", field "B-Form number" (placeholder "#####-#######-#", auto-dashes), buttons "Close" / "Search" ("Searching…"). The typed digits are cleared on submit. Result: a bordered line with the student's name (link), "— admission no. N, <status>, <class>", or "No student has this B-Form number."
- States: loading skeleton rows; empty unfiltered "No students yet" / "Students are added by admission." with an outline "New admission" button; empty filtered "No students match" / "Try a different search or filter."; error and no-permission states from DataTable.
- Source: `apps/web/app/(school)/students/student-list.tsx`, `students/_lib/students-ui.tsx`, `students/_lib/placement.tsx`

#### 2. ★ TOP 5 — Student record — `/students/[id]`
- Purpose: the full record of one student, in tabs.
- Used by: anyone with view students (principal, office staff, teachers for their sections). Tabs and write controls depend on capability.
- Shows:
  - Back link "Students". Optional 64px rounded student photo at the left of the header (latest photo document; hidden if it fails to load).
  - Header: student's full name; description "Admission no. N · Class 5 A"; right side: status badge and outline button "Print profile" (printer icon) → /students/[id]/profile.
  - Tab strip (underlined tabs, wraps on small screens), in order: "Details", "Guardians", "Enrolment history", "Attendance", "Remarks", "Results", "Documents" (view documents only), "Fees" (view fee statements only; teachers never), "Certificates" (issue certificates only), "Transport", "Status history".
  - **Details tab** (two columns on desktop: form card left, 20rem column right):
    - "Details" card, description "Admitted <date>." Fields: "Full name"; "Gender" (Male/Female); "Date of birth"; "B-Form number" read-only line showing the masked number, "Recorded" or "Not recorded" (and if the student has a login: "This student has a login and the B-Form is its username, so it cannot be changed here."); "Add B-Form (optional)" / "Replace B-Form (optional)" with hint "Leave blank to keep the current value."; "Notes (optional)" textarea (2000 chars). Buttons "Save changes" ("Saving…") and "Discard", both disabled until something changes. Without edit rights the fields are disabled and buttons hidden. On a duplicate B-Form: field error plus link "Open existing student — the record with this B-Form."
    - "Status" card: description is the status, plus ". Returning to the school is a readmission." for withdrawn/transferred/alumni. Buttons "Change status" (outline; with status-change rights and a legal next status) and "Readmit" (primary; with admit rights, for a former student) → /students/[id]/readmit.
    - "Login" card: one sentence — "This student has a login." / "Student logins are turned off in the school settings." / "Only an active student can be given a login." / "Record the student’s B-Form number to issue a login: it is the username." / "No login yet." Button "Issue login" when allowed (user accounts rights, active, B-Form recorded, no login, setting on).
  - **Guardians tab**: checkbox "Show ended links"; button "Link a guardian" (plus icon; guardian rights). Table: Guardian (link to guardian record for guardian managers, else plain text) · Relationship (Father, Mother, Guardian, Other) · Phone (or muted "No phone") · Role (badges: "Primary contact" grey, "Fee payer" outline, "May log in" outline, "Ended <date>" ghost) · row "…" menu: "Edit link", "End link" (red). Teachers see name, relationship, phone and flags only. Empty: "No guardians linked".
  - **Enrolment history tab**: table Year · Class (e.g. "Class 5 A", bold) · Roll no. · Status (badge "Current" grey; "Completed", "Left" ghost) · Dates ("From <date>", "<date> – <date>", or muted "Not in force (corrected)") · "…" menu on the active row only (enrolment rights): "Set roll number", "Change section", "Change class". Empty: "No enrolments".
  - **Attendance tab**: month navigator (previous/next month); a big percentage "92.3%" with " — N recorded of M teaching days" or "No recorded days"; a line "Present n · Late n · Absent n · Part of the day n · On leave n (k excused, not counted) · Not recorded n"; a month heat-map calendar of the student's days (per-period detail like "P1 present, P2 late 08:10" as tooltip).
  - **Remarks tab**: filters Category (Any, Academic, Behaviour, Homework, Attendance, Participation, General), Seen by (Anyone, Staff only, Guardians, Guardians and student), From date, To date, checkbox "Show corrected"; button "New remark" (remark rights; not for withdrawn/transferred/alumni). Table: Date · Category (outline badge) · Remark (multi-line; a superseded original is shown struck through under its correction, with "Superseded <date time>" and "Correction: <reason>") · Seen by · By ("Author · Subject") · "…" menu "Correct" (author, or school-wide holder). Date error "The end date cannot be before the start date." Empty: "No remarks" / "Remarks from teachers about this student appear here." Page size 20.
  - **Results tab**: one report card per published result, newest first, 5 per page, "Newer"/"Older" buttons in a card. Each report card: school name, "<Term> · <Year>", badges "Superseded" (red), "Imported" (outline), "Revised <date>" (grey); student line "Name · Admission no. N · Class – Section · Roll no. N"; table Subject · Marks · Percentage · Grade. Empty: card "Results" / "No result of this student has been published."
  - **Documents tab** (view documents):
    - "Required documents" card: description "Some required documents are missing, awaiting a check or rejected. This never stops the admission." or "The documents the school asks for at admission."; a 2-column grid of bordered rows: document type + status badge (Missing = outline, Awaiting check = grey, Verified = solid blue, Rejected = red). Empty: "The school requires no documents."
    - "Add a document" card (upload rights): description "JPEG, PNG or PDF, up to 5 MB. Photos are re-saved without their location data."; inline row Type select (B-Form, Photo, Previous school leaving certificate, Guardian CNIC, Other) · File input · "Upload" button ("Uploading…"; "Try again" if the attach step failed). Inline file errors: "Choose a JPEG, PNG or PDF file.", "The file is larger than 5 MB.", "A photo must be a JPEG or PNG image."; failure alert offers "start over".
    - Type filter select (Any + types) above a table: Document · File ("PDF, 1.2 MB" / "Image, …") · Uploaded by · Added · Status (badge, plus decider name and date, plus rejection reason) · Verify / Reject buttons (verify rights, status "uploaded"; on one's own upload instead "You uploaded this; another member of staff checks it.") · "Download" ghost button ("Downloading…"). Empty: "No documents yet" / "No documents of this type".
  - **Fees tab** (fee statement rights):
    - "Dues clearance" card: title with badge "Cleared" (grey) or "Not cleared" (red); description "Owes Rs N across all years. A leaving certificate needs the dues paid or a principal's override." or "Nothing is owed in any year." plus " Advance held: Rs N."; a table of open charges: Fee (description + fee head) · Class · Due · Owed; an override box "Overridden by <name> on <date time>" + reason; button "Override" (principal with certificate rights only; greyed on default password).
    - Fee statement: six bordered stat boxes in a row: Charged, Concession, Credits, Paid, Owed, Advance (Rs amounts); buttons "Raise a charge" and "Request a concession" (charge-create rights, student active or suspended); table Fee (description + kind) · Due · Raised · Amount · Owed · Status (badge "Open" solid, else ghost: Settled, Voided, Waived); "No charges in this year yet."; pagination footer; then text sections "Payments" (e.g. "<date>: Rs X of Rs Y, receipt R-12" or "(carried forward)"), "Credits", "Concessions".
  - **Certificates tab** (issue certificates): card "Certificates", description "A leaving certificate needs the student’s dues cleared, or overridden by a principal.", outline button "Issue certificate". Table No. (label + "Duplicate n" outline + "Voided" red) · Certificate · Issued · "Print" ghost button (opens print view in a new tab). Empty: "No certificate has been issued to this student."
  - **Transport tab**: card "Transport": current route name (link for transport managers) with assignment status badge, stop and pickup time, "From <date> to <date>"; "Earlier" list of past routes with dates and end reason. Empty: "Does not use school transport." (+ " Assign a route from Transport." for managers).
  - **Status history tab**: table Effective · Change ("Active → Withdrawn" or "Admitted (active)") · Reason · By · Recorded. Empty "No status changes".
- Actions/Dialogs:
  - Change status (reason dialog): title "Change status: <name>", description "The change and its reason are kept in the status history."; fields "New status" (only legal next statuses) and "Effective from" date (not future, not before admission; errors "The date cannot be in the future.", "The date cannot be before the admission date."); for withdrawn/transferred: note "The student leaves their class on this date and any student login stops working. Coming back later is a readmission." and, if dues are owed, alert "This student owes Rs N across all years; the leaving certificate will need the dues cleared or a principal's override." Confirm "Change status" (red when leaving).
  - Issue login (student): description "The username is the student’s B-Form number without dashes. The password is the same number until they change it. Tell the family in person; nothing is sent to them."
  - Link a guardian (wide dialog): title "Link a guardian to <name>", description "Find the guardian first, so a family is never recorded twice." Step 1 is the guardian finder (see Admission wizard → Guardians step); when nobody matches: "Not on record? Add the guardian first, then link them here." Step 2: "Linking <name>. Choose someone else", fields Relationship select; checkboxes "Primary contact" (hint "The school contacts this guardian first. One per student." or "Needs a phone number on the guardian’s record."), "Pays fees", "May log in" (hint "Allows a parent login to be issued to this guardian."); buttons "Cancel" / "Link guardian".
  - Edit link: same flag fields; primary contact is locked on the current primary ("To move it, make another guardian the primary contact."); warning "This is the only guardian paying fees. Mark another guardian as paying first."; "Cancel" / "Save".
  - End link (reason): "End link: <name>", "The guardian stays on record and the link is kept in history."; blocked with red alert if the guardian is primary contact or the last fee payer.
  - Set roll number: title "Roll number", "<Class Section>. Each roll number is used once per section.", field 1–9999 or blank ("Leave blank to clear it.").
  - Change section (reason): "Change section", "Within <class>. Closes the current enrolment on <date> and opens a new one from <date>. The roll number must be set again."; fields "New section", "Effective from".
  - Change class (reason): "Change class", same sentence "Within <year>…"; fields Class, Section (same year), "Effective from"; error "This is the current class. Use Change section."
  - New remark: title "New remark", "About <name>. A remark cannot be edited later, only corrected."; fields Date, Category, Remark textarea (1000 chars), "Seen by" ("School default (…)", Staff only, Guardians, Guardians and student; hint "Staff always see every remark."), "Subject (optional)"; "Cancel" / "Save remark".
  - Correct remark (reason): "Correct this remark", "The original stays on record, marked as corrected, with your reason."; fields "Corrected remark", "Seen by"; confirm "Save correction".
  - Override unpaid dues (reason, red): "Override unpaid dues", "Lets a leaving certificate be issued while Rs N is still owed. The dues stay owing; the override and its reason are recorded."
  - Reject document (reason, red): "Reject <type>", "Say what is wrong. The reason stays with the school; the family is only asked to upload the document again."
  - Raise a charge: "Raise a charge: <name>"; fields "What it is for", "Fee head", "Amount (Rs)", "Due on".
  - Request a concession: "Request a concession: <name>", "A fixed amount comes off each charge of the head; a percentage is rounded down."; fields "Fee head", "Kind" (Percentage / Fixed amount (Rs)), "Value", "From month", "Reason".
  - Issue certificate: see Certificates.
- States: whole-page loading skeleton; 404 "Student not found" / "Find them in the students list." (also for another school's student or one outside a teacher's sections); no-permission card; each tab has its own loading/error/empty.
- Source: `students/[id]/student-detail.tsx`, `guardian-links-tab.tsx`, `enrolments-tab.tsx`, `attendance-tab.tsx`, `remarks-tab.tsx`, `remark-dialogs.tsx`, `results-panel.tsx`, `documents-tab.tsx`, `dues-clearance-panel.tsx`, `certificates-panel.tsx`, `transport-card.tsx`, `../../fees/_lib/fee-statement.tsx`, `../../my-results/_lib/my-results-ui.tsx`

#### 3. Student profile (printable) — `/students/[id]/profile`
- Purpose: one-page summary of a student, laid out to print.
- Used by: view students (same scope as the record).
- Shows: back link "Student" (hidden in print); centred article max 48rem; header with name (H1), "Admission no. N · Class 5 A · 2026-27 · Roll 12" (or "Not enrolled"), "<Status> · Admitted <date> · Born <date>", and an outline "Print" button (hidden in print). Sections, each a small heading and a bordered box of label/value pairs in two columns:
  - "Attendance": Attendance %, Days recorded, Present, Absent, Late, On leave; "<from> to <to>". Empty "No attendance this year yet."
  - "Latest result" (badge "Revised" if so): Result ("Final result" or term · class · year), Percentage, Grade, Position in section ("3 of 41"), Position in class (when available). Empty "No published result yet."
  - "Dues" (only if the user may see fees): Outstanding, Paid in advance, Cleared (Yes/No).
  - "Documents" (only with document rights; badge "Complete"/"Incomplete"): each required type with status badge; or "No document is required."
  - "Transport": Route, Stop, Pickup, Since; or "No route."
  - Footer "As of <date>."
- Actions: "Print" → browser print dialog.
- States: loading; 404 "Student not found"; error.
- Source: `students/[id]/profile/student-profile.tsx`

#### 4. Readmit student — `/students/[id]/readmit`
- Purpose: bring a former student back into a class with the same admission number.
- Used by: admit students (principal, office staff).
- Shows: back link "Student"; header "Readmit <name>", description "Admission no. N is kept. <Status> now; admitted <date>."; card (max 42rem) "Class and section", description "The student’s guardian links are kept as they are."; fields Academic year / Class / Section (three selects), "Roll number (optional)" (1–9999), "Readmitted on" (date, not future).
- Actions: "Readmit…" (primary) opens the reason dialog "Readmit <name>?" / "The student becomes active again in the chosen class. The reason is kept in the status history." confirm "Readmit"; "Cancel" (outline link back). On success → student record with toast "<name> is readmitted." Error alert may include link "Fix the guardian links first".
- States: loading; 404 "Student not found"; no-permission card without admit rights; if not readmissible, empty card "<Name> is <status>" / "Only a withdrawn, transferred or alumni student can be readmitted." with "Open the record".
- Source: `students/[id]/readmit/readmit-form.tsx`, `admissions/_lib/reauth.tsx`

#### 5. New admission (wizard) — `/admissions/new`
- Purpose: admit a new student with guardians, class and documents in one transaction.
- Used by: admit students (principal, office staff). Others see header "New admission" and the no-permission card.
- Shows:
  - Back link "Students"; header "New admission", description "Nothing is saved until the last step."
  - Step indicator: a horizontal list of five numbered steps (24px circles; current filled primary): 1 Student, 2 Guardians, 3 Class and section, 4 Documents, 5 Review and submit. Steps not yet reached are disabled at 50% opacity; reached steps are clickable.
  - One card (max 48rem) titled with the current step's name.
  - Leaving the page with unsaved entries triggers the browser's "leave site?" prompt.
  - **Step 1 Student**: first a B-Form check: field "Student’s B-Form or CRC number" (placeholder "#####-#######-#"), buttons "Check B-Form" ("Checking…") and ghost "No B-Form yet"; hint "Checked first, so a returning student is readmitted rather than admitted twice." If found: alert "This child was a student here" (with link "Readmit <name>") or red alert "This child is already a student" (with "Open the record"). Then the details form: line "B-Form: 35201-*******-1" (masked) or "Not recorded" with ghost "Change"/"Check a B-Form"; "Full name"; Gender / Date of birth / Admission date (three columns); "Notes (optional)"; "Continue".
  - **Step 2 Guardians** (cannot be skipped, up to 4): each added guardian is a small card with name, family line ("father of Ali, Class 5; …", "On record, no other children linked." or "New guardian, created with the admission."), an X remove button, and the link-flag fields (Relationship, Primary contact, Pays fees, May log in). The first guardian with a phone is preset as primary contact and fee payer. A "Find the guardian" card holds the guardian finder: stage 1 field "Guardian’s CNIC" with "Search by CNIC" and ghost "No CNIC — search by phone"; stage 2 "Guardian’s mobile phone" (placeholder "0300 1234567") with "Search by phone" and ghost "No phone"; a miss says "No guardian has this CNIC." / "...phone number."; hits list ("Is this the guardian? Families often share one phone." or "N guardians found. Link the right one; families often share one phone.") as bordered rows with name, family, masked CNIC · phone, "The matching record was merged into this one." when relevant, and a "Link?" button ("Linked" when already picked), plus "Not them — search by phone" / "None of these"; after both searches, "Add a new guardian" and ghost "Search again". The "New guardian" card form: "Full name", "CNIC (optional)" (hint "13 digits. Needed for a login: it becomes the username."), "Mobile phone (optional)", "How can this guardian be reached?" as three radio cards (WhatsApp — "Messages go by WhatsApp."; Smartphone with data — "Can use the parent app."; Keypad phone — "SMS only; the office resets this login."), "Email (optional)" (hint "Contact only. It is not used as the guardian's login reset address."), "Address (optional)"; buttons "Add guardian" ("Checking CNIC…") / "Cancel". "Add another guardian" outline button. On Continue, problems listed in red: "Link or add at least one guardian.", "Choose each guardian’s relationship.", "Choose one primary contact.", "The primary contact needs a phone number.", "Mark at least one guardian as paying fees."; buttons "Back" / "Continue".
  - **Step 3 Class and section**: Academic year / Class / Section selects (open years only), "Roll number (optional)" (1–9999); "Back" / "Continue". Errors "Choose the academic year.", "Choose the class.", "Choose the section."
  - **Step 4 Documents** (optional, up to 10): list of staged files "<Type> — <file name>, <size>" each with X; or "No documents yet. They can also be added later from the student’s record."; upload row Type · "File (JPEG, PNG or PDF, up to 5 MB)" · "Upload"; "Back" / "Skip" (or "Continue").
  - **Step 5 Review and submit**: sections Student (Name, Gender, Date of birth, Admission date, B-Form Recorded/Not recorded), Guardians (one line per guardian: relationship, primary contact, pays fees, may log in, new record), Class and section (Academic year, Class, Roll number or "Not set"), Documents (type and file name, or "None"); each section has a ghost "Edit" button jumping to its step. Buttons "Back" / "Admit student" ("Admitting…").
- Actions/outcomes:
  - Possible duplicate: alert "This may be a child already on record" / "Same name, date of birth and primary guardian as:" with links (open in new tab) to matching students, buttons "These are different children — admit" and "Stop this admission".
  - Failure: red alert "The student was not admitted" with each problem and a "Go to <step>" link; links "Readmit that student" / "Open that student" / "Check the students list" where relevant.
  - Success screen: header "Admission complete"; card with check icon "<Name> is admitted", "Admission no. N, Class Section, Year."; a "Logins" section (user-account rights only): "The username is the person’s CNIC or B-Form number without dashes, and so is the password until they change it. Tell them in person; nothing is sent." and bordered rows "<name> (student)" / "<name> (guardian)" each with "Issue login" ("Issuing…" → "Login issued"); buttons "Open the student’s record" and "Admit another student".
- States: no-permission card; per-step inline errors; in-place re-sign-in dialog on session loss.
- Source: `admissions/new/admission-wizard.tsx`, `student-step.tsx`, `guardians-step.tsx`, `other-steps.tsx`, `wizard-types.ts`, `students/_lib/guardian-finder.tsx`, `students/_lib/link-flags.tsx`, `guardians/_lib/guardians-ui.tsx`, `guardians/_lib/guardian-lookup.tsx`

#### 6. Guardians — `/guardians`
- Purpose: list and find parents/guardians.
- Used by: manage guardians (principal, office staff). The "Find" button also shows for admit-students holders.
- Shows: header "Guardians", description "Parents and other guardians of the school's students."; filters Search (placeholder "Name or phone"; a typed CNIC gets hint "That looks like a CNIC." + "Use Find by CNIC"), "Reached by" (Any, WhatsApp, Smartphone with data, Keypad phone), CNIC (Any, Recorded, No CNIC), Phone (Any, Recorded, No phone), Login (Any, Has login, No login). Only active (not merged) guardians are listed. Table: Name (sortable link) · CNIC (masked mono, or outline "No CNIC") · Phone (or outline "No phone") · Reached by · Login ("Has login" grey badge / "None") · Added (sortable date).
- Actions: "Find by CNIC or phone" (outline) opens a dialog; "New guardian" (primary) → /guardians/new.
- Dialogs: Find guardian: "Find guardian" / "Search before adding a guardian, so a family is never recorded twice."; "Find by" select (CNIC / Phone) + value field; results as the hits list with names linked; "No guardian has this CNIC."; "Close" / "Search".
- States: "No guardians yet" / "Guardians are added at admission, or here."; "No guardians match" / "Try a different search or filter."; table error/no-permission.
- Source: `guardians/guardian-list.tsx`, `guardians/_lib/guardian-lookup.tsx`, `guardians/_lib/guardians-ui.tsx`

#### 7. New guardian — `/guardians/new`
- Purpose: record a guardian outside an admission.
- Used by: manage guardians (principal, office staff); others get the no-permission card.
- Shows: back link "Guardians"; header "New guardian", description "A guardian with neither CNIC nor phone can be recorded, but cannot be found by lookup or given a login."; card (max 42rem): Full name, CNIC (optional), Mobile phone (optional), "How can this guardian be reached?" radio cards, Email (optional), Address (optional).
- Actions: "Add guardian" (shows "Checking phone…" then "Saving…") / "Cancel". If the phone is already used: bordered alert "A guardian already uses this phone number. Open the record if it is the same person; families often share one phone." with the hits list and "Add as a different person". Duplicate CNIC: field error + "Open existing guardian". Success → guardian record, toast "<name> added."
- States: no-permission; field errors.
- Source: `guardians/new/create-guardian-form.tsx`

#### 8. Guardian record — `/guardians/[id]`
- Purpose: view and edit one guardian, issue a parent login, see linked students.
- Used by: manage guardians (principal, office staff).
- Shows: back link "Guardians"; header = name, description "Guardian" or "Merged record" (plus outline badge "Merged"); merged alert "This record was merged into another guardian and is kept read-only for history. Open the current record". Two columns: "Details" card (Full name; CNIC read-only masked/"Not recorded" with lock note when a login exists; "Add/Replace CNIC (optional)"; contact fields as on create; "Save changes" / "Discard"; merged records are read-only "A merged record cannot be edited.") and "Login" card ("This guardian has a login." / "A merged record cannot be given a login." / "Record the guardian’s CNIC to issue a login: it is the username." / "No login yet." + "Issue login"). Below, heading "Students" and a table: Student (link with view-students rights) · Admission no. · Class · Relationship · Role (badges Primary contact, Fee payer, May log in, Link ended). Empty "No students linked" / "Students are linked to their guardians at admission."
- Actions: Save/Discard; Issue login (dialog text "The username is the guardian’s CNIC without dashes. The password is the same CNIC until they change it. Tell the guardian in person; nothing is sent to them."; success may say "<name>'s existing staff login now covers this guardian too.").
- States: loading; 404 "Guardian not found" / "Find them in the guardian list."; field errors (e.g. phone required while primary contact).
- Source: `guardians/[id]/guardian-detail.tsx`

#### 9. Staff — `/staff`
- Purpose: list everyone the school employs.
- Used by: view staff (principal, office staff).
- Shows: header "Staff", description "Everyone the school employs: teachers, office staff and the principal."; filters Search (placeholder "Name, designation or phone"; a typed CNIC shows a red hint "Staff cannot be searched by CNIC. Search by name, designation or phone."), Status (Any, Active, Suspended, Left; default Active), Role (Any, Principal, Office staff, Teacher), Login (Any, Has login, No login), CNIC (Any, Recorded, No CNIC). Table: Name (sortable link) · CNIC (masked or "No CNIC") · Phone · Designation (or "—") · Roles (outline badges for system and custom roles, or "—") · Login ("Has login" / "None") · Status (Active grey, Suspended red, Left outline).
- Actions: "Staff report" (outline, chart icon) → /staff/report; "New staff member" (primary; add-staff rights) → /staff/new.
- States: "No staff yet" / "Add each member of staff when they are hired."; "No staff match" / "Try a different search or filter."
- Source: `staff/staff-list.tsx`, `staff/_lib/staff-ui.tsx`

#### 10. New staff member — `/staff/new`
- Purpose: create a staff record (no login yet).
- Used by: add staff (principal by default); others see the no-permission card.
- Shows: back link "Staff"; header "New staff member", description "The record is created without a login. Issue a login and give a role from the staff member’s page."; card: Full name, CNIC (optional), Mobile phone, Designation (optional; placeholder "Senior teacher, Accountant…"), Joined on (optional).
- Actions: "Add staff member" ("Saving…") / "Cancel"; duplicate CNIC → "Open existing staff member". Success → staff record.
- Source: `staff/new/create-staff-form.tsx`

#### 11. Staff member record — `/staff/[id]`
- Purpose: one staff member: details, login and roles, teaching assignments, attendance, salary, contracts, permissions.
- Used by: view staff (principal, office staff). `?tab=` preselects a tab.
- Shows:
  - Back link "Staff"; header name, description designation or "Staff member"; right: status badge and "Change status" (status-change rights, not on one's own record).
  - On one's own record: alert "This is your own record. Another member of staff changes your status and roles."
  - Tabs: "Details", "Login and roles", "Teaching assignments" (manage classes), "Attendance", "Salary" (manage contracts or view payroll), "Contracts" (manage contracts), "Permissions" (manage roles; staff with a login; not oneself).
  - **Details**: "Details" card (max 42rem): Full name, CNIC read-only + lock note, Add/Replace CNIC, Mobile phone, Designation, Joined on; "Save changes"/"Discard"; read-only note "You can view this record but not change it." Below (manage staff attendance only) "Biometric device" card: "The number this person uses on the school’s attendance device. Punches with it mark their attendance."; field "Device user id" (hint "Leave blank to clear.") + "Save"; on one's own record shows the value read-only with "Your own device user id is set by another member of staff."
  - **Login and roles**: "Login" card with one sentence ("Has a login, as Teacher, Exam clerk." / "Has a login, with no staff role at present." / "Only an active staff member can be given a login." / "Record the CNIC on the Details tab to issue a login: it is the username." / "No login yet. You cannot give any staff role, so ask your principal to issue it." / "No login yet.") and "Issue login". Then (user-account or role rights) a "Roles" section: checkbox "Show history", button "Give a role" (role rights, active staff, not self); table Role · Given (date time, "· by the platform") · Status ("Current" grey badge / "Ended <date>") · "Remove" outline button. Empty "No current role" / "This login works only once it carries a role. Give one above."
  - **Teaching assignments**: heading, checkbox "Show ended and withdrawn", "Add assignment" (small); note when the person lacks the teacher role. Table: Class ("Class 5 A" or "· all sections", year below) · Teaches (Class teacher / subject name / "Cover" + "Covering for <name>") · Dates ("<date> – open") · Status ("Active today" grey, "Starts <date>" outline, muted "Ended", "Withdrawn", "Not active") · "…" menu: "Arrange cover" (class-teacher rows), "End assignment"/"Withdraw assignment" (red). Empty "No current assignments" / "A class teacher keeps one section's register; a subject teacher teaches one subject to a class."
  - **Attendance**: month view of the staff member's attendance (shared staff-attendance month component: counts line, month heat map, marks list).
  - **Salary**: "Set salary"/"Change salary" button (manage contracts); stack of cards, one per salary structure: title "From <date>" or "<date> – <date>", badges "Replaced the same day" (ghost) / "Self-approved" (outline); lines Basic Rs N, each allowance/deduction "Name (allowance) Rs N" / "-Rs N", reason. "Newer"/"Older" buttons. Empty "No salary recorded" / "Without a salary this person is skipped by the payroll run."
  - **Contracts**: "Add contract" (when none open and not left); stack of contract cards: title "<Type> · <dates>" (Permanent, Fixed term, Probation), status badge (Current grey, Starts later outline, "Expired, not ended" red, Ended ghost; ended cards at 70% opacity), "N days left" / "Last day today" / "Ended its term N days ago" (red when expired), "Nothing changes on its own: renew the contract or end employment.", "Ended on <date> (renewed / employment ended / reason), by <name>", note; buttons "View scan", "Renew", "End contract", "End employment" (red). Empty "No contract recorded" / "Record the terms of employment: permanent, fixed term or probation." (or "This person has left. Re-hire them before adding a contract.").
  - **Permissions**: intro "What <name> can do: their roles’ defaults, minus what is revoked, plus what is granted. Changes count from their next request."; checkbox "Show ended changes"; button "Grant or revoke" (not for principals); alerts "Principals hold every permission; their permissions cannot be changed individually." and "This login carries no staff role at present, so nothing is in force." Three bordered columns with counts: "Role defaults" (each role card: name, badge "System role"/"Custom role", "Archived" red, an expandable "N capabilities" list); "Grants and revokes" (each: badge Grant grey / Revoke red, "Ended", capability name + dotted key, quoted reason, "By <name> · <date>", "Ended by …", "End" button or "Only someone who holds this capability can end it."); "In force" (grouped by uppercase group headings Setup, Access, Students, Guardians, Documents, Staff, Payroll, Attendance, Academics, Finance, Communication; each capability with badge "Whole school"/"Assigned sections" and "From Teacher, Granted").
- Dialogs:
  - Change status (reason): "Change status: <name>", "Currently <status>."; "New status" select (legal moves only); bullet list "What this does" (e.g. leaving: "Every role on their login is ended.", "They are signed out everywhere at once.", "Every teaching assignment is ended.", "Re-hiring later restores nothing: roles and assignments must be given again."); confirm "Mark as <status>" (red for left/suspended).
  - Issue login (staff): "Issue a login to <name>?"; "Role" select (hint "Only the roles you may give are listed."); optional reason; second step if the CNIC already signs in elsewhere: "This CNIC already has a sign-in" with bullets (reset password, clear email, sign out everywhere) and red "Reset and link login".
  - Give a role (reason): "Give a role to <name>", "Role" select with option groups "System roles" and "Custom roles" ("Name (N capabilities)"); note for principal.
  - Remove role (reason, red): "Remove <role> from <name>?".
  - Add a teaching assignment: "Role" (Class teacher / Subject teacher), "Session", "Class", "Section" ("Every section" for subject teachers), "Subject", "First day (optional)", "Last day (optional)"; conflict step "This section already has a class teacher" listing the holder, "Replace class teacher".
  - End/Withdraw assignment (reason optional): "Last day (optional)".
  - Arrange cover: "Arrange cover: <section>"; "Find staff" search, "Covering teacher" select ("Active staff with a login. They must be able to mark registers."), "First day", "Last day", checkbox "Covering for <name>, the class teacher"; "Arrange cover".
  - Salary: "Salary for <name>"; "Basic (Rs a month)", "Effective from", an editable list "Allowances and deductions" (rows: kind select · name · amount · trash icon; "Add a line"), "Reason"; "Save salary".
  - New/Renew contract: "Type", "Starts on" (fixed for renewals), "Last working day" (not for permanent), "Note (optional, staff do not see it)", "Signed contract (optional: JPEG, PNG or PDF, up to 5 MB)"; "Add contract"/"Renew".
  - End contract (reason): "Actual last day"; "Ending a contract changes nothing else: to stop employment, use End employment."
  - Grant or revoke (reason): "Change" select ("Grant — add a capability" / "Revoke — remove one of their roles’ defaults"), "Capability" select grouped by area (only keys the actor holds); warnings about widening scope.
  - End grant/revoke (reason).
- States: loading; 404 "Staff member not found" / "Find them in the staff list."; Permissions no-permission "Only your principal can see and change permissions."; per-tab loading/error/empty.
- Source: `staff/[id]/staff-detail.tsx`, `roles-tab.tsx`, `assignments-tab.tsx`, `salary-tab.tsx`, `contracts-tab.tsx`, `permissions-tab.tsx`, `device-user-card.tsx`, `../../staff-attendance/_lib/staff-attendance-month.tsx`

#### 12. Contracts ending — `/staff/contracts`
- Purpose: contracts ending within 30 days and expired contracts not yet ended.
- Used by: manage staff contracts (principal). Reached from the "Contracts ending" tile on Approvals; not in the sidebar.
- Shows: back link "Staff"; header "Contracts ending", description "Current contracts whose last day is on or before <date>, and expired ones not yet ended. Nothing changes on its own: renew each or end employment."; plain table (not DataTable): Staff member (link to the Contracts tab) · Type · Last day · Status badge · Days left.
- Actions: row link; "Previous"/"Next" buttons.
- States: empty card "No contract is ending" / "No current contract ends within 30 days."; loading/error/no-permission.
- Source: `staff/contracts/ending-contracts.tsx`

#### 13. Staff report — `/staff/report`
- Purpose: attendance, leave and contract standing per staff member over a window (up to a year).
- Used by: view staff (principal, office staff).
- Shows: back link "Staff"; header "Staff report", description "Attendance, leave taken and contract standing of every member of staff over a window of up to a year."; filters From, To (default 1 January to today), search "Staff name"; "<from> to <to>" line. Table: Staff (name link + designation or "No designation") · Present · Late · Absent · On leave · Attendance (%) · Leave taken · Contract (status badge or "None", type) · Ends on (date + outline "Ending soon").
- Actions: "Download CSV" (right-aligned; disabled with no rows).
- States: "Choose both dates." (red); empty "No staff" / "Nobody on the staff matches this name." or "Nobody was on the staff in this window."
- Source: `staff/report/staff-report.tsx`

#### 14. User accounts — `/users`
- Purpose: every login in the school; resets and disabling.
- Used by: manage user accounts (principal, office staff). Inert on a default password.
- Shows: header "User accounts", description "Every sign-in for this school. Accounts are created by the office at admission or hiring."; filters Search (placeholder "Name"; identity hint "Search by name. Identity numbers are not searchable."), Status (All statuses, Active, Disabled), Account type (All types, Staff, Parents, Students), Password (Any password, Still default, Changed), Email (Any email, No email, Has email). Table: Name (sortable; under it the account kind, e.g. "Teacher, Parent") · Status ("Active" grey / "Disabled" red) · Email (masked mono + outline "Not verified", or "No email") · Password (outline "Default" / muted "Changed") · Last sign-in (sortable; or "Never") · actions ("…" menu, or "You" on one's own row).
- Actions (row menu): "Reset password", "Disable account" (red) / "Enable account". Each opens a reason dialog:
  - Reset: "Reset password: <name>", "The password goes back to the default (their identity number digits). Every device they are signed in on is signed out."; a bordered fieldset "Email on this account" with the masked address and radios "Keep this email" / "Clear the email" (required), or "This account has no email, so only the office can reset it."
  - Disable: "They are signed out everywhere and cannot sign in until the account is enabled."
  - Enable: "They can sign in again with their current password."
- States: "No accounts yet" / "Accounts appear here as staff are hired and students are admitted."; "No accounts match" / "Try different filters or clear the search."; default-password state ("Change your password first").
- Source: `users/user-list.tsx`, `users/user-actions.tsx`

#### 15. Custom roles — `/custom-roles`
- Purpose: list school-defined roles.
- Used by: manage user accounts (principal, office staff read); only the principal (manage roles) creates or edits.
- Shows: header "Custom roles", description "Roles your school defines beyond principal, office staff and teacher. Each is a set of capabilities given to staff as one."; filters Search ("Name or key"), Status (Any, Active, Archived; default Active). Table: Name (sortable link) · Key (mono) · Capabilities (count) · Held by ("1 person"/"N people") · Status (Active grey / Archived outline) · Created (sortable).
- Actions: "New custom role" (principal).
- States: "No custom roles yet" / "Create one when a member of staff needs a set of capabilities no system role gives." (or "Your principal creates custom roles."); filtered "No custom roles match".
- Source: `custom-roles/custom-role-list.tsx`

#### 16. New custom role — `/custom-roles/new`
- Purpose: create a custom role.
- Used by: principal (manage roles). Others: no-permission "Only your principal creates custom roles."
- Shows: back link "Custom roles"; header "New custom role", description "Name the role and tick what it allows. You can only tick what you hold yourself."; "Role" card: "Key" (hint "A short code for the role, e.g. accounts_clerk. It cannot be changed later."), "Name". Section "Capabilities" with live count "N selected. Managing roles is never part of a custom role." and the capability checklist: a two-column grid of bordered fieldsets, one per group (Setup, Access, Students, Guardians, Documents, Staff, Payroll, Attendance, Academics, Finance, Communication), each listing checkboxes with plain label and the dotted key in mono; a key the editor does not hold is disabled with "You do not hold this, so you cannot add it."
- Actions: "Create role" ("Saving…"). Key errors: "Use 2–32 lower-case letters, digits or underscores, starting with a letter.", "This key belongs to a system role.", "An active custom role already uses this key." + "Open the role using this key".
- Source: `custom-roles/custom-role-editor.tsx`, `custom-roles/_lib/custom-roles-ui.tsx`

#### 17. Custom role — `/custom-roles/[id]`
- Purpose: view, edit or archive a custom role.
- Used by: read with user-account rights; edit with role rights (principal).
- Shows: back link; header role name, description "Key <key> · held by N people · last changed <date time>"; status badge; "Archive" outline button (principal, active only); archived alert "This role is archived. It gives nothing to anyone and cannot be changed or given again."; same Role card (key read-only) and capability checklist; read-only note "You can view this role but not change it."
- Actions: "Save changes" / "Discard". Removing capabilities opens a reason dialog "Remove capabilities from this role?" listing the removed ones; "Save and remove". Archive (reason, red): "Archive <name>?", "An archived role gives nothing and cannot be given again. Its key becomes free for a new role. There is no undo."; alert if held: "N people hold this role. A role can only be archived once nobody holds it."
- States: loading; 404 "Custom role not found" / "Find it in the custom roles list."
- Source: `custom-roles/custom-role-editor.tsx`

#### 18. Documents (verification queue) — `/documents`
- Purpose: check uploaded student documents.
- Used by: verify documents (principal, office staff).
- Shows: header "Documents", description "Check the documents uploaded for students. A missing or rejected document never stops an admission; it is a query on the student."; filters Status (Awaiting check [default], Verified, Rejected — no "any"), Type (All + types), Class (All + classes of the default year); link button "Incomplete admissions →" at the right. Table: Document (type, "uploader, date time" below) · Student (name link, "Adm. N · Class 5 A") · Status (badge + rejection reason) · actions right-aligned: "Download" (text hidden on mobile), "Verify" (check icon, primary), "Reject" (X icon, outline), or "You uploaded this; another member of staff checks it." Oldest first.
- Actions: Verify (no dialog; toast "<type> verified."); Reject (reason dialog, as on the student record).
- States: "Nothing to check" / "Documents uploaded on a student’s page wait here until someone checks them."; "No verified documents" etc.
- Source: `documents/page.tsx`, `documents/documents-queue.tsx`, `documents/_lib/documents-ui.tsx`

#### 19. Incomplete admissions — `/documents/incomplete`
- Purpose: students admitted in a range whose required documents are missing, awaiting or rejected.
- Used by: document rights (reached from the Documents page).
- Shows: header "Incomplete admissions", description "Students admitted in the range whose required documents are missing, awaiting a check or rejected."; filters "Admitted from" (default 90 days ago), "Admitted to" (today); table Student (link, "Adm. N · class") · Admitted · Documents (badges "Missing: B-Form, Photo" outline, "Awaiting check: …" grey, "Rejected: …" red).
- Actions: "Download CSV".
- States: empty "Every admission is complete" / "No student admitted in this range is missing a required document."
- Source: `documents/incomplete/page.tsx`, `documents/incomplete/incomplete-admissions.tsx`

#### 20. Certificates — `/certificates`
- Purpose: the register of every certificate issued; issue, print, reissue, void.
- Used by: issue certificates (principal, office staff). Void is principal only.
- Shows: header "Certificates", description "Leaving, character, academic and completion certificates, numbered per type. A duplicate keeps the original's number."; filters Type (All, School leaving, Character, Academic, Completion, Other), Status (All, Valid, Voided); "Issue certificate" (primary) at the right. Table (newest first): No. (label, "Duplicate n", "Voided") · Certificate (title, type below) · Student (name link, "Adm. N") · Issued (date, "by <name>") · Dues ("—", "Cleared" grey, "Overridden" outline) · "…" menu: "Print", "Reissue", "Void" (red, principal).
- Dialogs:
  - Issue (two steps): step 1 "Issue a certificate" / "Find the student by name or admission number." with a search field and a scrolling list of matching students (name · class or "Adm. N" · status), "No student matches."; step 2 the issue form: "Issue a certificate", "To <name>. The certificate records the student’s details as they are today; a later change to the student’s record does not alter it."; ghost "Change student"; fields "Certificate" (type), "Academic year" ("Latest year" + the student's years), a per-type explanation line (e.g. leaving: "Only for a student who has been withdrawn, transferred or has completed school, with dues paid or overridden by a principal."), "Title" (Other only), "Conduct (optional)" (placeholder "Good"), "Remarks (optional)"; "Cancel" / "Issue certificate". Refusals shown in the form (e.g. "The student owes Rs N. Collect the dues, or ask a principal to override them on the student’s Fees tab.").
  - Reissue (reason): "Reissue <label>", "Prints a duplicate with the same number and the same details as the original. Say why a duplicate is needed."
  - Void (reason, red): "Void <label>", "Voiding voids the certificate number: this issue and every duplicate of it stay in the register marked void, the number is never used again and it cannot be reissued. It cannot be undone."
- Print opens the server-rendered certificate in a new browser tab.
- States: "No certificates" / "Certificates issued to students appear here, newest first."
- Source: `certificates/page.tsx`, `certificates/certificate-register.tsx`, `certificates/_lib/certificates-ui.tsx`

#### 21. Imports — `/imports`
- Purpose: bring in past results and opening fee balances from CSV, with a preview before commit.
- Used by: shown to publish-results holders (principal). Past results need publish results + define assessments; opening balances need create charges and the principal role, and are off on a default password.
- Shows:
  - Header "Imports", description "Bring in the results and fee balances a school had before it moved onto this system. Every file is checked and shown to you before anything is saved."
  - Without either right: alert "Only the principal imports results and opening balances."
  - "New import" card: description changes by kind (past results: "One file per section and term: admission_no, then one column per subject, named as the class’s subjects are, with the exam mark or Ab. Every student of the section must be listed. No message is sent."; opening balances: "One file per year: admission_no, amount (whole rupees above 0) and an optional note. Each row becomes an "Opening balance" charge, due on the date you choose. A credit is taken at the counter, not imported."). Fields in a 4-column row: "What to import" (Past results / Opening balances), academic year, then "Section" + "Term" (results) or "Due on" (balances); "CSV file" input. File errors "The file is empty.", "The file is larger than 2 MB.", "Choose a .csv file (in Excel: Save As → CSV UTF-8).". Button "Upload and check" ("Checking…").
  - Preview panel (after upload or "View"): card title "<Kind> · <target>", description "<file> · N rows · checked by <name> <date time>"; status badge (Awaiting commit outline, Committed grey, Failed red) and "Close"; outcome alert ("N problems found" red + "Nothing has been saved. Correct the file and upload it again; a file with any problem cannot be committed." / "Every row is valid. Check the table, then commit. Rs N in all…" / "Committed <date>" with "Open the result sheet" / "This preview expired before it was committed. Upload the file again."); "Problems" table Line · Column · Problem (plain-language reasons, e.g. "No student has this admission number", "Not a mark: write a whole number, or Ab for absent"); preview table Line · Student (+ admission no.) · one column per subject "of <max>" with marks or "Ab" (results) or Amount · Note · Paid from advance (balances). Buttons "Commit results"/"Commit balances" ("Committing…") with "Commit before <date time>, or upload the file again."
  - "History" section: DataTable Checked · Kind · For · File · Rows · Status ("N problems" or status) · "View".
- States: "No imports yet" / "Files you upload and check appear here, committed or not."; preview 404 "Import not found".
- Source: `imports/imports-home.tsx`

#### 22. Audit log — `/audit`
- Purpose: who changed what, and when.
- Used by: view the audit log (principal). Refused on a default password.
- Shows: header "Audit log", description "Who changed what, and when. Account and role changes are not listed here; identity numbers, phone numbers and email addresses are masked."; filters From / To (default last 7 days, max 92 days), "Action starts with" (placeholder "payment"); optional chips "Actions by <name>" / "History of <Record> <id>" with X to clear. Filters can arrive in the URL (support banner links here). Table: When · Who (name + small person-search icon button "Only this person's actions", or an outline badge for system actors) · Action (raw action code in a grey mono pill, e.g. `payment.voided`) · Record ("Student 123" linked when the record has a page, plus a history icon button "Only this record's history") · Details (small two-column key/value list: "Reason" and raw detail keys/values, or "—").
- States: filter errors as an alert ("Choose both dates.", "The end date is before the start date.", "Choose at most 92 days.", "Use lower-case letters, digits and _, with at most one dot: payment or payment.voided."); empty "Nothing recorded" / "No action matches these filters in this date range."; default-password state.
- Source: `audit/page.tsx`, `audit/audit-log.tsx`

#### 23. School settings — `/settings`
- Purpose: whole-school settings, payment accounts, biometric device, subscription status and support access.
- Used by: change school settings (principal). Some cards require the principal role in addition.
- Shows: header "School settings", description "Settings that apply to the whole school.", text link "Messaging settings" at the right. A single column (max 48rem) of cards. The first eight cards are one form with one "Save changes"/"Discard" pair at the very bottom:
  1. "Fees" ("Amounts are in whole rupees; the days apply to every month."): "Fee due day" (1st–28th; "Monthly fees fall due on this day."), "Joining cut-off day", "Reminder before the due day" (0–10), "Overdue reminder every" (7–30); divider; checkbox "Charge a late fee" ("One late fee per student per month, under the fine head. Only the principal can waive it."), "Late fees on since <date>."; when on: "Late fee amount (Rs)", "Grace days after the due day".
  2. "Sign-in" ("Staff and guardians always sign in with their CNIC."): checkbox "Students can sign in".
  3. "School week and attendance" ("Changing the week or the periods never rewrites a register already recorded."): "Weekly days off" (seven checkboxes Monday…Sunday), "Periods per day" (1–12), "Amendment window (registers and diary)", "Register deadline" (time), "Absence alert time" (time); divider; checkbox "Tell guardians when a child arrives late"; "A late arrival counts as" (Present / Half a day / Absent, if after a cut-off time) + "Cut-off time"; "Approved leave counts as" (Excused (left out of the attendance percentage) / Absent); "Staff late after (biometric device)".
  4. "Teacher remarks": "Who sees a new remark" (Staff only / Guardians / Guardians and the student), checkbox "Notify guardians of new remarks".
  5. "Expenses and payroll": "Expense approval above (Rs)", "Pay day".
  6. "Staff contracts": "Warn before a contract ends (days)".
  7. "Certificates": "Signed by", checkbox "Print the B-Form number on leaving certificates".
  8. "Required documents": checkboxes per document type.
  Then separate cards with their own actions:
  9. "Where parents can pay" ("An active account lets parents upload a deposit slip, which the office verifies before it counts as paid."): list rows with kind (Bank / JazzCash / Easypaisa), bank name, "title · account no." (mono), "Disabled" badge and reason; "Add account" (header) and per-row "Disable" (principal only, greyed on default password). Empty "No payment accounts" / "Until one is added, parents pay at the school counter only."
  10. "Biometric device": explanation; "A token is set, made <date time>. It is not shown again; replace it if it is lost." or "No token yet: the device cannot send punches."; buttons "Turn off device" and "Create token"/"Replace token".
  11. "ASMS subscription" ("Your school’s plan and its monthly invoice from ASMS."): red notice when overdue or past grace; "Plan" (name, "N SMS a month included" or "Not assigned yet"); "Latest invoice" (Rs amount, Paid/Unpaid badge, "INV-…, October 2026, due <date>" or "None yet"). Read-only.
  12. "ASMS support access" (anchor #support-sessions): explanation; list of sessions: support person's name, badge "Open until <date time>" (solid) or "Closed by support"/"Ended by the school"/"Expired" (grey), "<date time> · ticket <ref> · <reason>", "Ended because: …", link "What support read"; "End access now" (outline, on the open one). Empty "No support access yet" / "ASMS support has never opened access to this school."
- Dialogs: "Add a payment account" (Kind, "Account title", "Account number or IBAN" / "Wallet number", "Bank (optional)"); "Disable <title>" (reason); "Create/Replace the device token?" confirm; "Turn off the biometric device?" (red); "The new device token" (read-only mono field + copy icon, alert "Keep it like a password", "Done"); "End ASMS support access?" (reason, red).
- States: settings form loading skeleton (6 rows); field errors inline; payment accounts no-permission "Payment accounts are shown to staff who handle fees."
- Source: `settings/school-settings.tsx`, `settings/_lib/settings-ui.ts`, `settings/payment-accounts.tsx`, `settings/device-token-card.tsx`, `settings/billing-status.tsx`, `settings/support-sessions-card.tsx`

#### 24. Messaging — `/settings/messaging`
- Purpose: the school's WhatsApp number, what may go by SMS, usage and test messages.
- Used by: change school settings (principal); others see "Messaging settings need the school settings permission. Ask your principal if you need it."
- Shows: header "Messaging", description "How messages reach guardians and staff: WhatsApp, SMS and the app.", text link "School settings". Four cards (max 48rem):
  1. "WhatsApp" ("Messages to guardians go by WhatsApp first. Without a working number they fall back to SMS where your allow list permits."): summary list Status (badge Waiting to connect / Connected / Not working [red] / Disabled), Number (masked mono), Connected through (WhatsApp Web (QR pairing) / WhatsApp Business Cloud API), Last working, Last problem, Replies not read. Provider-change alert "The connection method has changed". Onboarding panel by provider: QR pairing ("Connect the school’s WhatsApp number" / "Connect this number again", instructions "On the school’s phone open WhatsApp, go to Linked devices, choose Link a device and scan the code shown here.", field "School’s WhatsApp number", button "Show pairing code" → a 224px QR image with countdown "Code valid for N seconds. Checking for the connection…" and "Stop"; auto-refreshes 3 times then "The code expired. Show a new one when the phone is ready."), or Cloud API form ("Connect a WhatsApp Business number": "WhatsApp number", "Phone-number ID", "Permanent access token" (password field, "Write-only: it is sent once and never displayed."), "Connect"/"Reconnect" ("Checking with Meta…")). "Disable this number" outline button → reason dialog.
  2. "What may go by SMS" ("SMS is paid per message. Ticked types are sent by SMS to guardians without WhatsApp, or when WhatsApp fails. Everything else reaches guardians by WhatsApp and the app only."): a long vertical checkbox list of message types (e.g. Absence alerts, Late arrival advice, Urgent announcements, Fee due reminders, Payment receipts, Published term results… with " · off by default"), followed by disabled ones " · never sent by SMS"; "Save allow list" / "Discard".
  3. "Messages sent" ("This month and last month. A long SMS is billed as several parts."): table Channel (SMS (billed parts), WhatsApp, App notifications, Email) × this month × last month; three figures "Monthly SMS limit N · set by the platform", "Used this month", "Remaining"; alert when the limit is reached.
  4. "Send a test message": buttons "Send WhatsApp test", "Send SMS test", "Send app test" ("Sending…"); note; status "Test queued. Message reference <id>." or a red refusal (e.g. "Your staff record has no mobile number…").
- States: each card loading/error.
- Source: `settings/messaging/messaging-settings.tsx`, `settings/messaging/whatsapp-card.tsx`, `settings/_lib/settings-ui.ts`

#### 25. Your account — `/account`
- Purpose: the signed-in user's email and password. This is the landing page after sign-in.
- Used by: every signed-in user (staff, parents, students).
- Shows: header "Your account", description "<full name> · <school name>"; two cards (max 42rem):
  - "Email address" ("Password reset links go to this address once it is verified."): "Current: <email>" with badge "Verified"/"Not verified" (or "None"); note "Open the link we emailed to verify it. To get a new link, save the address again."; fields "Email address", "Current password"; button "Save and send verification link".
  - "Password": description "Add and verify an email address first, so you can reset your password if you forget it." (form disabled) or "Changing it signs out your other devices."; fields "Current password", "New password" (hint "8 to 128 characters. Not your identity number."), "Confirm new password"; "Change password".
- States: renders nothing until /me loads (shell shows skeleton); field errors inline ("The passwords do not match.", wrong current password on its field).
- Source: `account/account.tsx`

#### 26. Inbox — `/inbox`
- Purpose: messages the school has sent to the signed-in person.
- Used by: everyone.
- Shows: header "Inbox", description "Messages the school has sent you, newest first."; filters "Show" (Everything, Announcements, Notices) and "Category" (Any, Holiday, Exam, Fee, Event, General). A bordered card list (not a table), 20 per page; each row: 4px left edge (red for urgent), title (medium), date time (right), two-line clamped body (muted), tags (red "Urgent", outline category or "Notice"), "About Ali and Sara" (which children it concerns), paperclip "Attachment". Pagination footer as in tables.
- Actions: click a row → /inbox/[id].
- States: loading skeleton; "No messages yet" / "Announcements and notices from the school appear here."; "No messages match" / "Try a different filter."; error; no-permission.
- Source: `inbox/inbox-list.tsx`, `inbox/_lib/inbox-ui.tsx`

#### 27. Inbox message — `/inbox/[id]`
- Purpose: read one message.
- Used by: the recipient.
- Shows: back link "Inbox"; header = title, "Sent <date time>"; card with red left edge if urgent: tags, "About …", "Until <date>" (expiry); body (pre-wrapped text); attachment buttons "Show picture" (images, loads on click, max 320px tall) and "Download"/"Download PDF".
- States: 404 "Message not found" / "It may have expired. Your other messages are in the inbox."
- Source: `inbox/[id]/inbox-item.tsx`

#### 28. Approvals — `/approvals`
- Purpose: what is waiting for the user's decision; for the principal, also the closest thing to a dashboard.
- Used by: holders of any decision capability (verify payments, confirm cash handovers, approve expenses, approve leave, verify documents, manage staff attendance; result approvers also get a section). Tiles are principal-only.
- Shows: header "Approvals", description "What is waiting for your decision. Open a queue to decide."
  - "At a glance" tiles (principal only), 2 columns mobile / 4 desktop, each a bordered clickable card with a small label, a large number and an optional detail line: "Fee proofs waiting", "Open custody" ("Handovers to count"), "Pending expenses", "Pending leave", "Result sheets", "Today's collections" (Rs), "Outstanding" (Rs, "This academic year"), "Charges voided" ("Last 7 days"), "Contracts ending" ("In 30 days or expired"), "Self-approved expenses" ("This month"). Each links to its page. A figure still loading or failed shows "—".
  - Queue cards (two columns at very wide screens): title + count badge (solid when >0) + "Open queue →" outline button; first 10 rows as a divided list ("Showing the first 10 of N." below), or an empty sentence. Queues and rows:
    - "Deposit slips": "<student> · <class>", "<method>, from <guardian>, sent <date time>", Rs amount, badge "possible duplicate". Empty "No deposit slips are waiting."
    - "Cash handovers": collector, "N payments, handed over <date time>", Rs expected.
    - "Expenses": "No. N · <category>", "<description> · <recorder>, <date>", Rs.
    - "Result sheets": "Class Section · Term" (links to the sheet), badges "own child" (red), "cover"; "Submitted by <name>, <date time>" or "Waiting".
    - "Documents": "<student> · <type>", uploader and date, badge "your upload".
    - "Attendance disputes": "<staff> · <date>", "<from> → <to>: <reason>", badge "your own".
    - "Staff leave": "<staff> · <leave type>", period and working days, badge "needs cover".
- Actions: tile links; "Open queue" per section. No deciding on this page.
- States: loading skeleton; "Nothing for you to approve" / "Deposit slips, cash handovers, expenses, leave, result sheets and documents come here for those who decide them."; error.
- Source: `approvals/page.tsx`, `approvals/approvals-board.tsx`

#### 29. Announcements — `/announcements`
- Purpose: announcements the user has written (or all, for school-wide senders).
- Used by: send announcements to own classes or school-wide (principal, office staff, teachers). A class-scoped sender sees only their own.
- Shows: header "Announcements", description "Notices to families, students and staff. Each person gets one copy, however many children they have."; filters Status (Any, Draft, Scheduled, Sent, Cancelled), Category (Any, Holiday, Exam, Fee, Event, General), Priority (Any, Normal, Urgent), "Written from", "Written to" (error "Cannot be before the start date."), Order (Newest written, Oldest written, Scheduled time, Newest sent). Table: Title (link; audience summary below, e.g. "Class 5 A (parents only), Family: Ahmed") · Category · Priority (red "Urgent" badge or muted "Normal") · Status (Draft outline, Scheduled grey, Sending grey, Sent solid, Cancelled ghost) · Recipients (only when sent) · SMS segments · Written (sortable; date time, and "Sent <…>" / "Goes <…>" / author below).
- Actions: "New announcement" (primary).
- States: no-permission "Announcements are sent by the principal, the office and teachers for their own classes. Messages to you are in your inbox."; "No announcements yet" / "Write one to the whole school, a class, a section or one family." (or "Announcements you write appear here."); filtered "No announcements match".
- Source: `announcements/announcement-list.tsx`, `announcements/_lib/announcements-ui.tsx`

#### 30. New announcement — `/announcements/new`
- Purpose: compose, save as draft, send or schedule an announcement.
- Used by: announcement senders; others see the no-permission card.
- Shows: back link "Announcements"; header "New announcement", description "Families get it once each, on WhatsApp, SMS or the app, whatever their phone allows." A single form (max 48rem):
  - "Title" (hint "The short headline families see first.").
  - "Message" textarea (6 rows) with a live counter "N of M characters · K SMS segments" (or " · not sent by SMS"); red "Over 3 SMS segments; shorten or send as normal."
  - "Audience" section (the audience picker): a row of pill radio buttons "Everyone", "All parents", "All students", "All staff" (school-wide senders only), "A class", "A section", "One student", "One family", "One staff member" (school-wide only); a muted box below to add the chosen kind (year/class/section selects with "Add class"/"Add section", or a search list of students "Student name or admission number", families "Find the family by a child’s name", staff "Staff name or designation"); the chosen audience as chips: name, "N people", a Parents/Students toggle pair on class/section/student chips (a struck-through role is excluded), remove X; a total line "N people in total, each once" / "Counting…"; problems such as "Choose who receives it.", "Use at most 20 audience items…", "Everyone combines with nothing.".
  - "Priority" (Normal: WhatsApp and the app / Urgent: WhatsApp and SMS together) and "Category".
  - "Attachment (optional)" file input or a saved/staged file chip with X; hint "One JPEG, PNG or PDF, up to 5 MB. SMS says “open the app to view it”."
  - Checkbox "Schedule for later" → "Send at (Pakistan time)" datetime; "Expires on (optional)" ("It leaves families’ inboxes after this day.").
  - Live preview box: "N people · M SMS units of R remaining · K segments" plus warnings ("Needs N SMS units; R remain this month. Send as normal, or shorten.", "Nobody is in this audience today.", "The school’s WhatsApp is not connected: families will be reached by SMS or the app instead.").
- Actions: "Save draft" (outline) and "Send…" / "Schedule…" (primary), right-aligned. The send opens a confirm: "Send this announcement now?" / "Once sent it cannot be recalled. A correction is a new announcement." (or "Schedule this announcement?" / "It goes at <time>, to the audience as it stands then. You can edit or cancel it until then."), repeating the preview line, "Urgent: WhatsApp and SMS together." and warnings; "Back" / "Send now" / "Schedule". Success navigates to the detail page with a toast ("Draft saved.", "Scheduled for …", "Sending now. This page shows when it has gone.", "Sent to N people.").
- States: inline field errors and refusal sentences; preview errors under the audience.
- Source: `announcements/announcement-compose.tsx`, `apps/web/components/audience-picker/audience-picker.tsx`, `audience-targets.tsx`

#### 31. Announcement — `/announcements/[id]`
- Purpose: one announcement, its send controls and delivery results.
- Used by: its writer, or school-wide senders.
- Shows: back link "Announcements"; header title, "<Category> · written by you/<name>, <date time>"; actions (draft or scheduled only): "Edit" (outline, pencil) → /edit, "Cancel announcement" (outline), "Send…"/"Schedule…" (draft). Alerts for a refusal and "Sending failed on <date> after several tries, so nobody was sent it. It is a draft again: check it and send it again, or cancel it." Card: status badge, priority, "Holiday notice" badge, "Expired" badge; body text; details grid Audience (list), Sent/Cancelled/Sending/Send time ("<date> to N people", "Going out now. This page updates when it has gone.", "<date>: <reason>", or "Not sent yet"), Expires ("Never"), By SMS ("Not sent by SMS" / "N segments each"); attachment line with "Show picture" and "Download". For sent announcements a "Delivery" card ("What each channel did with the message. Delivered means it reached the phone."): four figures People, Families, Students, Staff; status line "N still going out. This page updates every 30 seconds." or "Finished. N delivered, N failed, N not sent. SMS: N units used, K per message."; table Channel (App notification, WhatsApp, SMS, Email) · Handed over · Delivered · Failed · Not sent; "Why some were not sent" table (No phone or app; SMS off for this type; SMS allowance used; Same phone as another recipient; Withdrawn before sending; Out of date by the time it could go) with counts; "As of <date time>."
- Dialogs: send confirm (as above); "Cancel this announcement?" (reason, red) "Nothing has been sent, and nothing will be. The announcement stays on the list as cancelled."
- States: polls every 3 s while sending and every 30 s while delivery is in progress; 404 "Announcement not found" / "It may have been written by someone else. Find yours in the list."; no-permission sentence as on the list.
- Source: `announcements/[id]/announcement-detail.tsx`

#### 32. Edit announcement — `/announcements/[id]/edit`
- Purpose: change a draft or scheduled announcement.
- Used by: its writer / school-wide senders.
- Shows: the same composer as New announcement, header "Edit announcement", back link "Announcement". If the announcement is sent or cancelled: empty card "This announcement is <status>" / "A sent or cancelled announcement cannot change. Write a new one instead." with "New announcement".
- States: 404 and no-permission as on the detail page.
- Source: `announcements/[id]/edit/announcement-edit.tsx`, `announcements/announcement-compose.tsx`

#### 33. Calendar — `/calendar`
- Purpose: the school's weekly days off and holidays; holiday management.
- Used by: every staff member reads (published holidays only); manage holidays (principal by default) sees drafts and writes.
- Shows: header "Calendar", description "Weekly days off and holidays. Published holidays are announced to families and staff."; "New holiday" (primary; managers). Two underlined tabs "Month" and "Holidays".
  - Month: previous/next icon buttons around the month title (e.g. "October 2026"), ghost "This month" when elsewhere, checkbox "Show cancelled"; line "N teaching days in October 2026" (+ "(informational for past months)"); a 7-column month grid, Monday first (weekday names abbreviated "Mo"/"Mon"), cells at least 80px tall; other-month days and weekly days off greyed; today's date in a filled primary circle; holidays as small truncated buttons inside each covered day (published = light primary fill, draft = dashed primary outline, cancelled = struck through), clicking opens the detail dialog; legend "Published holiday", "Draft, not yet announced", "Weekly day off".
  - Holidays: filters Status (Any, Draft [managers only], Published, Cancelled), Kind (Any, Public holiday, School holiday), From, To; table Dates (sortable) · Name (button opening detail) · Kind · Staff ("Off"/"Working") · Status (Draft outline, Published grey, Cancelled ghost) · "…" menu (managers; not cancelled): "Edit", "Publish" (drafts), "Cancel holiday" (red).
- Dialogs:
  - Holiday detail: name, dates; Status, Kind, Staff ("Staff are off too"/"Staff still work"), Published/Cancelled with who and when, Description, Reason for cancelling; managers get "Cancel holiday", "Edit", "Publish".
  - New / Edit holiday: "New holiday" / "Edit <name>", description "Saved as a draft. Nobody is told until it is published." (published: only description and staff flag can change); overlap alert "Overlaps <name> (<dates>). Open <name>"; fields Name, First day, "Last day (optional)" ("Blank for a single day."), Kind, "Description (optional)", checkbox "Staff are off too" ("Untick for a day without classes on which staff still work."); note "Past dates are allowed, to record a closure afterwards."; "Cancel" / "Create draft" or "Save changes".
  - Publish: "Publish <name>", dates, "Every parent and staff member will be told by WhatsApp, SMS or the app. Dates cannot be changed after publishing." (or the past-dates variant); "Not now" / "Publish".
  - Cancel holiday (reason, red): description varies ("Everyone who was told will receive a cancellation. The dates become school days again." / past / "The draft is withdrawn. Nothing is sent.").
- States: month view loading skeleton in a card; error/no-permission card "The school calendar is for staff."; holiday list "No holidays yet" / "Add the year’s public holidays and vacations. They are drafts until you publish them." (or "Holidays appear here once the school publishes them."); filtered "No holidays match".
- Source: `calendar/calendar-screen.tsx`, `calendar/month-view.tsx`, `calendar/holiday-list.tsx`, `calendar/holiday-dialogs.tsx`, `calendar/_lib/calendar-ui.tsx`

---

**Area: Attendance (students)**

Tab row on all four attendance screens (underline links, each shown only if the user holds a key):
**Registers** (`/attendance`), **Take register** (`/attendance/register`), **Daily summary**
(`/attendance/summary`) — need `attendance.student.mark` or `attendance.student.view_all`;
**Reports** (`/attendance/reports`) — needs `attendance.student.view_all`.

Attendance mark values everywhere: **Present (P)**, **Absent (A)**, **Late (L)**, **On leave (O)**;
a derived day status **Part of the day (½)** when periods disagree. Colours: present = primary
fill, absent = red, late = dark amber, on leave = slate grey, part day = pale amber. Colour is
always paired with the letter.

#### 34. Registers console — `/attendance`
- Purpose: live view of which section registers have and have not been recorded today (or any past day).
- Used by: principal and office staff (`attendance.student.view_all`, office also holds `attendance.student.mark` "all" scope); teachers with `attendance.student.mark` see their own sections.
- Shows:
  - Header: "Attendance" — "Who has recorded today’s registers, and who has not."
  - **Unrecorded tile** (card, auto-refreshes every 60 s): title "N registers not recorded" / "Every register is recorded" / "Registers not recorded" (while loading); subtitle "Today, <weekday date>. Updates every minute." List rows: "<Class> <Section>" bold + grey line "Class teacher <name>" or "No class teacher", plus " · covered by <name>" when a cover is set.
  - **Registers table** with filters: Date (date input, max today), Year / Class / Section (includes closed years), Recorded (Any / Not recorded / Recorded). Columns: Class (sortable), Section (sortable), Registers (badge "k of n" when recorded or outline badge "Not recorded"; extra outline badge "Recorded on a day later declared a holiday"), Recorded by ("<name>, HH:MM" or —), Class teacher (same line as tile), On roll (count), Open. Live-refreshes every 60 s when the date is today.
- Actions:
  - "Record arrival" (outline, door icon; `attendance.student.mark`) → opens the late-arrival dialog.
  - "Take register" (primary, clipboard icon) → `/attendance/register`.
  - Tile row "Record" (outline small) → the register for that section/today.
  - Tile row "Arrange cover" (ghost small; `class.manage`, only when no cover and a class teacher exists) → staff profile, Teaching assignments tab (`/staff/<id>?tab=assignments`).
  - Table row "Open" (ghost) → that register.
- States: tile empty "Nothing is waiting. Sections with no children on roll are not listed."; table empty "No registers for this day" / "Sections with children on roll that day appear here."; invalid date "Choose a date that is not in the future." (red text); standard loading / error / no-permission inside the tile.
- Dialogs:
  - **Record a late arrival** — description "For a child marked absent today who has now arrived. The mark becomes late, and the absence alert to the family is cancelled or corrected." Search box "Name or admission number" (warns in red "Search by name or admission number, not an identity number." if a CNIC/B-Form-like number is typed); result list (max 8 active students: name · class-section or "Adm. <no>"), "No active student matches.", "The search failed. Try again." After picking: a bordered card with name, "Adm. <no> · <class section>", and "Change". "Arrived at" time input (defaults to now). Refusals in a red alert, e.g. "No register has been recorded for <name> today. The register comes first." / "<name> is marked present today — amend the register instead." Buttons: Cancel, "Record arrival" ("Recording…"). Toast "<name> recorded as arrived at HH:MM."
- Source: `apps/web/app/(school)/attendance/page.tsx`, `registers-screen.tsx`, `_lib/arrival-dialog.tsx`, `_lib/attendance-nav.tsx`

#### 35. Take register — `/attendance/register` (query `?section=&date=&period=`)
- Purpose: take or amend one section's register for a date (and a period in period mode).
- Used by: class teacher (own section), cover teacher (for their dates), subject teacher (only in period mode, timetabled periods), office and principal (any section). `attendance.student.mark`; read-only view with `attendance.student.view_all`.
- Shows:
  - Header "Attendance register"; description "<Class> <Section>" once loaded, else "Choose a section and a date to take or read its register."
  - "Your sections:" row of pill toggle buttons (one per section the teacher is assigned to today); a teacher with exactly one section starts on it.
  - Year / Class / Section selects, Date (max today), and in period mode only a "Period" select ("Period 1" … "Period N", N = periods per day).
  - Status line: "Recorded by **<name>** at HH:MM" (or "on <date> at HH:MM") + " · amended by **<name>** …"; or grey "Not recorded yet today. Every child must be marked the first time it is saved."
  - "Read only" alert when applicable, with one of: "You can read this register but not change it." / "This day was declared a holiday after the register was taken. It no longer counts; a single mark can still be corrected." / "This is not a teaching day, so there is no register to take." / "The amendment window has closed for <date>. Ask the principal to make changes."
  - Counts line: "Present n · Absent n · Late n · On leave n · Not marked n" (live as you click) and a hint (hidden on phones) "Keyboard: ↑ ↓ move between children; P, A, L or O marks and moves on."
  - Table, one row per child: Roll (tabular, grey), Name (bold; outline badge "No longer in this section" for a child who moved/left after being marked; ghost badge "Amended"), Mark (four 32 px square buttons P/A/L/O, selected one filled with its colour), Arrived (time input only when Late, else —), Note (text input, 200 chars, disabled until a mark is chosen), Family told (grey phrase list, e.g. "told 09:31 · late advice sent · corrected ×2"; values: told / pending HH:MM / backdated / cancelled: holiday / cancelled: no guardian to tell / cancelled: arrived / late advice sent / late advice pending / corrected ×n / corrections capped), row "…" menu. Unmarked rows that blocked a save are tinted red; changed rows tinted primary.
- Actions:
  - Row keyboard: ↑/↓ move, P/A/L/O (or V) mark and move on.
  - "Mark the rest present" (outline; when any child is unmarked).
  - "Save register" (first save; every child must be marked) / "Save changes (n)" (later saves; disabled with no changes) / "Saving…".
  - Row menu: "Mark history"; "Correct this mark" (inside the window, or for a school-wide holder after it).
  - Saving a change to an already-saved mark first opens the reason dialog.
  - Toast "Register saved: n present, n absent, n late, n on leave." / "Changes saved: …".
- States: no section chosen → card "Choose a section" / "Pick one of your sections, or a class and section above."; empty roster "No children on this register" / "Nobody was on roll in this section on this date."; no permission "You were not assigned to this section on that date. Choose another date or section."; 404 "Not one of your registers" / "This section is not one you teach, or it does not exist. Choose another."; red alert "n children are not marked. Mark every child before saving the register for the first time."; inline "Enter the arrival time of <name> as HH:MM."; refusal sentences such as "Someone else changed this mark to <status> after you loaded it. Check it and try again.", "This class records attendance once a day: its class teacher marks the register, not a subject teacher.", "This is a weekly day off, so attendance is not recorded."; loading skeleton (8 rows).
- Dialogs:
  - **Why are these marks changing?** (reason dialog, min 3 chars) — "A saved mark is corrected, never overwritten: the reason is kept with the change." Lists "<name>: <old> → <new> (note changed)". Confirm "Save changes". Race variant titled **Changed since you loaded** — "Someone saved this register after you opened it. Saving yours changes these marks, so a reason is needed. Cancel to keep theirs."
  - **Mark history** — subtitle student name; list of bordered cards newest first: "<From> → <To> (arrived HH:MM) · note changed", grey "<who>, <date time>", reason text. Empty "Never changed" / "This mark is as it was first recorded."
  - **Correct <name>'s mark** (reason, min 3) — "Now <status>. The change and its reason are kept with the mark." "New mark" P/A/L/O buttons; "Arrived at (optional)" time when Late; confirm "Correct mark". Toast "<name>'s mark corrected."
- Source: `attendance/register/page.tsx`, `register-screen.tsx`, `register-sheet.tsx`, `mark-dialogs.tsx`, `_lib/mark-sheet.tsx`, `_lib/attendance-ui.tsx`

#### 36. Daily summary — `/attendance/summary`
- Purpose: per section per day counts over a date range.
- Used by: holders of `attendance.student.mark` or `attendance.student.view_all`.
- Shows: header "Attendance" — "Each section’s day, counted. Figures can trail the registers by a minute." Filters From / To (default last 7 days, max 92 days), Year / Class / Section. Columns: Date (sortable, default newest first), Class (sortable; "<Class> <Section>" link), Present, Absent, Late, On leave, Part day, Not recorded, Registers ("k of n" + outline badge "updating…" when stale + ghost badge "Not a teaching day").
- Actions: class link → that register for that date.
- States: empty "Nothing counted for these days" / "A section appears once its register has been taken."; range errors in red: "Choose both dates." / "The end date cannot be before the start date." / "Choose at most 92 days."
- Source: `attendance/summary/page.tsx`, `summary-screen.tsx`, `_lib/date-range.tsx`

#### 37. Attendance reports — `/attendance/reports`
- Purpose: absentees and late arrivals of a day, attendance percentages over a range, and discrepancies.
- Used by: principal, office (`attendance.student.view_all`); a teacher who opens it sees the no-access state.
- Shows: header "Attendance" — "Who was absent or late, and who is falling below the attendance they need." Segmented control: **Absent | Late | Percentage | Discrepancies**.
  - Absent / Late: Date (max today), Year / Class / Section, and on Absent a "Day" filter (Any / Absent / Part of the day / On leave). Columns: Name (sortable, link to student), Class (sortable), Roll (sortable), Day (status label), Arrived (Late only), Family told (alert phrases as in the register). Empty "Nobody was absent" / "Nobody was late" — "These figures can trail the registers by a minute."
  - Percentage: From / To (default last 30 days, max 366), Year / Class / Section, "Below (%)" numeric (default 75). Columns: Name (link), Class, Attendance ("92.5%" or grey "No recorded days"), Days ("n recorded of m"). Default sort by percentage. Empty "Nobody is below 75%" / "No students" — "Only students with a recorded day in the range have a percentage." Invalid: "Enter a whole number from 0 to 100, or leave it blank."
  - Discrepancies: From / To (default last 30 days, max 92), Kind (All / Present and absent on one day / Register amended more than once). Columns: Date, Kind, Class, Student (link or —), Period, Present periods ("1, 3"), Absent periods, Amendments. Empty "No discrepancies" / "No pupil was marked both present and absent on a day, and no register was amended more than once."
- Actions: student name → student profile; "Download CSV" (Discrepancies tab only, right-aligned).
- States: range/date errors as above; standard loading/error/no-permission.
- Source: `attendance/reports/page.tsx`, `reports-screen.tsx`, `discrepancies-report.tsx`

**Area: Staff attendance**

#### 38. Staff attendance — day sheet — `/staff-attendance`
- Purpose: record every active staff member's attendance for one day.
- Used by: principal and office staff (`attendance.staff.manage`). Nobody can mark their own row.
- Shows:
  - Header "Staff attendance" — "Record each member of staff for the day. Only the rows you change are saved."
  - Date control: "‹" previous-day icon button, date input (max today), "›" next-day button (disabled on today).
  - Calendar alerts above the sheet: "Weekly day off" — "<date> is a weekly day off, so staff attendance is not recorded."; "<Holiday name>" — "<date> is a holiday for staff, so staff attendance is not recorded." (both make the sheet read-only); or "<Holiday name>" — "Staff work through this holiday, so record their attendance as usual."
  - Filters: search "Name" (warns "Search by name, not an identity number."), "Mark" select (Any / Not recorded / Present / Absent / Late / On leave).
  - Table (50 per page, pagination footer): **Name** (bold name; grey designation or "Staff", plus " · <staff status>" if not active; grey "On approved leave: <leave type>"; on the user's own row "You cannot mark your own attendance. Another member of staff records it." and a grey row tint), **Mark** (P/A/L/O buttons), **Note** (text input, 200 chars), **Recorded** (grey small text "<who> or Biometric device, HH:MM", ghost badge "Amended by <name>", "Punched HH:MM (+n more)" with red badge "Conflict" when the punch disagrees, link "Disputed by the member" → disputes page), row "…" menu.
  - Footer: keyboard hint (hidden on phones) "Keyboard: ↑ ↓ move between people; P, A, L or O marks and moves on." and the Save button.
- Actions:
  - "Device punches" (outline small, header) → `/staff-attendance/punches`; "Disputes" (outline small) → `/staff-attendance/disputes`.
  - P/A/L/O per row, keyboard as the student register.
  - "Save (n)" (disabled with nothing touched; saves rows touched on any page) → toast "Saved. k of n recorded: n present, n absent, n late, n on leave."
  - Changing an already-saved mark → reason dialog (as the register; race text "Someone recorded these people after you opened the day. Saving yours changes their marks, so a reason is needed.").
  - Row menu "Amend with reason" (not on own row).
- States: invalid date "Choose a date that is not in the future."; empty "Nobody to show" / "Active staff who had joined by this date appear here."; loading 8 rows; standard error / no-permission inside the table card; refusals in a red alert.
- Dialogs:
  - **Amend <name>** (reason, min 3) — "Now <status>. The change and its reason are kept with the mark." "New mark" P/A/L/O; "Note (optional)"; confirm "Amend" (disabled if unchanged). Toast "<name>'s attendance amended."
- Source: `apps/web/app/(school)/staff-attendance/page.tsx`, `staff-day-sheet.tsx`, `amend-staff-mark-dialog.tsx`, `attendance/_lib/mark-sheet.tsx`

#### 39. Device punches — `/staff-attendance/punches`
- Purpose: audit one day of biometric device punches and what each did.
- Used by: `attendance.staff.manage` (principal, office).
- Shows: back link "← Staff attendance". Header "Device punches" — "Every punch the biometric device sent for the day, and what it did. A day the office already marked is never changed by a punch." Filters: Date (max today), "Show" (All punches / Unknown device users). Table (50/page): Time ("HH:MM" + grey "in"/"out"), Staff member (name or grey "Nobody"), Device user id (monospace), Result badge — **Made the mark** (filled), **Stored** (outline), **Unknown device user** / **Staff member not active** (red).
- Actions: none beyond filters and paging (read-only).
- States: empty "No punches" / "Nothing came from the device for this day."; invalid date message; loading 6 rows; error / no-permission.
- Source: `staff-attendance/punches/page.tsx`, `punches/punches-day.tsx`

#### 40. Attendance disputes — `/staff-attendance/disputes`
- Purpose: decide staff members' disputes of their own attendance marks.
- Used by: `attendance.staff.manage` (principal, office). Nobody decides their own (principal included). Pending disputes also appear in the Approvals inbox.
- Shows: back link "← Staff attendance". Header "Attendance disputes" — "Staff who think their attendance was recorded wrongly ask here. Approving changes the mark; the change is kept in its history." Filter "Status" (Pending default / Approved / Rejected / Withdrawn / Any). Table (25/page): **Staff member and day** (name, outline badge "your own", grey "<date> · marked by the device"), **Asks** ("<current> → **<requested>**"), **Reason** (text + grey "Raised <date time>"), **Status** (badge Pending filled / others outline; grey "by <name>", "“<decision reason>”"), decision cell.
- Actions: "Approve" (primary small) / "Reject" (outline small) on pending rows; own row shows grey "A colleague decides this". Toasts "Dispute of <name> approved." / "… rejected."; refusals as error toasts ("You cannot decide a dispute of your own attendance. Ask a colleague.", "This dispute was already decided or withdrawn.").
- States: empty "No disputes" / "Nobody is waiting for a decision." (pending) or "None match this filter."; loading; error; no-permission.
- Dialogs:
  - **Approve the dispute?** — "<name>’s mark for <date> becomes <requested>. It now says <current>." "Note (optional)" textarea (500; "Write at least 3 characters, or leave it empty."). Cancel / "Approve" ("Approving…").
  - **Reject <name>'s dispute?** (reason, min 3, destructive) — "The mark stays as it is. Your reason is shown to them." Confirm "Reject".
- Source: `staff-attendance/disputes/page.tsx`, `disputes/disputes-queue.tsx`

#### 41. My attendance — `/my-attendance`
- Purpose: a staff member's own attendance by month, with disputes.
- Used by: every staff member (no capability; staff only).
- Shows: header "My attendance" — "Your attendance as the office or the biometric device recorded it. If a day is wrong, dispute it."
  - Month navigator: "‹" / month title (e.g. "October 2026") / "›", plus "This month" when away from it.
  - Counts line: bold "n unrecorded of m working days" + grey "· Present n · Late n · Absent n · On leave n".
  - **Month heat map**: 7-column calendar grid (weekday headers Mon…), each 48 px cell shows the day number (today underlined) and a coloured letter chip (P/L/A/O/½); "–" for an unrecorded counted day; grey cell "Not counted" (day off / not employed). Legend below: Present, Late, Absent, On leave, Part of the day, "– Not recorded working day", "Not counted".
  - List of the month's recorded days: date, status, grey "by the device", badge "Dispute pending/approved/rejected/withdrawn", ghost "Dispute" button (hidden while one is pending).
  - Card **My disputes** (latest 10): "<date>: <current> → <requested>", grey "Sent <date time> · decided by <name>: “<reason>”", status badge, "Withdraw" (outline small, pending only; no confirm).
- Actions: "Dispute" → dialog; "Withdraw" → toast "Dispute withdrawn."
- States: card empty "You have not disputed any day."; standard loading (6 rows) / error; refusals as toasts ("This day already has a dispute waiting for a decision.").
- Dialogs:
  - **Dispute <date>** — "It says <status>. Say what it should say and why; a colleague decides." "It should say" select (the other three statuses), "Reason" textarea (500) with hint "At least 3 characters. Do not write an identity number." Cancel / "Send dispute" ("Sending…"). Toast "Dispute sent. You will be told the decision."
- Source: `my-attendance/page.tsx`, `my-attendance/my-attendance.tsx`, `staff-attendance/_lib/staff-attendance-month.tsx`, `attendance/_lib/month-heat-map.tsx`
- Note: the same month component is reused on the staff profile's attendance tab (there it lists "<date> <status> “note” marked by <name>, amended").

**Area: Leave**

Leave statuses: **Pending** (outline badge), **Approved** (secondary), **Rejected** (red), **Cancelled** and **Ended early** (ghost). Leave kinds: Casual, Sick, Unpaid, Other.

#### 42. Staff leave (approvers) — `/leave`
- Purpose: decide staff leave requests, record leave on someone's behalf, and manage leave types.
- Used by: principal (`staff.leave.approve` shows the requests section; `school.settings.manage` shows the leave types section). Nobody decides their own leave.
- Shows: header "Staff leave" — "Requests waiting for a decision, and the leave the school offers. Nobody decides their own leave."
  - **Requests** section: "Status" filter (Pending default / Approved / Ended early / Rejected / Cancelled / All). Table: Staff (bold name + ghost badges "Recorded for them", "Self-approved"), Type, Dates ("Mon 12 Oct – Wed 14 Oct" + grey "n working days"), Reason (2-line clamp), Status badge, Needs cover (section names or —), row "…".
  - **Leave types** section: h2 "Leave types" + "The entitlement is per calendar year, pro-rated for someone who joined during it. A type cannot be edited: archive it and add another." Table: Leave type (name + ghost "Archived"), Kind, Days a year (number or "No limit"), Paid (Yes/No), row "…".
- Actions: "+ Record leave for someone" (primary); row menu "Approve", "Reject" (red) on pending; "End early" on approved; "+ New leave type" (outline); type row "Archive" (red). Toasts: "Leave approved." / "Leave approved and cover assigned." / "Leave rejected." / "Leave ended early." / "Leave ended early. Its cover ends the same day." / "Leave ended early. Its cover ended on <date>." / "Leave recorded. It waits for a decision." / "<type> added." / "<type> archived."
- States: requests empty "Nothing waiting" (pending) or "No requests" — "Leave requests from staff appear here."; types empty "No leave types"; refusals as toasts, e.g. "Not enough leave left: n working days.", "This overlaps leave already requested for those days.", "Nobody decides their own leave. Ask a colleague.", "That person cannot mark registers, so cannot cover a class."
- Dialogs:
  - **Approve leave: <name>** — "<type>, <dates> (n working days). The staff member is told." If they are a class teacher during the leave (and the approver holds `class.manage`): bordered box "<name> is class teacher of <sections> during this leave. Choose who marks the register." + "Section" select + "Covering teacher" select ("No cover now" + active teachers). Without `class.manage`: grey note "…Assigning a cover needs permission to manage classes: ask someone who can." "Reason (optional)" textarea. Cancel / "Approve" ("Working…").
  - **Reject leave: <name>** (reason, min 3, destructive) — "The staff member is told. The reason is recorded."
  - **End leave early: <name>** (reason, min 3) — "The last day of leave taken. The later days are freed and the cover ends that day." "Last day of leave" date (bounded to the leave). Confirm "End early".
  - **Record leave for someone** — "For a staff member who phoned in. It still needs a decision." Staff member (select), Type (select), First day / Last day (two dates side by side), Reason (textarea). Cancel / "Record leave".
  - **New leave type** — Name (40), Kind (Casual/Sick/Unpaid/Other), "Days a year (blank for no limit)", checkbox "Paid leave" (forced off for Unpaid). Cancel / "Add".
  - **Archive leave type: <name>** (reason, destructive) — "Requests already made keep it; nobody can request it any more. Archiving cannot be undone."
- Source: `leave/page.tsx`, `leave/leave-screen.tsx`, `leave/_lib/leave-ui.tsx`

#### 43. My leave — `/my-leave`
- Purpose: a staff member's own leave balance and requests.
- Used by: every staff member (no capability).
- Shows: header "My leave" — "Your balance this year and your requests. You are told when a request is decided." Balance cards (3 per row on desktop), one per leave type: grey type name, large number "n of m left" (or "n taken" for unlimited), grey "n pending". Table: Type, Dates (+ working days), Status badge, Note (approver's decision reason or —), row "…".
- Actions: "+ Request leave" (header) → dialog; row menu "Cancel request" (red; pending, or approved and not yet started). Toasts "Request sent." / "Request cancelled."
- States: table empty "No requests yet" / "Requests you make appear here."; balance loading/error shown inside the card grid.
- Dialogs:
  - **Request leave** — "At most 60 days, starting no more than 7 days ago." Type, First day, Last day, Reason (min 3). Cancel / "Send request" ("Working…"). Inline red refusal.
  - **Cancel this request?** (reason, min 3, destructive) — "<type>, <dates>. A cover arranged for it ends too." Buttons "Cancel" and "Cancel the request".
- Source: `my-leave/page.tsx`, `my-leave/my-leave.tsx`, `leave/_lib/leave-ui.tsx`

**Area: Diary**

#### 44. Diary home — `/diary`
- Purpose: pick a section to open its diary (homework and class work).
- Used by: teachers and the principal (`diary.write`; teachers for their assigned sections, principal school-wide). Office staff do not hold it by default, so do not see the diary.
- Shows: header "Diary" — "Homework and class work, written per section and subject." Section "Your sections" (small heading) with one outline button per section assigned today ("<Class> <Section>"). Section "Another section" with Year / Class / Section selects.
- Actions: a section button → `/sections/<id>/diary`; choosing a section in the selects navigates immediately.
- States: no assigned section → card "You are not assigned to a section today" / "Choose a class and section below to open its diary."
- Source: `apps/web/app/(school)/diary/page.tsx`, `diary/diary-home.tsx`

#### 45. Section diary — `/sections/[id]/diary`
- Purpose: read and write a section's diary entries for a day or a week.
- Used by: the section's teachers (class teacher and cover any subject; a subject teacher only their subjects) and school-wide `diary.write` holders (principal).
- Shows:
  - Back link "← Diary". Header "<Class> <Section> diary" (or "Section diary") — "Homework and class work by subject. Families are told of an entry written for today."
  - Controls: segmented **Day | Week**; "‹" / date input labelled "Date" or "Week of" / "›" (step 1 or 7 days); ghost "Today" when away from today.
  - Entries grouped by date (h2 "<weekday date>"), then by subject, one **card** each: subject name bold + outline badge "Edited"; topic (larger text); "Homework" label + text; "Learning outcome" label + text; grey footer "By <teacher>" and "Due <date>" (dark when not yet past); attachment row with paperclip icon "PDF, 120 KB" / "Image, …", ghost "Show picture" / "Hide picture" (images only; the picture loads only when asked, max 320 px tall), ghost "Download".
  - On a card the user cannot edit any more: grey "The edit window closed on <date>; ask the principal."
- Actions: "+ New entry" (header) → dialog; card "Edit" (outline small) → edit dialog; Show picture; Download (file saved). Toasts "Entry written." / "Entry saved."
- States: empty day "Nothing written for <date>" / week "Nothing written this week" — "Entries appear here as teachers write them."; 404 "Not one of your sections" / "This section’s diary is not open to you, or it does not exist."; no permission "The diary is kept by the section’s teachers and the principal."; invalid date "Choose a date."; loading 4 rows.
- Dialogs:
  - **New diary entry** / **Edit <Subject>, <date>** — description: new "Families are told of an entry dated today, in the app. One entry per subject per day."; edit inside window "Editable until <date>. Families are not told about edits."; after window "The edit window closed on <date>. A change now needs a reason." Fields: Date + Subject (new only, side by side; subject list limited to what the teacher teaches), Topic (one line, 500), "Homework (optional)" (textarea 1000), "Learning outcome (optional)" (500), "Due on (optional)" date, "Attachment (optional)" (native file input; once chosen a bordered row "<file name> (size)" or "Saved PDF/picture" with an × remove button; hint "One JPEG, PNG or PDF, up to 5 MB." / "Uploading…"), and when applicable "Reason for the change" (required after the window) or "Reason (optional)". Buttons Cancel / "Write entry" or "Save changes" ("Saving…"). Errors inline per field, e.g. "Write the topic.", "Keep the topic on one line.", "Remove the identity number.", "A diary entry cannot be dated in the future. Set a due date instead.", "The due date cannot be before the entry’s date.", "Choose a JPEG, PNG or PDF file.", "The file is larger than 5 MB.", "Already written for this date and subject." (+ outline button "Open the existing entry", which shows a brief "Opening the entry" state then switches to its edit form), "You do not teach this subject in this section on that date."
- Source: `sections/[id]/diary/page.tsx`, `section-diary.tsx`, `diary-entry-dialog.tsx`, `diary/_lib/diary-ui.tsx`

**Area: Marks**

Assessment kinds shown as "<Daily|Weekly|Monthly|Other> test" or "Exam". Maximum marks 1–1000, whole numbers.

#### 46. Marks home — `/marks`
- Purpose: list the class tests and exams of the user's sections; create a class test.
- Used by: teachers (`marks.enter`, their sections and subjects); principal / anyone with `marks.view_all` sees the whole school.
- Shows: header "Marks" — "Class tests and exams of your sections. Open one to enter or read its marks." "Section:" row of pill toggles ("All" + one per assigned section). Table (no pagination; latest 50): Held on, Name (link, + grey kind e.g. "Weekly test", outline badge "Locked"), Section, Subject, Max (right-aligned), Marked (count, right-aligned). Footer note when more exist: "Showing the 50 most recent of n. Filter by section to see others."
- Actions: "+ New test" (header; `marks.enter` and teaches a subject in a section) → dialog; test name → `/marks/<id>`.
- States: empty "No tests yet" / "Create a class test, or wait for the term’s exams to be set up." (creator) or "Nothing to show for your sections."; loading 6 rows; error; no-permission.
- Dialogs:
  - **New test** — "A class test in one of your sections, for a subject you teach there." Section (select of own sections), Subject (select; only subjects they teach; "Loading…"), Type (Daily / Weekly / Monthly / Other) + Held on (date) side by side, Name (placeholder "Fractions weekly test", 80), "Maximum marks" (default 20). Cancel / "Create test" ("Creating…"). Success toast "<name> created." and opens the grid. Errors e.g. "The date is not inside a term of the academic year.", "Enter a whole number.", "At most 1000."
- Source: `apps/web/app/(school)/marks/page.tsx`, `marks/marks-home.tsx`, `marks/_lib/marks-ui.ts`

#### 47. Marks grid — `/marks/[id]`
- Purpose: enter, read and correct the marks of one test or exam.
- Used by: the subject teacher (`marks.enter`); principal reads (`marks.view_all`) and can excuse absences (`result.approve`).
- Shows: back link "← Marks". Header "<test name>"; description "<kind> · <Class> <Section> · <Subject> · <date> · out of <max>". Count line "k of n marked · m unsaved". "Read only" alert with one of "This assessment has been voided." / "Locked: the result sheet for this term has been submitted." / "You can read these marks but not enter them: you do not teach this subject in this section." "Changed elsewhere" alert: "Someone else saved a mark for <names> after you opened this test. Yours was not saved; their mark is shown. Enter yours again to replace it." Table: Roll, Name (+ badges "Excused" outline, "Your child" ghost, "Correction waiting" outline), "Mark (out of N)" (numeric input 96 px; Enter/↓/↑ move between rows), Absent (native checkbox; disables the mark input), actions column.
- Actions: "Save marks (n)" ("Saving…"; disabled with nothing changed or an invalid value; inline "Enter a whole number from 0 to N for <name>."); row ghost buttons "Excuse" (absent, not excused, `result.approve`), "Request correction" (locked + published, `marks.enter`), "Withdraw correction" (own pending correction). Toasts "n marks saved.", "Absence excused.", "Correction sent. The principal decides it; the mark changes once approved.", "Correction withdrawn. The mark stays as it was."
- States: 404 "Not one of your tests" / "This test is not in your sections and subjects, or it does not exist."; empty "No students" / "Nobody was on roll in this section on the test's date."; loading 8 rows; error in red alert (e.g. "A mark cannot be more than the maximum of 50.").
- Dialogs (all reason dialogs, min 3):
  - **Excuse <name>'s absence** — "An excused absence does not count against the student's result." Confirm "Excuse absence".
  - **Correct <name>'s mark** — "The result is published. A correction is decided by the principal; once approved the report card is reissued and the family told." Fields "Corrected mark (out of N)" + "Absent" checkbox. Confirm "Send correction".
  - **Withdraw your correction of <name>'s mark** — "The correction is closed undecided and the mark stays as it was. You can ask again later." Confirm "Withdraw correction".
- Source: `marks/[id]/page.tsx`, `marks/[id]/marks-grid.tsx`

**Area: Results**

Result sheet statuses: **Draft** (outline badge), **Waiting for approval** (`submitted`, secondary), **Returned** (red), **Approved** (secondary), **Published** (filled primary). A sheet is per section per term, or the year's "Final result". A sheet can have versions (v2, v3 … after corrections).

#### 48. Result sheets — `/results/sheets`
- Purpose: list section result sheets and open (create) one.
- Used by: class teachers and covers (their sections; `marks.enter`), principal (`marks.view_all`, `result.approve`).
- Shows: header "Result sheets" — "A section's term result: the class teacher submits it, the principal approves and publishes it." Filters: Year (defaults to the current year), Term ("All terms", each term, "Final result"), Status ("Any status" + five statuses). Table (latest 50, no pagination): Section (link "<Class> <Section>"), Term (name + grey "v2"), Status badge, Submitted ("<date time> · <name>" or —), Notes (badges "Cover" outline, "Self-approved" outline, "Own child" red).
- Actions: "+ Open a sheet" (header, shown to everyone on the page) → dialog; section link → sheet.
- States: empty "No result sheets" / "A class teacher opens the section's sheet once the term's marks are in." (not wrapped in a card); loading 6 rows; error; no-permission.
- Dialogs:
  - **Open a result sheet** — "Choose the section and the term. An open sheet is reopened, not duplicated." Section select ("Choose a section"; class teachers/covers see their own sections, `assessment.define` holders every section of the year), Term select ("Choose a term", terms, "Final result (the year)"). Note "You are not the class teacher of a section today." when no choice. Error alert e.g. "This section already has an open sheet for the term." Cancel / "Open sheet" → navigates to the sheet.
- Source: `apps/web/app/(school)/results/sheets/page.tsx`, `sheets/results-home.tsx`, `results/_lib/results-ui.ts`

#### 49. Result sheet — `/results/sheets/[id]`
- Purpose: preview, remark, submit, approve/return and publish one section's term result; print report cards.
- Used by: class teacher (remarks, submit), principal (`result.approve` approve/return; `result.publish` publish; `marks.view_all` print).
- Shows:
  - Back link "← Result sheets". Header "<Class> <Section> · <Term or Final result>"; description "A preview from the marks entered so far. Nothing is stored until the sheet is approved." (preview) or "The results stored at approval: what the report card prints." (stored).
  - Status line: status badge, outline "Version n", grey "Submitted <date time> by <name> (covering)", "· Published <date time>", "· Tests 20 %, exam 80 %, pass at 40 %".
  - Alerts: red "Returned by <name>" + reason; "A parent on this sheet" — "<user> entered marks / wrote the remark / submitted the sheet / approves the sheet — and is a guardian of a student on it."; "Approved by its own submitter, the school's only principal."; red "The term exam is not set up for n subject(s) of this section."; red "n marks are missing. Enter a mark or an absence for every student before submitting."
  - **Wide matrix table**: Student (name, grey "Roll n · <admission no>", link "Print card", red badge "n missing", outline "Own child") | one column per subject ("obtained/max" + grey grade below, or —) | Total ("obtained/max") | Percent | Grade (+ red badge "Fail") | Position ("3 / 41") | Attendance (%) | Remark (2-row textarea per student, min width 256 px, when editable; else text).
- Actions (header, right): "Save remarks (n)" (outline), "Submit for approval" (disabled while remarks unsaved), "Return" (outline; submitted or approved), "Approve", "Print report cards" (outline; stored rows; opens a new browser tab), "Publish". Toasts "Remarks saved.", "Sheet submitted for approval.", "Sheet approved.", "Results published. Families are being told.", "Sheet returned to the class teacher."; refusals as error toasts, e.g. "Some marks are missing (n). Enter a mark or an absence for every student first.", "You submitted this sheet: another principal decides it.", "Publish every held term of the year for this section first."
- States: 404 "Not one of your sheets" / "This sheet is not in your sections, or it does not exist."; empty "No students on this sheet" / "The section has no student enrolled on the term's last day."; loading 8 rows.
- Dialogs:
  - **Return the sheet** (reason, min 3) — "The class teacher sees your reason; the section's tests unlock for changes." Confirm "Return sheet".
- **Printable report card** (server-rendered, scriptless HTML in a new tab; "Print card" = one student, "Print report cards" = every live card of the sheet, one per page). Plain black-on-white, system font, max 760 px wide. Prints: centred school name (h1); "Report card · <term> · <academic year>" (h2); optional boxed stamp "Revised on <date>", red boxed "SUPERSEDED: a corrected version of this result exists", or "Imported from the school's earlier records"; a who-table (Student, Admission no., Class "<Class> <Section>", Roll no.); marks table (Subject with a boxed "Ab"/"Ex" marker where applicable, Obtained, Max, Percentage, Grade; a bold Total row with an overline); the legend "Ab: absent from the exam, counted as 0. Ex: absence from the exam excused; the subject is composed from the tests taken." when any marker is shown; summary table (Result: Passed / Not passed / —, Position "n / m" and Attendance % when the year shows them); "Class teacher's remark" in a light box (when shown); two signature lines "Class teacher" and "Principal". A sheet with nothing stored prints "No results are stored on this sheet."
- Source: `results/sheets/[id]/page.tsx`, `sheets/[id]/result-sheet.tsx`, `apps/api/src/modules/results/result-print.ts`, `apps/api/src/common/print-view.ts`

#### 50. Mark corrections — `/results/corrections`
- Purpose: decide (or withdraw) corrections to marks on published results.
- Used by: principal (`result.approve` decides), teachers who asked (`marks.enter` withdraw); readable with `marks.view_all`.
- Shows: header "Mark corrections" — "Changes to marks on published results. Approving one issues a revised report card and tells the family." Tabs as a row of small buttons (selected = filled): **Waiting | Approved | Rejected**. Table (latest 50): Student (name + grey "<Class> <Section> · <admission no>"), Assessment (name + grey "<subject> · <term> · <date>"), Mark (old value struck through in grey, new value bold below: "12 / 20", "Absent", "Absent (excused)"), Reason, Asked by (name + grey date time + badge "Approved by <name>" / red "Rejected by <name>" / "Withdrawn"), actions.
- Actions: "Approve" (one click, no confirmation) / "Reject" (outline) for deciders; "Withdraw" (outline) for the requester. Approve toast "Approved. <name>'s revised result is published and the family is told." (or "Approved. The result did not change.") with a toast action "Print card". Other toasts "Correction rejected. The mark stays as it was.", "Correction withdrawn. The mark stays as it was."; refusals e.g. "This is your own child: another principal decides it.", "You asked for this correction: someone else decides it."
- States: empty Waiting "Nothing waiting" / "Teachers ask for a correction from a locked mark in the marks grid."; other tabs "None yet" / "Decided corrections appear here."
- Dialogs: **Reject the correction for <name>** (reason, min 3) — "The teacher sees your reason; the mark stays as it was." / **Withdraw your correction for <name>** — "The correction is closed undecided and the mark stays as it was."
- Source: `results/corrections/page.tsx`, `corrections/corrections-screen.tsx`

#### 51. Result reports — `/results/reports`
- Purpose: pass rates, averages, grade distribution and the class merit list from published results.
- Used by: principal (`marks.view_all`).
- Shows: header "Result reports" — "Pass rates, averages and grades from the published results." Underline tabs **Section summary | Subject | Merit list**; Year filter under the tabs.
  - Section summary: Term (terms + "Final result"), Section ("<Class> – <Section> · version n", or "None published"). Four stat tiles (2×2 on phones, 4 across on desktop): Students, Passed, Not passed, Average. Card titled "<Class> – <Section> · <term>" with "Grades: A+ 3 · A 7 · …" and a table Subject | Assessed | Passed | Not passed | Average | Grades. Empty: "Choose a published section sheet" / "Pick a term, then a section."
  - Subject: Term, Class, Subject. Card "<subject> · <class> · <term>" — "n assessed · average x%"; table Section (+ grey "· not yet published") | Assessed | Average | Highest | Lowest (names with percentages). Empty: "Choose a term, class and subject" / "The report compares the class’s sections."; "No results yet" / "No section of this class has an approved result for the term."
  - Merit list: Class, Term. Grey line "<Class> · <Term> · Ranked <date time>, after a section published / a correction / past results were imported". DataTable (25/page): Position ("3 of 41"), Student (link), Admission no., Section, Percent, Grade. States: "Choose a class and a term" / "The merit list ranks the whole class across its sections."; "This class does not hold this term" / "<class> skips <term>."; "Ranking pending" / "Waiting for sections B, C to publish."; "Nobody ranked" / "The class had no pupils with a published result for this term."
- Actions: "Download CSV" on every tab (right of the filters); student link → profile.
- Source: `results/reports/page.tsx`, `reports/result-reports.tsx`, `reports/merit-list.tsx`

**Area: Promotion (year end)**

Promotion outcomes: **Promote**, **Detain (repeat)**, **Complete (alumni)** (final class only), **Not continuing**. Sheet statuses: Not opened (grey text), **Open · n undecided** (outline), **Applied** (secondary), **Cancelled** (outline).

#### 52. Promotion — `/promotion`
- Purpose: every section of a year with its promotion sheet's state; open a sheet.
- Used by: principal (`assessment.define`; cancel needs the principal role).
- Shows: header "Promotion" — "At year end each section's final result proposes promote, detain or complete; apply the sheet to move students into the next year." Year filter. Table (all sections, no pagination): Section ("<Class> <Section>"), Promotion sheet (status as above), Into (target year name or —), Students (count, right), actions.
- Actions: "View" (text link) → `/promotion/<id>`; "Open sheet" (outline small; when no open or applied sheet) → dialog.
- States: empty "No sections" / "This academic year has no classes or sections." (not in a card); loading 6 rows; error.
- Dialogs:
  - **Open the promotion sheet of <Class> <Section>** — "Proposals come from the approved final result. The next year, its classes and each class's next class must exist first." "Promote into" select (planned/active years, next one first; "No planned or active year"); note "Create the next academic year under Academic structure first."; error alert e.g. "Approve the section's final result (or its only term's result) before opening its promotion sheet." Cancel / "Open sheet" ("Opening…") → navigates to the sheet.
- Source: `apps/web/app/(school)/promotion/page.tsx`, `promotion/promotion-home.tsx`, `promotion/_lib/promotion-ui.ts`

#### 53. Promotion sheet — `/promotion/[id]`
- Purpose: decide each student's outcome and target class/section, then apply the whole section at once.
- Used by: principal (`assessment.define`).
- Shows: back link "← Promotion". Header "Promotion · <Class> <Section>"; description "<year> into <target year> · opened by <name> <date time>". Alerts: "Applied <date time>" — "The students below were moved by <name>. The sheet can no longer change."; "Cancelled" — "Nobody was moved. The decisions below are kept for the record; the section can open a new sheet."; "<target year> has no classes yet" — "Create its classes and sections, and set each class's next class, before deciding promote or detain."; red save errors. Table, one row per student: **Student** (name; grey "<admission no> · Roll n"; badges "Suspended" outline, "Fees owed" red, "Result corrected: decide again" red, "Result revised after apply" outline, "Skipped (left before apply)" outline), **Result** ("72.5% · B Passed" in grey or "Failed" in red; "Not assessed" / "No result"), **Proposed** (outcome label), **Decision** (select "Choose…" + outcomes, when open), **Into** (two selects "Default class" / "Default section" for promote or detain; else "<class> <section>" or —), **Reason** (text input; placeholder "Required: why differ from the proposal" when overriding, else "Optional").
- Actions (header, open sheets only): "Cancel sheet…" (ghost; principal), "Save changes (n)" (outline), "Apply…" (primary; disabled while changes are unsaved or anyone is undecided). Toasts "Decisions saved.", "Promotion sheet cancelled.", "<Class> <Section> is promoted into <year>."
- States: loading 8 rows; error; refusal sentences such as "Decide every student first (n still undecided).", "n result(s) were corrected since the sheet read them: decide those students again.", "A suspended student cannot be marked as not continuing: reactivate them first."
- Dialogs:
  - **Cancel this promotion sheet?** — "Nobody is moved. The sheet and its decisions are kept for the record, and <Class> <Section> can open a new sheet." Textarea (placeholder "Why is the sheet cancelled?", min 3). Buttons "Keep the sheet" / red "Cancel sheet" ("Cancelling…").
  - **Apply the promotion sheet?** — "Each enrolment of <year> closes on the year's last day; promoted and detained students start in <target year> without a roll number; completed students become alumni; students not continuing are withdrawn. This cannot be undone." Cancel / "Apply" ("Applying…").
- Source: `promotion/[id]/page.tsx`, `promotion/[id]/promotion-sheet.tsx`

**Area: Academic structure**

One area with a shared page header "Academic structure" — "Sessions, classes, sections, subjects, terms and result rules." and an underline tab row: **Academic years** (`/academics/years`, the default; `/academics` redirects there) | **Classes** | **Subjects** | **Terms and results**. Every staff member can read it; writes need the capability named per screen. Year statuses: **Planned** (outline), **Active** (secondary), **Closed** (ghost). Archived classes/sections/subjects carry a ghost "Archived" badge. Attendance mode labels: "Once a day" / "Every period".

Shared **Archive <noun>: <name>** dialog (class, section, subject; destructive): "An archived <noun> keeps its history but cannot be edited or restored. A reason is optional." Reason optional (3–500 when given). Toast "<name> archived."

#### 54. Academic years — `/academics/years`
- Purpose: create, edit, activate and close academic years (sessions). Several can be active at once.
- Used by: all staff read; principal writes (`academic_year.manage`).
- Shows: "Status" filter (All statuses / Planned / Active / Closed). Table (25/page): Name (sortable), Starts (sortable), Ends, Status badge, row "…".
- Actions: "+ New academic year"; row menu "Edit", "Activate" (planned only; immediate, no confirm; toast "<name> is now active."), "Close year" (red).
- States: empty "No academic years yet" / "Create a session, such as 2026-27, then add its classes." (or "No academic years match" / "Try a different status.").
- Dialogs:
  - **New academic year** / **Edit <name>** — "The year starts as planned. Activate it when its classes are ready." / "Name and dates can change until the year is closed." Name (hint "For example 2026-27 or Sept 2026."), Starts on + Ends on (side by side). Errors "End after the start date.", "A session can span at most 731 days." Buttons Cancel / "Create year" or "Save changes".
  - **Close <name>?** (plain confirm, no reason) — "A closed year cannot be reopened. Its classes and sections can no longer be edited, and no new classes can be added to it." Refusals inside: "Students are still actively enrolled in this year. Promote, transfer or withdraw them before closing it." or "Apply the promotion sheet of every section before closing the year. Still open: <sections>. Go to Promotion" (link). Cancel / red "Close year permanently".
- Source: `apps/web/app/(school)/academics/layout.tsx`, `academics/page.tsx`, `academics/years/page.tsx`, `years/academic-years.tsx`, `academics/_lib/academics-ui.tsx`

#### 55. Classes — `/academics/classes` (`?year=` preselects)
- Purpose: a year's classes.
- Used by: all staff read; `class.manage` writes (principal).
- Shows: "Academic year" select ("<name> (active)"), "Show archived" checkbox. Note for a closed year: "<year> is closed. Its classes are kept for the record and cannot be changed." Table (25/page): Class (sortable link + "Archived"), Order (sortable number), Attendance ("Once a day" / "Every period"), row "…".
- Actions: "+ New class"; row menu "Edit", "Copy sections from…", "Archive" (red); class link → class detail.
- States: no years → "No academic years yet" / "Classes belong to an academic year. Create one first." + outline button "Go to academic years"; empty "No classes in <year>" / "Add the classes this session teaches."
- Dialogs:
  - **New class** / **Edit <name>** — "Each class belongs to one academic year. Add its sections after creating it." Academic year (select; locked with hint "This class already has sections or students, so its year cannot change."), Name (hint "For example Class 5."), "Display order" (hint "Lower numbers are listed first."), "Attendance is taken" (Choose… / Once a day / Every period; no default). Cancel / "Create class" or "Save changes".
  - **Copy sections into <class>** — "Every section of the chosen class is copied with its capacity. Sections <class> already has are skipped." Academic year select, "Copy from class" ("Choose a class…" / "No other classes in this year" / "Loading classes…"). Cancel / "Copy sections". Result step **Sections copied into <class>**: "Created n sections: A, B." / "No new sections were created." + grey "Skipped, already in <class>: …". Button "Done".
- Source: `academics/classes/page.tsx`, `classes/class-list.tsx`, `classes/class-dialogs.tsx`

#### 56. Class detail — `/academics/classes/[id]`
- Purpose: a class's sections, the subjects it takes (report-card order) and its promotion link.
- Used by: all staff read; `section.manage` (sections), `class.manage` (copy, subjects, promotion link).
- Shows: back link "← Classes". Heading "<class name>" (+ Archived) with grey line "<year> <status badge> · Attendance once a day". Read-only note: "This class is archived. Its sections are kept for the record and cannot be changed." / "<year> is closed. Its sections cannot be changed." "Show archived" checkbox. **Sections** table: Section (sortable, + Archived), Capacity (number or grey "Not set"), row "…". **Subjects** section (h2 "Subjects" — "The same for every section of the class, in the order the report card prints them."): table Subject (name + grey code), "Exam out of". **Promotion at year end** bordered box: "This is the final class: a student who passes completes school." / "A student who passes is promoted to <class>." / "No next class is set yet."; editors see a checkbox "This is the final class (passed students complete school)", or selects "Next class's year" and "Next class" (None + classes), and "Save promotion" (outline). Toasts "<class> is the final class." / "Promotion from <class> saved."
- Actions: "Copy sections from…" (outline), "+ Add section", section row "Edit" / "Archive", "Edit subjects" (outline).
- States: 404 "Class not found" / "Find it in the classes list."; sections empty "No sections yet" / "Add sections one by one, or copy them from another class."; subjects empty "No subjects yet" / "Choose the subjects this class takes."
- Dialogs:
  - **Add section** / **Edit section <name>** — "Capacity is for reference; it does not limit admissions." Name (hint "For example A or Blue.", 20), "Capacity (optional)" (1–200). Toast "Section <name> added/saved."
  - **Subjects of <class>** (wider dialog) — "Order is the report card's order. A removed subject is archived, not deleted, and needs a reason." Numbered list: position, subject name, "exam out of" number input, ↑ / ↓ / trash icon buttons. "Add a subject" select + "Add" (outline). When any is removed: "Why are <names> removed?" textarea. Error "Exam marks are a whole number from 1 to 1000." Cancel / "Save subjects". Toast "Subjects of <class> saved."
  - Copy sections, Archive section (as above).
- Source: `academics/classes/[id]/page.tsx`, `[id]/class-detail.tsx`, `[id]/class-subjects.tsx`

#### 57. Subjects — `/academics/subjects`
- Purpose: the school-wide subject list (shared by every class and year).
- Used by: all staff read; `subject.manage` writes.
- Shows: search "Name or code" (2+ characters), "Show archived" checkbox. Table (25/page): Subject (sortable + Archived), Code (sortable, monospace capitals or —), row "…".
- Actions: "+ New subject"; row "Edit", "Archive".
- States: empty "No subjects yet" / "Subjects are shared by every class and year."; filtered "No subjects match" / "Try a different name or code."
- Dialogs: **New subject** / **Edit <name>** — "Subjects are shared by every class and academic year." Name (100), "Code (optional)" (hint "For example MATH-5. Stored in capitals."; error "Up to 20 letters, digits or dashes."). Cancel / "Add subject" or "Save changes".
- Source: `academics/subjects/page.tsx`, `subjects/subject-list.tsx`

#### 58. Terms and results — `/academics/terms`
- Purpose: a year's terms (with weights and classes they are not held for) and the year's result rules.
- Used by: all staff read; `assessment.define` writes (principal).
- Shows: "Academic year" select. Two stacked cards:
  - **Terms** — "Each term ends in an exam; its weight is its share of the final result. A term can be marked not held for a class (a nursery with no mid-term, say)." Table: Term, Dates ("<start> – <end>"), "Weight in final result" (%), "Not held for" (outline class badges with the reason as a tooltip, or grey "Every class"), row "…". Line under it: "Term weights add up to 100%." (grey) or red "Term weights add up to 80%. Make them add up to 100% before the final result is composed."
  - **Result rules** — "How a term result is composed, graded and passed, and what the report card shows. Frozen once a result sheet of the year is approved." Form: Class tests (%), Term exam (%), Pass mark (%) in three columns; "A student passes when" select ("Every assessed subject at or above the pass mark" / "The overall percentage at or above the pass mark"); **Grade bands** editor — hint "Highest first. A percentage at or above a band's minimum earns its grade; the last band starts at 0."; rows "[grade] from [min] %" + trash icon; "+ Add band" (max 12); checkboxes with hints: "Show position in class" ("Ties share a position (1, 1, 3)."), "Show attendance" ("The term's attendance percentage."), "Show the class teacher's remark" ("Written on the result sheet before submission."), "Withhold the report card until dues are cleared" ("The family still gets the result message; the principal may override."), "Tell families when a class test is marked" ("By the app only, never SMS. Marks are visible in the app either way.").
- Actions: "+ Add term" (max 6), row "Edit", "Not held for a class…", "Held for <class> again"; "Save result rules" (disabled until changed). Toasts "<term> added/saved.", "<term> marked not held for the class.", "<term> is held for <class> again.", "Result rules saved."
- States: no years → "No academic years yet" / "Terms and result rules belong to an academic year. Create one first." + "Go to academic years"; terms empty "No terms" / "Add the terms of this year."; settings 404 "No result rules" / "This year has no result rules yet."; read-only notes "A result sheet of this year is approved: these rules are frozen." / "<year> is closed." / "Only the principal (or a holder of assessment set-up) changes these rules."; validation "Class tests and the exam must add up to 100%.", "Grade bands: …".
- Dialogs:
  - **Add term** / **Edit <term>** — "Terms never overlap and lie inside the academic year." Name (hint "For example Mid-term or Annual."), Starts on / Ends on, "Weight in final result (%, optional)" (hint "Left blank, the term takes what the other terms leave of 100%."). Errors "These dates overlap another term of the year.", "A term must lie inside its academic year."
  - **<term>: not held for a class** (reason, min 3) — "The class gets no exam this term, and its final result is composed from the other terms." Class select. Confirm "Mark not held".
  - **Hold <term> for <class>?** (reason, min 3) — confirm "Hold the term".
- Source: `academics/terms/page.tsx`, `terms/terms-results.tsx`, `terms/_lib/bands.ts`

**Area: Timetable**

Every staff member reads any section's week (sidebar entry for staff only, no capability). Holders of `timetable.manage` (principal by default) also see an underline tab row (the shared `AreaTabs`, scrolls sideways): **Week** (`/timetable`) | **Versions** | **Substitutions** | **Grid**, and the editor. Version statuses: **In use** (filled), **Starts later** (secondary), **Ended** (outline), **Voided** (red).

#### 59. Timetable week — `/timetable` (`?section=` preselects)
- Purpose: a section's Monday–Sunday week of lessons.
- Used by: every staff member (read); `timetable.manage` gets Edit.
- Shows: header "Timetable" — "A section's week: who teaches what, in which period and room." Filters: Year, Section (one select grouped by class, "Choose a section"; defaults to the teacher's first section today). Heading "<Class> <Section> · week of <date>" with "‹ Previous week" / "Next week ›" (outline small). Grid table: first column **Period** (1…N), then one column per school day (weekday name + grey date, " · no school" on a holiday); each cell: subject (bold), teacher (grey; struck through when substituted), red badge "No assigned teacher", secondary badge "Substitute: <name>", grey "Room <x>"; empty "—". Footer "No school on Saturday, Sunday."
- Actions: "✎ Edit" (primary; `timetable.manage`, section chosen) → editor; week arrows.
- States: no section "Choose a section" / "Pick a section to see its week."; empty "No timetable this week" / "This section has no timetable in force this week. Use Edit to set one up." (managers) or "…in force this week."; 404 "Section not found" / "It may have been archived. Choose another section."; loading 8 rows.
- Source: `apps/web/app/(school)/timetable/page.tsx`, `timetable/timetable-week.tsx`, `timetable/_lib/timetable-ui.tsx`

#### 60. Edit timetable — `/timetable/sections/[id]/edit`
- Purpose: build a new timetable version for a section (weekday × period grid) from a start date.
- Used by: `timetable.manage`.
- Shows: back link "← Timetable". Header "Edit timetable · <Class> <Section>" — "Each change is saved as a new version that starts on the date you choose." "Starts on" date (min today) + grey note "Prefilled from the timetable in use since <date>; it ends the day before the new one starts." / "This section has no timetable in use today." **Editable grid**: Period column + one column per weekday (weekly-off days hidden unless used), each column ≥ 176 px; every cell stacks three controls — Subject select ("No lesson" + class subjects), Teacher select ("Teacher" + all active staff), Room text input ("Room (optional)"). A cell with a problem gets a red tint/ring and red lines under it: "Choose both a subject and a teacher.", "Outside the school's periods per day.", "This is a weekly-off day.", "Two lessons share this period.", "The teacher is already timetabled in <Class 5 B> in this period.", "The room is already booked by <section> in this period.", "Clashes with another lesson in this period.", "This teacher does not teach this subject in this section on the start date." Footer live text: "Checking the other sections…" / "n periods need attention." / "n lessons a week."
- Actions: "Save timetable" ("Saving…"; disabled with problems, no lessons or a bad date) → toast "Timetable saved. It applies from <date>." and back to the week.
- States: no permission "Only someone who manages the timetable can edit it."; 404 "Section not found" / "It may have been archived."; loading 10 rows; "The start date must be today or later."; notice "The other sections’ timetables could not be loaded, so clashes with them are checked only when you save."; refusal alert, e.g. "This section already has a timetable starting on that date or after it. Void it first under Versions.", "A substitution is booked on the dates this change affects. Void it first under Substitutions."
- Source: `timetable/sections/[id]/edit/page.tsx`, `edit/timetable-editor.tsx`, `timetable/_lib/timetable-draft.ts`

#### 61. Timetable versions — `/timetable/versions`
- Purpose: every saved timetable version; void one not yet started.
- Used by: `timetable.manage`.
- Shows: header "Timetable versions" — "Each saved timetable applies from its start date until the next one starts. One that has not started yet can be voided." Filters: Year, Section ("All sections"), Status (Any / In use / Starts later / Ended / Voided). Table (25/page): Section (link to week), Applies ("<from> – <to>" or "– onwards"), Status badge (+ grey void reason), Lessons a week, Saved ("<date>" + grey "by <name>"), row "…".
- Actions: row "Void" (red; future, or live starting today).
- States: empty "No timetable versions" / "A version is saved each time a section's timetable is edited."
- Dialogs: **Void this timetable?** (reason, min 3, destructive) — "<Class> <Section>, from <date>. The timetable before it carries on in its place." Confirm "Void timetable". Toast "The <Class> <Section> timetable from <date> is voided."
- Source: `timetable/versions/page.tsx`, `versions/version-list.tsx`

#### 62. Substitutions — `/timetable/substitutions`
- Purpose: one-off substitute teachers for a single date and period.
- Used by: `timetable.manage`.
- Shows: header "Substitutions" — "A substitute teaches one timetabled period on one date in place of the regular teacher." Filters: Year, Section ("All sections"), From (default today), To (default +30 days; max 92-day range), checkbox "Show voided". Table (25/page): Date (+ grey "Period n"), Section (bold + grey subject), Substitute (name + grey "for <regular teacher>" / "for no timetabled teacher"), Reason (+ red "Voided" badge and void reason), row "…".
- Actions: "+ Add substitution" → dialog; row "Void" (red).
- States: empty "No substitutions" / "Substitutions in this range appear here, newest first."; "Choose a range of at most 92 days, the start not after the end."
- Dialogs:
  - **Add substitution** — "A substitute takes one timetabled period on one date. They need no assignment." Section + Date (side by side), Period (select of that day's lessons: "Period 3 · Maths (Mr X)"; "No lessons that day"), Substitute (all active staff), Reason (min 3). Cancel / "Add substitution". Toast "<name> substitutes in <Class> <Section>, period n." Errors e.g. "That period already has a substitute, or the substitute is already covering another class then.", "That is the regular teacher of the lesson."
  - **Void this substitution?** (reason, destructive) — "<name> for <Class> <Section>, <date> period n. The regular teacher takes the period again." Confirm "Void substitution".
- Source: `timetable/substitutions/page.tsx`, `substitutions/substitution-list.tsx`

#### 63. Timetable grid — `/timetable/grid`
- Purpose: the principal's whole-school view: every section × period for one weekday.
- Used by: `timetable.manage`.
- Shows: header "Timetable grid" — "Every section's lessons for one day, side by side." Filters: Year, "Timetables in use on" (date), Day (Monday…Sunday; defaults to the date's weekday). Caption "<Weekday>, from the timetables in use on <date> · a weekly-off day." Table: Section (link to its week; grey "No timetable") + one column per period ("Period 1"… each ≥ 128 px); cells subject / teacher / red "No assigned teacher" / "Room x" or "—".
- States: "Choose a date" / "The grid shows the timetables in use on that date."; "No sections" / "This academic year has no sections yet."; loading 8 rows.
- Source: `timetable/grid/page.tsx`, `grid/timetable-grid.tsx`

**Area: Events and PTM**

Event types: Parent-teacher meeting, Trip, Sports day, Function, Visit, Meeting, Other. Statuses: **Draft** (outline), **Published** (filled), **Completed** (secondary), **Cancelled** (ghost). Duty kinds: Registration, Supervision, Fee collection, Transport, Other. Participation: Attended, Absent, Excused (or "Not recorded"). Charge campaign states shown as text: "Charges not raised yet", "Charges being raised", "Charges raised", "Charges cancelled". Amounts are whole rupees ("Rs 300").

#### 64. Events list — `/events`
- Purpose: the school's events (published and completed for everyone; drafts for managers).
- Used by: every staff member reads; `holiday.manage` (principal) creates and manages.
- Shows: header "Events" — "Parent-teacher meetings, trips, sports days and other school events, with their duties and collections." Filters: Type (Any + types), Status (Any + statuses; Draft only for managers), "Starting from" / "Starting by" dates ("Cannot be before the start date."), Order (Latest first / Earliest first). Table (25/page): Event (title link, truncated, + grey venue), Type, When ("14 Nov 2026, 09:00 – 12:00"), Sections (truncated list or "No sections yet"), Charge (right-aligned "Rs 300" or —), Status badge.
- Actions: "+ New event" (managers) → `/events/new`; title → detail.
- States: empty "No events yet" / "Create a draft, choose its sections, then publish it to invite the families." (managers) or "Published events appear here."; filtered "No events match" / "Try different filters or dates."
- Source: `apps/web/app/(school)/events/page.tsx`, `events/event-list.tsx`, `events/_lib/events-ui.tsx`

#### 65. New event / Edit event — `/events/new`, `/events/[id]/edit`
- Purpose: create or edit a draft event (only drafts can be edited).
- Used by: `holiday.manage`; the charge section needs `charge.create` and `charge.campaign.send`.
- Shows: back link "← Events" / "← Event". Header "New event" / "Edit event" — "Saved as a draft. Families are invited, and any charge raised, only when you publish it." Form (max 768 px wide) in three cards:
  1. Academic year (select, locked on edit) + Type; Title (120); Date + "Starts at" (time, default 09:00); "Ends on (if a later day)" (hint "Leave empty when it ends the same day.") + "Ends at" (default 12:00); Venue (120); "Details (optional)" textarea (1000; hint "Sent with the invitation. No phone or identity numbers.").
  2. **Sections** — "The families of these sections are invited. At least one is needed to publish." Checkbox list grouped by class (class name as a small legend, two columns on desktop). States "Choose the academic year first.", "Loading sections…", "The sections could not be loaded. Reload the page.", "This year has no sections yet."
  3. Charge — checkbox "Charge families for this event" (hint "Raised under the event fee head on publishing, one charge per student of the chosen sections. Concessions do not apply."); when ticked "Amount (Rs)" + "Due on (optional)" (hint "Leave empty to make it due on the event day."). Without the keys: "Only staff who raise fee charges can add a charge to an event." / "This event has a charge. Only staff who raise fee charges can change it."
- Actions: "Save draft" / "Save changes" ("Saving…"), "Cancel" (outline) → back. Toasts "Draft event created. Publish it to invite the families." / "Event saved."
- States: no permission "Events are set up by the principal, or by staff given the calendar permission."; edit of a non-draft → card "This event is published/completed/cancelled" / "Only a draft can be changed. Cancel it and create a new one if it must change." + "Back to the event"; 404 "Event not found" / "It may have been removed, or it is a draft you cannot see."; validation e.g. "Give the event a title.", "Say where it happens.", "Cannot end before it starts.", "Enter at least Rs 1.", "The due date cannot be in the past.", "A section is archived or not of this year. Untick it.", "The school has no event fee head. Add one under Fees first."
- Source: `events/new/page.tsx`, `events/event-form.tsx`, `events/[id]/edit/page.tsx`, `[id]/edit/event-edit.tsx`

#### 66. Event detail — `/events/[id]`
- Purpose: one event: details, lifecycle actions, staff duties, participation and event payments.
- Used by: all staff read; `holiday.manage` manages; the assigned staff see their own duties and record participation; collectors (collection duty) or `payment.record` holders take payments; report for `holiday.manage` or `finance.report.view`.
- Shows: back link "← Events". Header "<title>" — "<type> · <when>".
  - Details card: status badge + grey academic year; definition list (2 columns on desktop): Venue, When, Sections, Charge ("Rs 300 per student, due <date>" + grey campaign state, or "No charge"), Created ("<name>, <date time>"), Completed, Cancelled ("<date time>: <reason>"); details text.
  - **Staff duties** card (managers; others see **Your duties** with only their own): "Each member of staff sees only their own duties. A collection duty lets them take the event payments." Table Staff | Duty | Note | Status (secondary "Active" or ghost "Ended" + grey "<date time>: <reason>") | "End duty" (ghost). Inline add form under a divider: "Staff member" select, "Duty" select, "Note (optional)", "Add duty". Empty "No duties yet."
  - **Participation** card (published/completed; hidden entirely when the user may not read the roster): "Record who attended. Students of the event’s sections on the day, and anyone charged for it." / "The event is completed, so participation can no longer change." Counts "n on the roster · n attended · n absent · n excused". Table Student (name + grey admission no) | Class | Roll | Participation (select per row: Not recorded / Attended / Absent / Excused, 144 px). "Save participation" + grey "No changes." / "n changes to save." Empty "Nobody is on this event’s roster."
  - **Event payments** card (when the event has a charge and the user can collect): "Cash taken for this event goes to the child’s event charge only. A collector hands the cash to the office afterwards." Inline form: Student select ("<name> · <Class> <Section> · owes Rs n"), "Amount (Rs)" (prefilled with what is owed), "Slip no. (optional)", "Record cash". Table (25/page): Receipt (label + ghost "Voided"), Student, Amount, Received, Taken by. Empty "No payments taken for this event yet." / "Nobody owes anything for this event."
- Actions (header): "Report" (outline, chart icon; published/completed), "✎ Edit" (outline; draft), "Cancel event" (outline; draft or published), "Mark completed" (published), "Publish…" (draft). Toasts "Published. The invitation is going out to the families.", "Event marked completed.", "Event cancelled. The families are being told.", "<name> has the supervision duty.", "<name>’s supervision duty ended.", "Participation saved for n students.", "Rs 300 received, receipt <no>."
- States: 404 as above; refusals in a red alert at the top, e.g. "Choose at least one section before publishing. Edit the draft first.", "Some families have already paid for this event. Only the principal can cancel it, which credits what they paid.", "You cannot take a payment for your own child. Ask another member of staff.", "No more than Rs n, what the child still owes."
- Dialogs:
  - **Publish this event?** — "The families of <sections> are sent the invitation, and each student is charged Rs n. A published event cannot be edited." Buttons "Back" / "Publish".
  - **Mark this event completed?** — "Participation can no longer be recorded once the event is completed." "Back" / "Mark completed".
  - **Cancel this event?** (reason, min 3, destructive) — published: "The families are told it is cancelled. Unpaid event charges are voided; what families paid is credited to them."; draft: "Nothing has been sent for this draft, and nothing will be." Confirm "Cancel event".
  - **End <name>’s duty?** (reason, destructive) — "The duty stays in the history with your reason."
- Source: `events/[id]/page.tsx`, `[id]/event-detail.tsx`, `[id]/event-duties.tsx`, `[id]/event-participation.tsx`, `[id]/event-payments.tsx`

#### 67. Event report — `/events/[id]/report`
- Purpose: live participation, collection and expense figures for one event.
- Used by: `finance.report.view` or `holiday.manage` (principal).
- Shows: back link "← Event". Header "Report · <title>" — "Live figures: they change as payments, participation and expenses are recorded." Status badge. Three cards side by side on desktop (stacked on phones) as label/value lists: **Participants** (On the roster, Attended, Absent, Excused, Not recorded), **Collections** (Charges, Charged, Collected, Outstanding), **Expenses** (Tagged expenses, Total). A full-width card "Net (collected less expenses)" with the large rupee figure (red when negative).
- Actions: "Download CSV" (header).
- States: no permission "The event report is for the principal and staff who read the finance reports."; not published "No report yet" / "The report is ready once the event is published."; 404 "Event not found" / "It may have been removed."
- Source: `events/[id]/report/page.tsx`, `report/event-report.tsx`

**Area: Transport**

Tabs (shared `AreaTabs` underline row): **Routes** (`/transport`) | **Vehicles** (`/transport/vehicles`). Rider assignment statuses: **Riding** (secondary), **Starts later** (outline), **Ended** (ghost). Route status: Running / Archived. Vehicle status: In use / Retired. No GPS; transport fees are charged with the monthly fees under the Transport fee head.

#### 68. Routes — `/transport`
- Purpose: list transport routes.
- Used by: principal and office (`transport.manage`).
- Shows: header "Transport" — "School vans and buses, their routes, stops and monthly amounts, and who rides them." "Status" filter (Running default / Archived / All). Table (25/page): Route (link), Vehicle (registration + grey driver or "No driver", or —), Riders (right; "18 / 20"; red when over the seats), Stops (right), Monthly (right; "Rs 2,500" or "Not set", + grey "Rs 3,000 from <month>" for a future amount), Status badge.
- Actions: "+ New route" (header) → dialog → opens the new route.
- States: empty "No routes yet" (or "No archived routes") — "Create a route, add its stops and its monthly amount, then assign the students who ride it."
- Dialogs: **New route** — "Add the stops and the monthly amount on the next page." Name (placeholder "Model Town morning", 80), Vehicle select ("No vehicle yet"; "<reg> · n seats · <driver>"). Cancel / "Create route".
- Source: `apps/web/app/(school)/transport/page.tsx`, `transport/route-list.tsx`, `transport/_lib/transport-ui.tsx`, `_lib/vehicle-select.tsx`

#### 69. Route detail — `/transport/[id]`
- Purpose: manage one route: riders, stops, name/vehicle and monthly amounts.
- Used by: `transport.manage`.
- Shows: back link "← Transport". Header "<route name>" — "<reg> · n seats · <driver or no driver>" or "No vehicle yet". Archived route: ghost "Archived" badge and alert "Archived: <reason>. An archived route is read-only." Two-column layout on large screens (main column + 352 px side column; stacked otherwise):
  - Main: **Riders** card — "n riding · n seats · over capacity" (red when over); checkbox "Show ended"; table Student (link + grey class-section) | Stop ("Link Road · 07:05" or "No stop chosen") | From ("<start> – <end>") | Status badge | "End" (outline). Plain "Previous" / "Next" buttons for paging (25). Empty "Nobody rides this route yet" / "Assign students from their section, with their stop and first day."
  - Main: **Stops** card — "In pickup order. Families see their child's stop and pickup time." Editable rows: "1." / name input / pickup time input / ↑ ↓ trash icons. "+ Add stop" (max 100). When stops are removed: "Why remove <names>?" input. "Save stops". Empty "No stops yet" / "Add the stops in the order the vehicle reaches them."
  - Side: **Route** card — Name input, Vehicle select, "Save".
  - Side: **Monthly amount** card — "Rs n a month this month." or "Not set: riders are not charged yet." + " Charged with the month's fees under Transport; a change applies from next month." List "Rs n from <month>" (voided ones struck through) with ghost "Void" on future ones; "Set amount" (outline).
- Actions: "Archive route" (outline, header); "Assign students" (primary small); row "End"; "Save stops"; "Save"; "Set amount"; "Void". Toasts "Route archived.", "Route saved.", "Stops saved.", "Amount set.", "Amount voided.", "<name> no longer rides <route>."
- States: 404 "Route not found" / "Find it in the routes list."; refusals inline in red alerts, e.g. "Students still ride this route. End their assignments first.", "A student is still assigned to a stop you removed. Move or end that student first.", "A new amount starts next month or later; the current month keeps its amount."
- Dialogs:
  - **Assign students: <route>** — "Each student rides from the first day chosen. Students who join after the 15th are charged from next month." Section select (grouped by class), scrollable checkbox list of the section's active students (name + grey admission no; "No active students in this section."), Stop select ("No stop yet" + stops), "First day" date. Cancel / "Assign n". Result step: one line per student, "<name>: Assigned" / "Assigned — 22 riders for 20 seats" / red "<name>: Already on a route this year. End that assignment first."; "Done".
  - **End <name>'s transport** (reason, min 3, destructive) — "The month of the last day is still charged in full. To move to another route, end this one and assign the new one from the next day." "Last day on the route" date. Confirm "End".
  - **Monthly amount: <route>** — "Whole rupees a month, for every rider, from the month chosen." "Amount (Rs)" + "From month" (month picker; earliest this month for a first price, otherwise next month). Cancel / "Set amount".
  - **Void Rs n from <month>** (reason, destructive) — "A mistaken amount is voided before its month starts; then set the right one."
  - **Archive <route>** (reason, destructive) — "An archived route keeps its history and takes no new riders or amounts. End every rider's assignment first."
- Source: `transport/[id]/page.tsx`, `transport/[id]/route-detail.tsx`

#### 70. Vehicles — `/transport/vehicles`
- Purpose: the school's vans and buses.
- Used by: `transport.manage`.
- Shows: header "Transport" (same as routes) + tabs. "Status" filter (In use default / Retired / All). Table (25/page): Registration (bold), Seats (right), Driver (or —), Routes (truncated list or —), Status badge ("In use" / "Retired"), inline buttons "Edit" (outline small) and "Retire" (ghost small).
- Actions: "+ Add vehicle" (header); Edit; Retire. Toasts "Vehicle <reg> added.", "Vehicle saved.", "Vehicle retired."
- States: empty "No vehicles yet" (or "No retired vehicles") — "Add the school's vans and buses, then give each route its vehicle."
- Dialogs:
  - **Add vehicle** / **Edit <reg>** — "Seats are a guide: assigning more riders warns but is allowed." Registration (20) + Seats (side by side), "Driver (a member of staff)" select ("No driver" + active staff). Errors e.g. "Another vehicle in use already has that registration." Cancel / "Add vehicle" or "Save".
  - **Retire <reg>** (reason, destructive) — "A retired vehicle stays in the records and takes no route. A route still using it must change vehicle first." Error "A route still uses this vehicle. Give the route another vehicle first."
- Source: `transport/vehicles/page.tsx`, `vehicles/vehicle-list.tsx`

---

**Area: Money, reports and family pages**

#### 71. Fees area (shared frame) — `/fees` (layout)
- Purpose: one "Fees" area holding every fee resource as a tab.
- Used by: principal, office staff (and anyone holding any of `fee_head.manage`, `charge.create`,
  `fee.statement.view`, `payment.record`, `payment.verify`; the sidebar entry "Fees"). Teachers,
  parents and students hold none.
- Shows: page header "Fees" with description "What the school charges for, and how much each class
  pays." Tab strip (wraps onto two lines when narrow): Fee heads · Fee structure · Charges ·
  Generation runs · Concessions · Campaigns · Counter · Payments · Cash handovers · Deposit slips.
  Visibility per tab: Fee heads and Fee structure — everyone in the area; Charges —
  `fee.statement.view` or `charge.create`; Generation runs — `charge.create` or
  `finance.report.view`; Concessions — `concession.grant` or `charge.create`; Campaigns —
  `charge.campaign.send`; Counter — `payment.record`; Payments — `payment.record` or
  `fee.statement.view`; Cash handovers — `payment.record` or `collection.handover.confirm`;
  Deposit slips — `payment.verify`.
- Actions: `/fees` itself redirects to `/fees/heads`.
- States: none of its own; each tab has its own.
- Source: `apps/web/app/(school)/fees/layout.tsx`, `fees/page.tsx`, `fees/_lib/fees-ui.tsx`

#### 72. Fee heads — `/fees/heads`
- Purpose: the list of things the school charges for (tuition, exam fee…); archived, never deleted.
- Used by: everyone in the Fees area reads; writes need `fee_head.manage` (principal by default).
- Shows: filter "Status": Active (default) / Archived / All. Table columns: **Fee head** (name in
  medium weight, sortable by clicking the header; an "Archived" ghost badge on archived rows) ·
  **Category** (Tuition, Admission, Annual, Exam, Fine, Other, Event, Transport) · **Charged**
  (frequency: Monthly, Once, Yearly, Per term, Ad hoc) · **Concession applies** (Yes/No) ·
  **Refundable** (Yes/No) · row actions.
- Actions: "New fee head" (primary, plus icon, top right; only with `fee_head.manage`) → form
  dialog. Row menu (active rows, manager only): "Edit" → same dialog; "Archive" (red) →
  confirm-with-reason "Archive fee head: <name>", description "An archived head keeps its amounts
  and history, but no new amount can be set for it. Archiving cannot be undone.", button "Archive",
  reason ≥ 3 chars. Toasts: "<name> archived." / "<name> added." / "<name> saved."
- Dialogs:
  - **New fee head / Edit <name>**: description "Amounts are set per class on the fee structure."
    (new) or "The category and how often it is charged are fixed once a head exists." (edit).
    Fields: Name (≤ 60); Category (select; disabled when editing); Charged (select; disabled when
    editing); checkbox "Concession applies" with hint "A student’s concession reduces this head."
    (forced off and disabled for Fine: "A fine is never reduced by a concession."); checkbox
    "Refundable" with hint "May be refunded when a student leaves." (forced off and disabled for
    Admission: "An admission fee is never refunded."). Inline errors for a taken name or a category
    that may exist only once. Buttons Cancel / "Add fee head" or "Save changes".
- States: standard table states. Empty: "No fee heads yet" — "A fee head is something the school
  charges for, such as tuition or an exam fee."; with Archived filter: "No archived fee heads" —
  "Archived heads keep their history and appear here."
- Source: `apps/web/app/(school)/fees/heads/fee-head-list.tsx`, `heads/page.tsx`

#### 73. Fee structure — `/fees/structures`
- Purpose: per academic year, a grid of what each class pays for each scheduled fee head, with
  dated history.
- Used by: everyone in the Fees area reads; setting amounts needs `fee_head.manage` and an open
  (not closed) year.
- Shows: filter "Academic year" (select of every year; defaults to the active year) next to the
  year's status badge. A grid table: first column **Class**; then one column per active fee head
  whose frequency is Monthly, Yearly or Once (header: head name, frequency underneath in small
  text); last column a "History" toggle. Each cell shows the current amount (`Rs 2,500`, medium,
  tabular) and "from Apr 2026" underneath, or "Set amount" (muted, clickable, for managers) or "—"
  (read-only). Expanding "History (n)" adds a tinted row under the class: "History of <class>"
  then one line per amount ever set: head name, amount, "from <month>", an outline "Replaced"
  badge if superseded, the reason in quotes, "set <date>". Paginated by class (25 per page).
  Line above the grid for managers when the year is closed: "This year is closed: its amounts can
  no longer change."
- Actions: click a cell → **Set amount** dialog. "Copy from another year" (outline, copy icon;
  managers, open year, more than one year exists) → copy dialog. If an amount already exists for
  that month, the set dialog closes and a confirm-with-reason opens: "Replace the amount for
  <month>" — "<class> already has a <head> amount from <month>. The new amount, Rs X, replaces it;
  the old one stays in the history with your reason." button "Replace amount".
- Dialogs:
  - **<Class>: <Head>** (set amount): description "Now Rs X from <month>. A new amount applies from
    the month you pick." or "<Frequency> fee for <year>. Whole rupees." Fields: "Amount (Rs)"
    (digits only), "From month" (month picker, hint "Within <year>: <first> to <last>."). Errors:
    "Pick a month from … to …", "Pick a month after <month>, the latest month already set."
    Buttons Cancel / "Set amount". Toast "<class>: <head> set from <month>."
  - **Copy fees into <year>**: description "Each class takes the current amounts of the class with
    the same name in the other year. A class and head that already have an amount here are left
    untouched." Fields: "Copy from" (year select), "From month" (hint "The copied amounts apply from
    this month of <year>."). Buttons Cancel / "Copy amounts". Toast "N amounts copied; M already set
    were left as they are."
- States: whole-screen loading/error/no-permission while years load. No years: "No academic years
  yet" — "Fees are set per class for an academic year. Create the year and its classes first." with
  an "Academic years" outline button. No classes: "No classes in this year" — "Add the year’s
  classes under Academic structure, then set their fees here." No scheduled heads: "No fee heads to
  set" — "Add a monthly, yearly or one-time fee head first." with a "Fee heads" button.
- Source: `apps/web/app/(school)/fees/structures/fee-structure-grid.tsx`

#### 74. Charges — `/fees/charges`
- Purpose: every receivable row (what each student owes), newest due first, with voids, late-fee
  waivers, credits and manual month generation.
- Used by: `fee.statement.view` or `charge.create` (office, principal). Voiding manual/campaign
  charges: `charge.create`. Voiding generated/late-fee charges, waiving, crediting and recreating
  voided charges: principal role plus `concession.grant`.
- Shows: for principals a line "Charges voided in the last 7 days: **N**". Filters: "Status" (Open
  default / Settled / Voided / Waived / All), "Kind" (All, Generated, Campaign, Manual, Late fee,
  Credit), "Month" (month picker). Columns: **Student** (link to the student record) · **Class**
  ("Class 5 A") · **Fee** (description, kind underneath in small muted text) · **Due** (date) ·
  **Amount** (right; "after Rs X concession" underneath when a concession applied) · **Owed**
  (right) · **Status** badge (Open = solid; Settled / Voided / Waived = ghost) · row actions.
  Charge status values: open, settled, voided, waived. Charge kinds: generated, campaign, manual,
  late_fee, adjustment (shown "Credit").
- Actions: "Generate a month" (primary, calendar-plus icon; `charge.create`) → dialog. Row menu
  (only on open charges with nothing paid against them): "Void" (red; rule-24 greyable) →
  confirm-with-reason "Void: <description>" — "A void says the charge was wrong; it never returns
  by itself. To forgive a correct charge, give a credit or a concession instead. Its open late fee
  is voided with it." button "Void charge". "Waive late fee" (late-fee rows; greyable) →
  confirm-with-reason "Waive late fee: <student>", button "Waive". "Credit…" (open or settled,
  non-credit rows; principal) → credit dialog.
- Dialogs:
  - **Credit: <description>**: description "<student> still owes Rs X. A credit is recorded as its
    own line; the charge itself never changes. A credit beyond what is owed returns that much of
    what was paid to the family as an advance." Fields: "Credit (Rs)", "Reason". Error "At most
    Rs X: what is owed, plus paid money that can return as an advance." Buttons Cancel / "Give
    credit".
  - **Generate a month**: description "Charges every enrolled student the month’s fees once.
    Running it again charges only students who have none yet." Fields: "Academic year" (non-closed
    years), "Month". Principal-only checkbox "Recreate voided charges" — hint "After voiding charges
    raised from a wrong amount and fixing the fee structure." Errors on Month: "That month has not
    started yet." / "That month is outside the academic year." / "That academic year is closed."
    Buttons Cancel / "Generate" ("Starting…"). Toast "<month> is being generated. Follow it under
    Generation runs."
- States: standard table states; empty "No charges match" — "Monthly charges are generated on the
  1st, and every night for students admitted since. Open a student to raise a one-off charge."
- Source: `apps/web/app/(school)/fees/charges/charge-list.tsx`

#### 75. Generation runs — `/fees/runs`
- Purpose: a log of each monthly or campaign charging job: what it charged and which classes it
  skipped.
- Used by: `charge.create` or `finance.report.view`. Read-only.
- Shows: columns **Month** (e.g. "Oct 2026", with "Campaign", "Requested" or "Scheduled"
  underneath, plus " · recreating voided") · **Started** (date-time) · **Status** badge (Queued,
  Running = solid; Done = ghost; Failed = red) with an error line underneath: "Stopped responding;
  run it again", "The year is closed", "The campaign changed", "Failed; run it again" · **Charges**
  (count, right; "N students · M already charged" underneath) · **Classes skipped** (comma list,
  tooltip "A fee priced for other classes has no amount for these", or "None"). Auto-refreshes
  every 5 s while any run is queued or running. No filters.
- Actions: none.
- States: standard; empty "No runs yet" — "The month is generated on the 1st by itself; a run
  requested from Charges appears here too."
- Source: `apps/web/app/(school)/fees/runs/run-list.tsx`

#### 76. Concessions — `/fees/concessions`
- Purpose: the principal's queue of concession requests and the record of every decision.
- Used by: `concession.grant` or `charge.create`. Deciding (approve, reject, end) needs the principal
  role plus `concession.grant`; office staff see the list read-only (they request from a student's
  Fees tab).
- Shows: filter "Status": Waiting for a decision (default, oldest first) / Approved / Rejected /
  Ended / All (newest first). Columns: **Student** (name link, class underneath) · **Concession**
  ("50%" or "Rs 1,000 per charge", with "<heads> from <month>" underneath) · **Reason** (clamped to
  2 lines) · **Requested** (date, requester name underneath) · **Status** badge (Requested = solid;
  Approved / Rejected / Ended = ghost) plus an outline "Self-approved" badge when a sole principal
  approved their own · row actions. Concession status values: requested, approved, rejected, ended.
- Actions (row menu, decider only): on requested rows "Approve…" → approve dialog, "Reject" (red) →
  confirm-with-reason "Reject concession: <student>", button "Reject". On approved rows "End"
  (red) → confirm-with-reason "End concession: <student>" — "Future charges are raised in full.
  Charges already raised keep their concession." button "End concession".
- Dialogs:
  - **Approve concession: <student>**: description repeats the terms, heads, month and the request
    reason. One checkbox (default on): "Apply to open charges already raised from <month>" — "Each
    gets a credit line; nothing already paid changes." Buttons Cancel / "Approve". Result toasts:
    "Approved. Rs X credited on N open charge(s)." / "Approved. There was no open charge to reduce;
    anything already paid is unchanged." / "Approved. It applies to charges raised from now on."
- States: standard; empty "Nothing waiting" (requested filter) or "No concessions" — "The office
  requests a concession from a student’s Fees tab; a principal decides it here."
- Source: `apps/web/app/(school)/fees/concessions/concession-queue.tsx`

#### 77. Campaigns — `/fees/campaigns`
- Purpose: a one-off fee (exam, trip) charged once to every student an audience reaches, then
  announced to families.
- Used by: `charge.campaign.send`.
- Shows: columns **Campaign** (name, fee head underneath) · **Amount** (right) · **Due** · **Status**
  badge (Draft = solid; Generating, Generated, Cancelled = ghost) with "N students charged"
  underneath once generated · row actions. Campaign status values: draft, generating, generated,
  cancelled. Auto-refreshes every 5 s while one is generating. No filters.
- Actions: "New campaign" (primary, plus icon, right). Row menu: "Charge now" (draft; starts
  charging immediately, no confirmation; toast "Charging has started. Families are told when it
  finishes."); "Cancel" (red; draft or generated) → confirm-with-reason "Cancel campaign: <name>" —
  for generated: "Charges already raised stay; void them one by one if they were wrong."; for
  draft: "The draft is kept as cancelled." button "Cancel campaign".
- Dialogs:
  - **New campaign** (wider dialog): description "Saved as a draft. Nobody is charged until you
    choose “Charge now”." Fields: Name (≤ 120); Academic year; Fee head (only Per-term or Ad-hoc
    heads, hint "A per-term or ad hoc head."); Amount (Rs); Due on (date); checkbox "Apply
    concessions" — "Students with an approved concession on this head pay less."; checkbox "Every
    enrolled student" (default on) — "Or choose classes below."; when off, a scrollable bordered
    "Classes" checklist of the year's classes. After "Preview": a status line "N students will be
    charged. M have a concession, Rs X in all." Form error "Choose every student or at least one
    class." Buttons Cancel / "Preview" (outline, "Counting…") / "Save draft". Toast "<name> saved as
    a draft. Charge it from the list when ready."
- States: standard; empty "No campaigns yet" — "A campaign charges a one-off fee, such as an exam
  or trip fee, to the students you choose."
- Source: `apps/web/app/(school)/fees/campaigns/campaign-list.tsx`

#### 78. ★ TOP 5 — Counter — `/fees/counter`
- Purpose: take a payment at the office: find the guardian, see the family's dues, choose children
  and amount, preview where the money goes, save, print the receipt.
- Used by: `payment.record` (office staff, principal).
- Shows — a three-step flow on one route:
  1. **Find guardian**: a "Guardian" search box (magnifier, autofocus, placeholder "Name or phone
     digits"). Under it: "Type at least two letters of the guardian’s name, or phone digits." until
     2 characters; then up to 10 results as full-width bordered buttons showing only the guardian's
     full name. Loading skeleton (3 rows), error state with retry, empty "No guardian found" —
     "Check the spelling, or search by phone digits."
  2. **Family dues and payment** (two columns on large screens; right column 22rem): heading with
     the guardian's name and "Another guardian" (outline) button. If the family owes in more than
     one academic year, a row of toggle buttons "<year> · owes Rs X" (" (closed)" for closed years);
     one year per payment. For each child of that year: a bordered section with a checkbox, the
     child's name, class (muted), "owes Rs X" right-aligned; "Advance held: Rs X (spent first)" when
     any; a small table of open charges (description · "Due <date>" · amount). Children who owe are
     pre-ticked. Right column form: "Amount (Rs)"; "Method" (Cash, Bank transfer, JazzCash,
     Easypaisa); "Slip reference" (only when not cash, ≤ 60); "Received on" (date, max today);
     "Any money left over is an advance for" (select of ticked children, "Choose if asked"; only
     when 2+ children ticked). After preview: "Where the money goes" list — "<child>: <fee head>
     <month>" with a ghost "advance" badge for money taken from an advance, amount right; "Left over
     as an advance: Rs X". A red error line for refusals. One submit button that reads "Preview" →
     "Checking…" → "Save Rs X" → "Saving…"; any change to the inputs drops the preview so it reads
     "Preview" again.
  3. **Done**: a card "Receipt <label>: Rs X from <payer>"; an alert if possible duplicate ("The
     same method, reference and date were recorded before. Check it is not the same slip twice.");
     buttons "Print receipt" (primary, printer icon; opens the receipt print view in a new tab),
     "Same family again", "Next family".
- Actions: as above. Toast "Receipt <label> recorded."
- Printable receipt (`/api/v1/receipts/:id/print`, new tab): H1 school name; H2 "Fee receipt
  <receipt label>"; if voided a bold "VOIDED on <date>. This receipt is no longer valid."; a
  two-column table: Received on · Received from · Method (", reference X") · Issued "<date time>
  by <issuer>"; H3 "Paid towards"; table Student · Fee (or "Advance (kept for later fees)") ·
  Month · Amount, closing row "Total". No logo, no signature line, no print button.
- States: guardian not found (404): "Guardian not found" — "Search again."; no children: "No
  children linked" — "This guardian has no live link to a student."
- Source: `apps/web/app/(school)/fees/counter/fee-counter.tsx`; receipt template
  `apps/api/src/modules/payments/receipt-print.ts`, page frame `apps/api/src/common/print-view.ts`

#### 79. Payments — `/fees/payments`
- Purpose: every payment, newest first, with its receipt and the corrections each role may make.
- Used by: `payment.record` or `fee.statement.view`. Void: `payment.void` (never one's own). Refund
  advance and reverse refund: `payment.void` + principal. Carry advance forward and undo:
  `payment.record`.
- Shows: filters "Status" (Paid default / Voided / All), "From" and "To" dates. Columns:
  **Received** (date) · **Receipt** (receipt label as a link opening the print view in a new tab, or
  muted "Carried forward") · **From** (payer; children's names underneath) · **Method** (Cash, Bank
  transfer, JazzCash, Easypaisa, Carried forward; red "possible duplicate" badge) · **Amount**
  (right; "advance Rs X" underneath when unallocated money remains) · **Status** badge (Paid = solid
  / Voided = ghost; payment status values verified, voided) · row actions.
- Actions (row menu on paid rows): "Void" (red, greyable) → confirm-with-reason "Void this payment"
  — "The charges it paid reopen and its receipt is marked void (the number is never reused). Cash
  still in the recorder's hands leaves their custody; cash in a handover waiting to be counted
  cannot be voided." button "Void payment". "Refund advance…" (greyable) → refund dialog. "Reverse
  refund of Rs X" (one per live refund; greyable) → confirm-with-reason "Reverse this refund" — "The
  refunded amount becomes the child's advance again." "Carry advance forward…" → carry dialog. "Undo
  carry-forward of Rs X" → confirm-with-reason "Undo this carry-forward" — "The advance comes back
  to this payment and the carried payment in the new year is voided. Refused once the carried
  advance has paid a charge or been refunded."
- Dialogs (both are the confirm-with-reason dialog with extra fields):
  - **Refund the advance**: "Only the advance (Rs X) is refundable; money already paid against fees
    is not." Fields "Amount (Rs)" (pre-filled with the whole advance), "Paid back by" (method).
    Button "Refund".
  - **Carry the advance forward**: "Moves the advance of Rs X into another academic year, where it
    pays the child's dues. No cash moves." Field "Into" (other non-closed years, "Choose a year").
    Button "Carry forward".
- States: standard; empty "No payments match" — "Payments are recorded at the counter."
- Source: `apps/web/app/(school)/fees/payments/payment-list.tsx`

#### 80. Cash handovers — `/fees/handovers`
- Purpose: a collector's own cash in hand and handing it over; for counters, the queue of
  handovers to count; for principals, shortfalls to resolve.
- Used by: section "My cash" — `payment.record`; section "Handovers to count" —
  `collection.handover.confirm`. Resolving shortfalls: principal. A collector may not confirm their
  own handover (API enforced).
- Shows:
  - **My cash**: a bordered panel with a large amount "Rs X" (cash in hand) and "N cash payments in
    hand since <date time>", and a "Hand over" button at the right (disabled with zero payments).
    Below, a table of my past handovers.
  - **Handovers to count**: for principals with any unresolved shortfall, a red alert "N counted
    handovers have a shortfall to resolve. Show counted" (link-button switches the filter). A
    segmented toggle (radio buttons): "Waiting to be counted" (default) / "Counted" / "All". Table.
  - Table columns (both sections): **Handed over** (date-time) · **Collector** ("opened by <name>"
    underneath when opened on someone's behalf) · **Expected** (right, "N payments" underneath) ·
    **Counted** (right, "—" until counted; red "short Rs X" or muted "over Rs X" underneath) ·
    **Status** badge (Waiting to be counted = solid / Counted = ghost) with "Shortfall recovered" /
    "Shortfall written off" underneath · actions (queue only). Handover status values: open,
    confirmed.
- Actions: "Hand over" → immediate, toast "Rs X handed over. Someone else will count it." Row menu:
  "Count…" (open rows; greyable) → count dialog. "Resolve shortfall…" (principal; greyable) →
  confirm-with-reason "Resolve the shortfall of Rs X" — "Recovered: the collector made it good.
  Written off: recorded as a cash shortfall expense." extra field "Resolution": "Recovered from the
  collector" / "Written off". Button "Resolve".
- Dialogs:
  - **Count <collector>’s cash**: "Expected Rs X from N payments. Enter what you counted; a
    difference is recorded as a shortfall or a surplus." Field "Counted (Rs)". Buttons Cancel /
    "Confirm count". Toast "Counted." or "Counted Rs X: short Rs Y. The principals are told."
- States: custody panel shows a one-row loading/error card; tables standard. Empty (mine): "No
  handovers yet" — "Hand over your cash at the end of the day; a colleague counts it."; empty
  (queue): "Nothing to count" — "Handovers appear here when a collector hands over their cash."
- Source: `apps/web/app/(school)/fees/handovers/handover-desk.tsx`

#### 81. Deposit slips — `/fees/claims`
- Purpose: verify the bank/wallet deposit slips parents send (a claim is not a payment until
  verified), with the slip and the family's dues side by side.
- Used by: `payment.verify` (office staff, principal). Nobody may decide a claim of their own family
  (API enforced).
- Shows: a two-column layout on extra-large screens (list left, review right; stacked below xl).
  - **List**: filters "Status" (Waiting for the office default, Verified, Not accepted, Withdrawn,
    Expired (no slip)) and "Slip" (With slip default / Slip not sent yet). Columns: **Sent**
    (date-time) · **Child** (name; "<class> · from <guardian>" underneath) · **Paid by** (method;
    red "possible duplicate" badge) · **Amount** (right) · a "Review" button (solid when selected).
    Claim status values: pending, verified, rejected, withdrawn, expired.
  - **Review panel** (right): before selection, an empty card "Choose a slip to review" — "The slip
    and the family's dues show here side by side." After selection, stacked cards:
    1. Title "<child> · Rs X"; definition list Status · Paid by · Paid on (parent) · Reference ·
       Sent by "<guardian>, <date time>" · Note (if any) · Decision (reason, if decided). Alerts:
       possible duplicate ("Another slip has the same method, reference and date. Check it is not
       the same payment twice."), reopened ("Back in the queue: the payment it recorded was voided
       on <date time>."). "Print receipt" outline button when verified.
    2. **Slip**: "Show slip" / "Hide slip" (images only; the thumbnail is loaded only on tap, max
       384px tall) and "Open full size" (image) or "Download PDF" (PDF) opening in a new tab. With
       no slip: alert "The parent has not sent the slip yet. A claim without one cannot be verified
       and expires after a day."
    3. **Family dues** (only with `payment.record` or `fee.statement.view`): per child "<name> ·
       <class> · <year>", "Owes Rs X, advance Rs Y", and a muted one-line list "<head> <month> Rs
       X · …". "Nothing owed." / "The family's dues could not be loaded."
    4. **Decide** (pending claims with a slip): "Amount on the slip (Rs)" (pre-filled with the
       claimed amount; errors "Enter the amount the slip shows." / "At most the amount claimed. For
       more, the parent sends a new claim."), "Paid on (as the slip shows)" (date, not after the
       sent date), "Reason (the parent sees it)" required when the amount is lower or the date
       changed, otherwise "Reason (optional)", placeholder "Why the amount or the date differs".
       Buttons "Verify and issue receipt" (primary) and "Not accepted…" (outline) →
       confirm-with-reason "Do not accept this slip" — "The parent receives the reason by WhatsApp
       or SMS. Do not include a phone number." button "Not accepted".
- Actions: toasts "Verified: receipt <label> for Rs X." / "Slip not accepted. The parent is told
  why." / error "Nothing is owed by this child this year. Reject the slip, or record the money at
  the counter as an advance."
- States: list standard; empty "No deposit slips here" — "Parents send a slip from the app or the
  web after paying at a bank or by wallet." Review not found: "No such claim" — "It may belong to
  another school."
- Source: `apps/web/app/(school)/fees/claims/claim-queue.tsx`

#### 82. Student fee statement (embedded tab, not a route of its own) — student record "Fees" tab
- Purpose: one student's fee statement, opened from the student record; listed here because it
  lives in `fees/_lib`.
- Used by: whoever opens the student record with fee access; raising a charge and requesting a
  concession need `charge.create` and an active or suspended student with a current enrolment.
- Shows: six bordered stat tiles in a row (2 per row on mobile, 6 on desktop): Charged · Concession
  · Credits · Paid · Owed · Advance (large tabular amounts). Table: Fee (description, kind
  underneath) · Due · Raised · Amount · Owed · Status badge; empty row "No charges in this year
  yet."; paginated. Plain text sections below when present: "Payments" (lines "<date>: Rs X of
  Rs Y, receipt <label>" or "(carried forward)"), "Credits" ("Rs X — <description> (<date>)"),
  "Concessions" ("50% on Tuition from Apr 2026 · Approved").
- Actions: "Raise a charge" and "Request a concession" (outline).
- Dialogs:
  - **Raise a charge: <student>**: "A one-off charge, such as a fine or a trip. Monthly fees are
    generated by themselves." Fields: What it is for (≤ 200), Fee head ("Choose…"), Amount (Rs), Due
    on (date, defaults today). Button "Raise charge".
  - **Request a concession: <student>**: "A fixed amount comes off each charge of the head; a
    percentage is rounded down." Fields: Fee head (only concession-eligible heads), Kind
    (Percentage / Fixed amount (Rs)), Value ("A percentage is 1 to 100; a fixed amount at least
    1."), From month, Reason. Button "Request". Toast "Concession requested. A principal decides
    it." (or "Concession approved." when the requester is a principal).
- States: standard whole-tab states.
- Source: `apps/web/app/(school)/fees/_lib/fee-statement.tsx`

#### 83. Expenses — `/expenses`
- Purpose: what the school spends, by category; above a threshold (default Rs 5,000) an expense
  waits for a principal.
- Used by: sidebar "Expenses" for `expense.record`, `expense.approve` or `finance.report.view`.
  Recording, editing own open rows, attaching a receipt, tagging to an event: `expense.record`
  (office). Approve/reject pending rows and void approved ones: `expense.approve` (principal), never
  one's own (a principal's self-approved expense excepted).
- Shows: page header "Expenses" — "What the school spends. Above the approval threshold an expense
  waits for a principal." Filters "Status" (All default, Recorded, Waiting for approval, Approved,
  Rejected, Voided) and "Category" (All, Electricity, Water, Internet, Cleaning, Stationery,
  Repairs, Maintenance, Fuel, Transport, Building, Daily purchases, Salary advance (cash), Cash
  shortfall, Other). Columns: **No.** (school-sequential expense number) · **Spent on** · **Category**
  · **What for** (description; payee underneath, muted) · **Amount** (right) · **Status** badge
  (Waiting for approval = solid; Approved / Recorded = secondary grey; Rejected / Voided = outline)
  plus outline "Self-approved" · **Recorded by** · row actions. Expense status values: recorded,
  pending_approval, approved, rejected, voided.
- Actions: "Record expense" (primary, plus icon; `expense.record`). Row menu (each only when
  allowed): "Download receipt" (saves the attached file), "Attach receipt" (own row with none),
  "Edit" (own open row; greyable by rule 24), "Approve" (others' pending rows; greyable) → plain
  confirm dialog "Approve expense <no>" — "Rs X for <what>, recorded by <name>." Cancel / "Approve";
  "Reject" (red) → confirm-with-reason "Reject expense <no>" — "The recorder is told it was
  rejected. A rejected expense cannot be changed."; "Tag to event" (untagged live rows); "Void"
  (red) → confirm-with-reason "Void expense <no>" — "A voided expense stays in the history with
  your reason and leaves every total. It cannot be undone."
- Dialogs:
  - **Record expense / Edit expense <no>**: description "Above the school’s approval threshold an
    expense waits for a principal; a principal’s own is approved as recorded." (new) or "You can
    change your expense until it is decided." (edit). Fields: Category (recordable categories; the
    two system ones are excluded; default Stationery), Amount (Rs) ("Enter whole rupees, 1 or
    more.", "At most Rs 10,000,000."), Spent on (date, not future), Paid by (Cash, Bank transfer,
    JazzCash, Easypaisa), What for (≤ 500), Paid to (optional), Bill or reference (optional), and on
    new only "Receipt (JPEG, PNG or PDF, up to 5 MB)" file input ("Choose a JPEG, PNG or PDF file." /
    "The file is larger than 5 MB."). Buttons Cancel / "Record expense" or "Save changes". Toast
    "Expense <no> recorded. It is above the approval threshold and waits for approval."
  - **Attach receipt to expense <no>**: "A receipt is attached once and cannot be replaced." file
    input; "Attach".
  - **Tag expense <no> to an event**: "Rs X for <what>. The event report counts it; an expense is
    tagged once." Select "Event" listing published then completed events ("<title> · <date
    time>"); placeholder reads "Loading…", "Could not load events", "No published events" or
    "Choose an event". Red inline error. Buttons Cancel / "Tag to event".
- States: standard; empty "No expenses" — "Recorded expenses appear here, newest first."
- Source: `apps/web/app/(school)/expenses/page.tsx`, `expenses/expense-list.tsx`,
  `expenses/tag-event-dialog.tsx`

#### 84. Payroll — `/payroll`
- Purpose: monthly salary runs (prepare → review → finalise → mark paid) and salary advances.
- Used by: `payroll.view` reads; `payroll.run` prepares runs; granting and writing off advances
  needs `payroll.run` plus the principal role, never for oneself.
- Shows: page header "Payroll" — "Monthly salary runs and salary advances." Two in-page tabs
  (buttons, not routes): **Runs** and **Advances**.
  - Runs table: **Month** (e.g. "October 2026", link to the run) · **Status** (Draft = outline /
    Finalised = secondary) · **Payslips** (count) · **Total net** · **Unmarked days**. Run status
    values: draft, finalised.
  - Advances table: **Staff member** · **Granted** (date) · **Amount** · **Recovery** ("Rs X a month
    from <month>") · **Outstanding** · **Status** (Recovering = outline, Recovered / Written off =
    secondary) · row actions. Advance status values: open, recovered, written_off.
- Actions: Runs — "Prepare a run" (primary, right; `payroll.run`) → dialog, then navigates to the
  new run. Advances — "Grant an advance" (primary; principal; greyed with the rule-24 tooltip on a
  default password) → dialog; row "Write off" (red; open advances of others) → confirm-with-reason
  "Write off this advance?" — "<name>: Rs X will no longer be recovered." Toasts "Advance granted."
  / "Advance written off."
- Dialogs:
  - **Prepare a payroll run**: "A month that has ended, or this month from its last working day.
    The run is a draft until you finalise it." Field "Month" (defaults to last month). Red inline
    refusal, e.g. "That month already has a payroll run." Buttons Cancel / "Prepare".
  - **Grant a salary advance**: "Recovered from later payslips, oldest advance first, never taking
    a payslip below zero." Fields: Staff member (active staff, excluding oneself), Amount (Rs),
    Monthly instalment (Rs), Granted on (date), Recover from (default next month) (month), Paid by,
    Reference (optional); checkbox "Record it as an expense (salary advance)" (default on). Grant
    is disabled until staff, amount and an instalment ≤ amount are given. Buttons Cancel / "Grant".
- States: standard. Empty runs "No payroll runs yet" — "On the school's pay day last month's run
  is prepared as a draft."; empty advances "No salary advances" — "An advance is recovered from
  later payslips in instalments." Refusal messages in plain words, e.g. "Nobody grants or writes off
  their own advance. Ask a colleague.", "Only a principal can do this."
- Source: `apps/web/app/(school)/payroll/page.tsx`, `payroll/payroll-screen.tsx`,
  `payroll/_lib/payroll-ui.tsx`

#### 85. Payroll run — `/payroll/[id]`
- Purpose: review one month's payslips with the attendance behind every deduction; adjust,
  recompute, finalise; then mark each payslip paid and print it.
- Used by: `payroll.view` reads; `payroll.run` adjusts, recomputes, finalises, marks paid. Nobody
  adjusts their own payslip.
- Shows: back link "← Payroll". Page header "Payroll, <Month Year>" with description "<n> working
  days · <n> payslips · total net Rs X"; on the right the run status badge and (draft, runner)
  "Recompute" (outline) and "Finalise" (primary; greyed by rule 24). Draft alert: "A draft: staff
  do not see it yet. Recompute after correcting attendance or approving leave; finalising freezes
  every payslip and recovers advances. N working days have no attendance mark (paid, not
  deducted)." A bordered box "Not paid in this run" listing "<name>: Suspended / No salary recorded
  / Not employed this month". Payslip table (50 per page), columns: **Staff member** (designation
  underneath) · **Payslip** (an inline breakdown: "Basic (x of y working days)" Rs X; each allowance;
  each deduction, absence deduction and advance recovery as "-Rs X"; adjustments "<name>
  (adjustment)" "+Rs X"/"-Rs X"; muted "<name>: not deducted this month"; a ruled "Net pay" line) ·
  **Attendance** (small text: "n unpaid, m unmarked", "Unpaid: <days>", "Unmarked: <days>", red "On
  leave without approval: <days>") · **Paid** (Paid / Not paid badge, paid date underneath) · a
  "Print" text link plus row actions. Payslip status values: pending ("Not paid"), paid.
- Actions: "Recompute" → toast "Recomputed from the latest attendance and leave." "Finalise" →
  confirm-with-reason "Finalise <Month>?" — "Every payslip is recomputed from today's data and
  frozen; advances are recovered and staff are told. This cannot be undone: a later correction is
  an adjustment in a later run." (reason optional here — minimum 0). Row "Adjust" (draft, not own)
  → dialog; "Mark paid" (finalised, not yet paid; greyable) → dialog. "Print" → payslip print view
  in a new tab.
- Dialogs:
  - **Adjust <name>'s payslip**: "Added to or taken from this month's pay (now Rs X net). An
    adjustment is kept: a wrong one is answered by another." Fields: "Add or take" (Add/Take),
    "Amount (Rs)", "Shown on the payslip as" (≤ 60), "Reason" (≥ 3), "Corrects an earlier payslip (its
    number, optional)" (digits). Live line "Adjustment: +Rs X". Buttons Cancel / "Add adjustment".
  - **Mark <name> paid**: "Rs X net. Recorded once; it cannot be changed afterwards." Fields: Paid
    on (date ≤ today), Method, Reference (optional). Buttons Cancel / "Mark paid".
- Printable payslip (`/api/v1/payslips/:id/print`, new tab): H1 school name; H2 "Payslip, <Month
  Year>"; bold staff name ", <designation>"; "Unpaid days: n. Unmarked days: m."; H3 "Earnings"
  table (Basic with working days, allowances); H3 "Deductions" table (or "None Rs 0"); optional H3
  "Adjustments" with signed amounts; a bullet list of deductions not taken; a one-row "Net pay"
  table; "Paid on <day>, <method>, reference X." or "Not yet paid." No signature line, no logo.
- States: run not found: "Payroll run not found" — "Find it in the payroll list."; payslip table
  empty "No payslips" — "Nobody with a salary was employed this month."
- Source: `apps/web/app/(school)/payroll/[id]/page.tsx`, `payroll/[id]/run-detail.tsx`,
  `payroll/_lib/payroll-ui.tsx`; print template `apps/api/src/modules/payroll/payslip-print.ts`

#### 86. My payslips — `/my-payslips`
- Purpose: a staff member's own salary and their payslips from finalised runs.
- Used by: every staff member (sidebar "My payslips", no capability needed).
- Shows: page header "My payslips" — "Your salary and your payslips. You are told when a new
  payslip is ready." A "My salary" section: one or two cards side by side — "Current salary" and,
  when a change is scheduled, "From <date>" — each listing "Basic Rs X" then each component (muted;
  deductions as "-Rs X"). Then one card per payslip (12 per page): title "<Month Year>", the
  Paid/Not paid badge and a "Print" link at the right; body = the same breakdown as on the run page
  ending with "Net pay".
- Actions: "Print" (own payslip print view, new tab; same layout as above). "Older payslips"
  (outline) and "Newer payslips" (ghost) buttons page through.
- States: salary loading (2 skeleton rows) / error / empty "No salary recorded" — "The office
  records your salary."; payslips empty "No payslips yet" — "A payslip appears here once its month's
  payroll is finalised."
- Source: `apps/web/app/(school)/my-payslips/page.tsx`, `my-payslips/my-payslips.tsx`

#### 87. Finance reports (shared frame) — `/reports` (layout)
- Purpose: one area with a tab per finance report: "Who owes, what came in, what went out."
- Used by: `finance.report.view` (principal by default; sidebar "Finance reports"). All web-only.
- Shows: page header "Finance reports" — "Who owes, what came in, what went out." Tab strip
  (always all eight, no per-tab gating): Defaulters · Collections · Outstanding · Daily cash ·
  Concessions · Expenses · Payroll · Financial statement. Each tab has a filter row with
  "Download CSV" pushed to the right.
- Actions: `/reports` redirects to `/reports/defaulters`.
- States (all report tabs): a filter the API refuses (e.g. a date range longer than allowed) shows
  a red alert with the API's sentence above where the report would be, instead of an error card;
  otherwise the standard loading/error/no-permission card. Report tables show their empty sentence
  as a centred muted row inside the table, keeping the header and a Total footer.
- Shared report building blocks: a grouped table (first column = the chosen grouping, then
  **Count** and **Amount**, footer **Total**), and "summary lines" — a bordered list of label /
  amount rows with an optional small note (e.g. "12 payments") and a bold emphasised line.
- Source: `apps/web/app/(school)/reports/layout.tsx`, `reports/page.tsx`, `reports/_lib/reports-ui.tsx`

#### 88. Defaulters — `/reports/defaulters`
- Purpose: every student who owes, most owed first, with the fee payer, how they can be reached,
  last payment and reminder; reminder holders pick students and send their families a reminder.
- Used by: `finance.report.view`; selecting and sending reminders needs `charge.campaign.send`.
- Shows: filters "Class" (All classes + the current year's classes), "Owes at least (Rs)" (digits),
  "Sort" (Owes most default, Owed longest, Owed most recently, Student name, Class), checkbox
  "Overdue only", "Download CSV". A count line "N students owing". For senders: "k selected (at most
  50) Clear" and a "Send reminder" primary button (send icon; disabled with none selected).
  Columns: checkbox (senders only; header box selects the whole page; boxes disable at 50) ·
  **Student** (link; "Class Section" or "Not enrolled" underneath) · **Owes** (bold amount; red
  "overdue Rs X" underneath) · **Oldest due** (date; "n open charges" underneath) · **Fee payer**
  (name; reach underneath: WhatsApp / Smartphone with data / Keypad phone; or "None recorded") ·
  **Last paid** (date or "Never") · **Last reminded** (date or "Never") · a secondary badge "Slip to
  verify" when a deposit slip is pending.
- Actions: "Send reminder" → dialog. Selections persist across pages.
- Dialogs:
  - **Send a fee reminder**: "To the families of N students: A, B, C and k more. Each family gets
    one message, by WhatsApp, the app or SMS as they can be reached." Radio fieldset "Reminder":
    "Overdue: fees past their due date" (default) / "Due: fees owed, due soon". Red inline error.
    Buttons Cancel / "Send reminder" ("Sending…"). Toast e.g. "3 families reminded; 4 SMS; 1 without
    SMS (allowance used up)".
- States: standard table; empty "Nobody owes" — "No student matches these filters with fees
  outstanding."
- Source: `apps/web/app/(school)/reports/defaulters/defaulters-report.tsx`

#### 89. Collections — `/reports/collections`
- Purpose: money received in a range (max 92 days), grouped, dated by the day received or day
  verified, with the corrections that make up the net.
- Used by: `finance.report.view`.
- Shows: filters "From" / "To" (default the last 30 days), "Group by" (Day default, Method, Fee
  head, Class, Collector), "Dated by" (Day received / Day verified), "Download CSV". A grouped table
  (Count, Amount, Total; empty "No payments in this range."). Summary lines: Collected (n payments),
  Refunds paid (shown negative, n refunds), Refunds reversed (n reversals), **Net** (bold). A muted
  label "Not in the total" and a second summary: Voided (n payments), Carried forward from another
  year (n advances), Carry-forwards undone (n advances).
- Actions: Download CSV.
- States: as the frame.
- Source: `apps/web/app/(school)/reports/collections/collections-report.tsx`

#### 90. Outstanding — `/reports/outstanding`
- Purpose: what a year's open charges still owe today, grouped.
- Used by: `finance.report.view`.
- Shows: filters "Academic year" (defaults to the active year), "Group by" (Class default, Fee
  head, Month), "Download CSV". "As of <date>." Grouped table (empty "Nothing is owed for this
  year."). Line: "Credits given this year: Rs X (n credits), already taken off the charges above."
- Actions: Download CSV.
- Source: `apps/web/app/(school)/reports/outstanding/outstanding-report.tsx`

#### 91. Daily cash — `/reports/daily-cash`
- Purpose: one day's cash: what came in, where it is now (still with a collector or handed over),
  and cash going out, with a balancing identity line.
- Used by: `finance.report.view`.
- Shows: filter "Day" (default today), "Download CSV". Sections (small medium-weight headings):
  1. "Cash in on <day>": summary lines Cash received · Voided before handover (negative) · Still
     with collectors · Handed over. Identity line: a check icon and "Rs A − Rs B = Rs C with
     collectors + Rs D handed over" — normal text when it balances, red with a warning-triangle icon
     when it does not.
  2. "Still with collectors": table Collector · Since · Amount (empty "No cash from this day is
     waiting to be handed over.").
  3. "Handed over": table Collector · Status (outline badge "Waiting to be counted", or "Counted by
     <name>" with red "short Rs X, recovered / written off / explained by a void" or muted "over
     Rs X") · From this day · Handover expected · Counted ("—" if not yet) (empty "No cash from this
     day has been handed over."). Optional line "Voided after handover: Rs X (still in the
     handovers' expected amounts)."
  4. "Cash out on this day": summary lines Refunds paid in cash · Cash expenses (note "includes Rs X
     of shortfalls written off") · Salaries paid in cash.
- Actions: Download CSV.
- Source: `apps/web/app/(school)/reports/daily-cash/daily-cash-report.tsx`

#### 92. Concessions report — `/reports/concessions`
- Purpose: how much a year's concessions took off the charges, and for how many students.
- Used by: `finance.report.view`.
- Shows: filters "Academic year", "Group by" (Fee head default / Class), "Download CSV". Table:
  grouping · **Students** · **Reduction**; footer Total (empty "No concessions this year.").
- Source: `apps/web/app/(school)/reports/concessions/concessions-report.tsx`

#### 93. Expenses report — `/reports/expenses`
- Purpose: what was spent in a range (max 92 days), grouped; what still waits for approval; and each
  recorder's sub-threshold expenses so a run of small ones is visible.
- Used by: `finance.report.view`.
- Shows: filters From / To (last 30 days), "Group by" (Category default, Day, Method, Recorded by),
  "Download CSV". Grouped table (empty "No expenses in this range."). Line "Waiting for approval
  (not in the total): Rs X (n expenses)." Section "At or below the approval threshold, by recorder":
  table Recorded by · Count · Amount (empty "None in this range.").
- Source: `apps/web/app/(school)/reports/expenses/expenses-report.tsx`

#### 94. Payroll report — `/reports/payroll`
- Purpose: each month's salary totals over up to 24 months.
- Used by: `finance.report.view`.
- Shows: filters From / To (month pickers; default the last 12 months), "Download CSV". Table:
  **Month** · **Staff** · **Gross** · **Deductions** · **Adjustments** · **Net** · **Paid** ·
  **Unpaid**, footer Total (empty "No payroll in these months.").
- Source: `apps/web/app/(school)/reports/payroll/payroll-report.tsx`

#### 95. Financial statement — `/reports/financial-statement`
- Purpose: income against expenditure, one row per month of the chosen window, with a total.
- Used by: `finance.report.view`.
- Shows: filters "Window" (Academic year default / Term / Dates); "Academic year" (year and term
  windows); "Term" ("Choose a term", term window); From / To (dates window; default 1 January to
  today); "Basis" (School default / Received / Verified); "Download CSV". Line "<from> to <to> ·
  Basis: **Received** (school default)". A wide 13-column table: **Month** · Receipts · Refund
  reversals · Refunds · **Net receipts** (bold) · Expenses · Shortfall write-offs · Salaries ·
  Advances paid · Advance recoveries (muted, header note "already inside salaries") · Staff ·
  **Expenditure** (bold) · **Net** (bold; red when negative); footer Total. Explanatory footnote:
  "Net receipts are receipts and refund reversals less refunds. Expenditure is expenses, shortfall
  write-offs, salaries and advances paid (salaries and advances together are the staff column);
  advance recoveries are already inside salaries and are not subtracted again."
- States: term window with no term: card "Choose a term" — "The statement covers the term's
  dates."; dates window with a blank date: red line "Choose both dates."; no months: card "Nothing in
  this window".
- Source: `apps/web/app/(school)/reports/financial-statement/financial-statement-report.tsx`

#### 96. Children's fees — `/my-children`
- Purpose: a guardian's view of each child's dues, the deposit slips they sent and what became of
  them, and the family's receipts; sending a new deposit slip.
- Used by: parent (guardian capacity; sidebar "Children's fees"). No capability; data is the
  guardian's own children only.
- Shows: page header "Children's fees" — "What is owed, the deposit slips you sent, and your
  receipts." Then, stacked full-width cards:
  1. **Where to pay** (only if the school recorded accounts): one line per account — bold bank
     name (or JazzCash / Easypaisa / Bank), account number · account title — then "After paying,
     send the slip below. Cash is paid at the school office."
  2. **One card per child** (title = child's name): a large bold amount "Rs X owed · next due
     <date> · Rs Y paid in advance"; a table For (fee head + month) · Due · Owed; then either a
     "Send a deposit slip" outline button (if the school accepts slips) or the line "The school
     takes fees at the office." Under it, "Deposit slips sent" (last 10): bordered items with the
     amount (verified amount if verified), "<method>, paid <date>", a status badge (Verified =
     solid, Not accepted = red, others = secondary grey; values Waiting for the office, Verified,
     Not accepted, Withdrawn, Expired (no slip)), the office's decision reason, "The slip has not
     reached the school yet." for a pending claim without image, a "View slip" link (only to the
     parent who sent it) and a ghost "Withdraw" button (own pending claims).
  3. **Receipts** (last 25): lines "Receipt <label>" (link-style button) · amount · date · red
     "Void" badge if voided; "No receipts yet." when none.
- Actions:
  - "Send a deposit slip" expands an inline form inside the child's card (not a dialog): Paid by
    (Bank transfer, JazzCash, Easypaisa), Amount (Rs), Paid on (date ≤ today), Transaction or slip
    number (optional, ≤ 60), Note (optional, ≤ 300), "Slip (photo or PDF, up to 5 MB)" file input.
    Red alert for problems: "Enter the amount you paid.", "Choose the photo or PDF of the slip.",
    "Choose a JPEG, PNG or PDF file.", "The file is larger than 5 MB.", "At most ten slips a day. Try
    again tomorrow." Buttons "Send slip" and ghost "Cancel". Toast "Slip sent. The office will check
    it."
  - "Withdraw" → immediate (no confirm), toast "Slip withdrawn."
  - "Receipt <label>" → receipt dialog.
- Dialogs:
  - **Receipt <label>** (on-screen, not a print view; parents have no printable receipt): "Rs X
    paid <date> · <academic year>", one line per own child "<child>: <fee head> <month>" or
    "Advance (kept for later fees)" with amount, a muted "Other children Rs X" line when the payment
    also covered children not linked to this login, red "This receipt was voided." No close button
    text beyond the dialog's own X.
- States: loading skeleton while the session loads; no children: card "No children are linked to
  your account" — "Ask the school office."; each child's dues and the receipts card have their own
  loading/error states (3 rows).
- Source: `apps/web/app/(school)/my-children/page.tsx`, `my-children/my-children-fees.tsx`

#### 97. Children's results (child picker) — `/my-children/results`
- Purpose: pick a child to see their results.
- Used by: parent (guardian capacity; sidebar "Children's results").
- Shows: page header "Children's results" — "Published term results, report cards and class
  tests." A narrow list (max-width ~28rem) of bordered rows, each the child's full name with a
  chevron-right icon; the whole row is a link.
- Actions: row → `/my-children/<id>/results`.
- States: loading skeleton; no children: "No children are linked to your account" — "Ask the
  school office."
- Source: `apps/web/app/(school)/my-children/results/page.tsx`, `my-children/results/my-children-results.tsx`

#### 98. Child's results — `/my-children/[id]/results`
- Purpose: one child's published term results, report card and class-test marks, for a guardian.
- Used by: parent; the child must be one of the guardian's linked children.
- Shows: back link "← Children's results"; page header = the child's full name, description
  "Published term results, report cards and class tests."; then the shared **Results view** (see
  next entry) with guardian wording.
- States: child not in the guardian's list: card "Child not found" — "Pick one of your children
  from the list."
- Source: `apps/web/app/(school)/my-children/[id]/results/page.tsx`, `[id]/results/child-results.tsx`,
  `my-results/_lib/my-results-ui.tsx`

#### 99. My results — `/my-results`
- Purpose: the student's own published results, report cards and class tests.
- Used by: student (student capacity; sidebar "My results").
- Shows: page header "My results" — "Your published term results, report cards and class tests."
  Then the shared **Results view**:
  - "Academic year" select (only when the student has results in more than one year).
  - Withheld notice when the school holds the card back for dues: to a **guardian** an alert
    "Report card held back for unpaid fees" — "Rs X is owed. The full report card shows here once
    the fees are paid; contact the school office." (or "…once the school says the fees are
    cleared."); to the **student** an alert "Report card not available" — "Please ask your parent or
    the school office." (never mentions fees or amounts).
  - A row of selectable result chips, one per published term plus "Final result": term name, and
    "72.5% · B · Revised" underneath; the selected chip has a primary border and a tinted fill. The
    latest is selected by default.
  - The **report card** card for the selected result: school name (small, muted) over the title
    "<Term or Final result> · <year>"; badges on the right: red "Superseded", outline "Imported",
    secondary "Revised <date>"; line "<student> · Admission no. X · <Class – Section> · Roll no. N".
    Table: Subject (with an outline "Ab" or "Ex" marker badge) · Marks ("obtained / max" or "—") ·
    Percentage · Grade; footer Total row with totals, overall percentage and grade. Legend when any
    marker shows: "Ab: absent from the exam, counted as 0. Ex: absence from the exam excused; the
    subject is composed from the tests taken." Figures grid: Result (Passed / Not passed / —),
    Position ("3 of 32", when the school shows it), Attendance (%, when shown). "Class teacher’s
    remark" with the remark text (when shown).
  - **Class tests** card — "Marks appear as the teacher enters them.": table Date · Subject · Test
    ("<test name> · <term>") · Marks ("obtained / max", "Absent", "Excused"); 20 per page with
    "Newer" / "Older" buttons; "No class test has been marked yet."
- Actions: change year, pick a result chip, page class tests. No print or download of the report
  card on this screen.
- States: loading (3 rows), error, no permission; "No results published yet" — "A term result
  appears here once the school publishes it."; report card 404: "Result not available" — "It may
  have been replaced by a corrected result."
- Source: `apps/web/app/(school)/my-results/page.tsx`, `my-results/_lib/my-results-ui.tsx`

### 4.C Web — sign-in screens (school and platform)

#### 100. Sign-in frame (school and platform) — `(auth)` layout
- Purpose: the frame every sign-in screen sits in, school and platform alike.
- Used by: anyone signed out.
- Shows: a full-viewport light-grey (`muted/40`) background with one centred card, max width
  ~24rem (`max-w-sm`), 16px side padding, 48px vertical padding. No logo, no product name, no
  school name, no footer, no illustration. Every screen inside is a shadcn Card: title, grey
  description, fields stacked, a full-width large primary button, and a small centred muted link
  underneath. Field errors appear under fields; refusals from the API show as a red form-level
  line at the top of the form.
- Source: `apps/web/app/(auth)/layout.tsx` (re-used by `apps/web/app/platform/(auth)/layout.tsx`)

#### 101. School sign in — `/login`
- Purpose: sign in to a school's console (staff, parent or student).
- Used by: every school user. The account is created by the office; nobody self-registers.
- Shows: card "Sign in" — "Use the account your school office created for you." Fields: "School
  code" (≤ 12; pre-filled with the last school code used on this browser — the only thing
  remembered), "CNIC or B-Form number" (numeric keyboard, hint "13 digits. Dashes are optional.",
  ≤ 15 chars), "Password". Button "Sign in" ("Signing in…"). Link "Forgot your password?".
- Actions: submit → on success enters the console (where the person lands depends on role); on
  failure the password is cleared.
- States: validation "Enter your school code: 3 to 12 letters or numbers.", "Enter the 13 digits of
  your CNIC or B-Form number.", "Enter your password."; wrong details: "School code, username or
  password is incorrect." (one generic sentence for every wrong combination); rate limited / locked:
  "Too many attempts. Try again in N minutes."; server unavailable: "Sign-in is unavailable at the
  moment. Try again shortly."
- Source: `apps/web/app/(auth)/login/page.tsx`, `(auth)/login/login-form.tsx`, `(auth)/auth-fields.ts`

#### 102. Forgot password — `/forgot`
- Purpose: request a password-reset link to the account's verified email.
- Used by: any school user with a verified email; others are reset by the office.
- Shows: card "Reset your password" — "We will email a reset link to the verified address on your
  account." Fields: School code (remembered), CNIC or B-Form number. Button "Send reset link"
  ("Sending…"). Link "Back to sign in".
- After submit (always the same answer, whether or not the account exists): card "Check your email"
  — "If this account has a verified email address, a link to reset the password has been sent to
  it. The link works for 15 minutes." then "No email on your account, or nothing arrived? Ask your
  school office to reset your password. They will reset it to the default." and an outline full-width
  "Back to sign in" button.
- States: field validation as on sign in; API refusal (e.g. rate limit) as a form-level line.
- Source: `apps/web/app/(auth)/forgot/page.tsx`, `(auth)/forgot/forgot-form.tsx`

#### 103. Choose a new password (reset link) — `/reset/[code]`
- Purpose: the page an emailed reset link opens; the secret token is in the URL fragment and is
  read in the browser only.
- Used by: the account holder from their email.
- Shows: while reading the link, a 3-row skeleton. Then card "Choose a new password" — "After this,
  every device signed in to your account is signed out." Fields "New password" (hint "8 to 128
  characters. Not your identity number.") and "Confirm new password" ("The passwords do not
  match."). Button "Set new password" ("Saving…").
- Actions: success → toast "Password changed. Sign in with your new password." and go to sign in.
- States: missing/expired/used token or a bad school code: card "This link cannot be used" — "Reset
  links work once, for 15 minutes. Request a new one." with an outline full-width "Request a new
  link" button.
- Source: `apps/web/app/(auth)/reset/[code]/page.tsx`, `reset/[code]/reset-form.tsx`, `(auth)/link-states.tsx`

#### 104. Verify email address — `/verify-email/[code]`
- Purpose: confirm an email address from the emailed link; verification happens only on a button
  press, never on page load.
- Used by: a school user who added an email.
- Shows: skeleton while reading the link; card "Verify your email address" — "Confirm that this
  address belongs to you. Password reset links will be sent to it." with one full-width button
  "Verify email address" ("Verifying…"); a red bordered alert box for an API error.
- States: success card "Email verified" — "Password reset links will go to this address. You can now
  change your password." with "Go to your account"; unusable link card "This link cannot be used" —
  "Verification links work once, for 24 hours, and only for the address they were sent to. Sign in
  and ask for a new link from your account page." with "Go to your account".
- Source: `apps/web/app/(auth)/verify-email/[code]/page.tsx`, `verify-email/[code]/verify-email.tsx`

#### 105. Platform sign in — `/platform/login`
- Purpose: sign in to the platform console (the company's own admins).
- Used by: platform admin.
- Shows: (same centred-card frame) card "Platform sign in" — "For ASMS platform administrators."
  Fields: Email (autofocus), Password, "Authenticator code — leave blank on first sign-in" (6
  digits; "The code is 6 digits."). Button "Sign in" ("Signing in…"). No forgot-password link.
- Actions: success → console, or the enrolment / change-password step if pending.
- States: one generic failure "Email, password or code is incorrect."; the code field is cleared on
  failure; rate-limit sentence as above.
- Source: `apps/web/app/platform/(auth)/login/page.tsx`, `login/platform-login-form.tsx`

#### 106. Set up your authenticator — `/platform/enrol`
- Purpose: first sign-in, step one: enrol a TOTP authenticator (second factor is mandatory).
- Used by: platform admin on first sign-in.
- Shows: card "Set up your authenticator" — "Platform accounts need a code from an authenticator
  app at every sign-in. Use any app that supports time-based codes." Step 1: one full-width button
  "Set up authenticator" ("Preparing…"). Step 2: numbered instructions "1. Scan the QR code with your
  authenticator app, or type the key by hand. 2. Enter the 6-digit code the app shows."; a 200px QR
  code on a white bordered panel; "Setup key" label with the secret in monospace groups of four;
  field "Authenticator code"; button "Confirm" ("Checking…"). Always: ghost full-width "Cancel and
  sign out".
- States: wrong code → field error from the API; expired setup: "The setup was not started or has
  expired. Set up the authenticator again."; API error box (red, bordered).
- Source: `apps/web/app/platform/(auth)/enrol/page.tsx`, `enrol/totp-enrolment.tsx`

#### 107. Change your password (platform) — `/platform/change-password`
- Purpose: forced password change for a platform admin before entering the console.
- Used by: platform admin with a pending password change.
- Shows: card "Change your password" — "Choose a new password before you continue. Your other
  sessions will be signed out." Fields: Current password, New password (hint "12 to 128
  characters."; "Use at least 12 characters.", "The new password must be different from the current
  one."), Confirm new password. Button "Change password" ("Saving…"); ghost "Sign out".
- Actions: success → toast "Password changed." and into the console.
- States: wrong current password → field error from the API.
- Source: `apps/web/app/platform/(auth)/change-password/page.tsx`, `change-password/change-password-form.tsx`

### 4.D Web — platform console (the ASMS provider)

#### 108. Platform console shell — `/platform` (layout)
- Purpose: the app frame of the platform console.
- Used by: platform admin (platform admins hold no capabilities; every entry shows).
- Shows: the shared AppShell (same as the school console) titled "ASMS Platform", sidebar entries:
  Schools · Delivery health · Plans · Invoices · Support access · Platform settings. Top bar right:
  the admin's email (hidden on small screens) and a ghost "Sign out" button with a log-out icon.
  `/platform` redirects to `/platform/schools`.
- States: while checking the session, a skeleton in the content area; a session that belongs
  elsewhere (enrolment, password change, signed out) is redirected; any other failure shows the
  standard error card with "Try again".
- Source: `apps/web/app/platform/layout.tsx`, `platform/(console)/layout.tsx`,
  `platform/(console)/page.tsx`, `platform/(console)/platform-console.tsx`, `apps/web/lib/nav.ts`

#### 109. Schools — `/platform/schools`
- Purpose: every school (tenant) on the platform.
- Used by: platform admin.
- Shows: page header "Schools" — "Every school on the platform." with a primary "New school" button
  (plus icon) at the right. Filters: "Search" (placeholder "Name or short code"; hints for a too-short
  term; if an identity number is typed: "Search by school name or short code."), "Status" (All
  statuses, Trial, Active, Suspended, Terminated). Columns (all but Time zone sortable by clicking the
  header): **Name** (link to the school) · **Short code** (monospace, small) · **Status** badge
  (Trial = outline, Active = secondary grey, Suspended and Terminated = red) · **Time zone** (muted)
  · **Created** (date). School status values: trial, active, suspended, terminated.
- Actions: "New school" → `/platform/schools/new`; name → detail.
- States: standard. Empty: "No schools yet" — "Create the first school to give it a console." with
  an outline "New school" button; filtered: "No schools match" — "Try a different status or search."
- Source: `apps/web/app/platform/(console)/schools/page.tsx`, `schools/school-list.tsx`, `schools/school-ui.tsx`

#### 110. New school — `/platform/schools/new`
- Purpose: create a tenant. The school starts on trial; its settings, counters, eight seeded fee
  heads and three leave types are created with it.
- Used by: platform admin.
- Shows: page header "New school" — "The school starts on trial." A single card (max ~36rem) with:
  "School name" (2–200, autofocus); "Short code" (hint "3–12 lower-case letters or digits. It cannot
  be changed later."); "Time zone" (select of every browser time zone, default Asia/Karachi, shown
  with spaces for underscores); "Fee due day" (number, default 10, hint "Day of the month, 1–28. The
  principal can change it later." — the range comes from shared constants). Buttons "Create school"
  ("Creating…") and an outline "Cancel" link.
- Actions: success → toast "<name> created." and the school's detail page. If the short code is
  taken, the field shows the API's message and, when found, a line "Open <name> — the school using
  this code." (covers a timed-out first attempt).
- States: validation "3 to 12 lower-case letters or digits.", "Pick a time zone.", "Enter a day
  from 1 to 28."
- Source: `apps/web/app/platform/(console)/schools/new/page.tsx`, `schools/new/create-school-form.tsx`

#### 111. School detail — `/platform/schools/[id]`
- Purpose: one school's record for the platform: details, messaging knobs, billing, status, the
  principal's login and support access.
- Used by: platform admin.
- Shows: back link "← Schools". Page header = school name, description "Short code <code>"; on the
  right (not for terminated schools) three outline buttons: "Open support access" (life-buoy icon),
  "Issue principal login" (key icon), "Change status" (dropdown with chevron). Two-column layout on
  large screens (main column + a 20rem right column):
  - Main column, three cards:
    1. **School details** — description "The short code cannot be changed." (or "This school is
       terminated. Its record is frozen and cannot be edited."). Fields: School name; Short code
       (read-only monospace text); Time zone. Buttons "Save changes" and outline "Discard" (both
       disabled until something changes; hidden when terminated). Toast "School saved."
    2. **Messaging** — description "The school sees its SMS limit but cannot change it. A new limit
       applies to the next SMS; one below this month’s use holds back further SMS until next month.
       A limit set here replaces the plan’s allowance until “Use the plan’s allowance” under
       Billing." Fields: "Monthly SMS limit" (hint "SMS parts per calendar month, 0 to 100,000.");
       "WhatsApp provider" (Platform default (now <provider>) / WAHA (QR pairing) / WhatsApp Business
       Cloud API; a provider switched off on this deployment is disabled; hint "Decides how the
       school connects a new number. A number already connected keeps working as it is."); "SMS
       provider" (Platform default (now Sendpk) / Sendpk). Buttons "Save messaging" / "Discard".
       Toast "Messaging settings saved."
    3. **Billing** — description "Billed each month on the plan whose band holds the school’s
       student count, unless pinned to a plan." Three figures: **Plan** (plan name + badge "Pinned"
       secondary or "From count" outline; "Since <date>"; or "None yet"), **Students on the roll**
       (count, "Counted <date>", or "Not counted yet"), **SMS limit** ("N a month", outline badge "Set
       by hand", and a link-button "Use the plan’s allowance" when set by hand). For terminated
       schools a grey box "Terminated <date>. Its data is retained until <date>; nothing is deleted
       automatically." Buttons "Pin to a plan" / "Change pinned plan" (outline) and ghost "Unpin".
       "Invoices" sub-table (last 12): Invoice (monospace number) · Month ("October 2026") · Amount ·
       Due · Status badge (see Invoices). Empty: "No invoices yet" — "The first is issued on the 1st
       after the school becomes active."
  - Right column card **Record**: Status badge · Short code · Created (date-time) · Terminated and
    Retention ends (when terminated) · Last updated.
- Dialogs:
  - **Change status** dropdown items (only legal transitions: trial → active/suspended/terminated;
    active → suspended/terminated; suspended → active/terminated; terminated → none): "Activate",
    "Suspend", "Terminate" (red). Each opens confirm-with-reason "<Activate school | Suspend school |
    Terminate school>: <name>" with descriptions "The school’s users can sign in and work normally
    again." / "The school keeps working; a banner is shown to its users until it is activated
    again." / "Every school user loses access and the record is frozen. This is final." Suspend adds
    a checkbox (default on) "Also set this school’s SMS allowance to 0" — "Now N a month. Change it
    back under Messaging when the school is activated." Terminate's confirm button reads "Continue"
    and opens a second dialog "Terminate <name> permanently?" — "Termination is final. The school
    cannot be activated again, its record is frozen, and every one of its users loses access."
    Cancel / red "Terminate permanently". Toast "<name> is now suspended. Its SMS allowance is 0."
  - **Issue principal login: <name>** — "Creates the principal’s staff record and sign-in. Their
    username and first password are their CNIC digits." Fields: Full name, CNIC (hint "13 digits.
    Dashes are optional."), Mobile number (e.g. "0300 1234567"), and — only after the API says the
    school already has an active principal — "Reason" with the message "This school already has an
    active principal. Say why another is needed; the existing principals will be told." Buttons
    Cancel / "Issue login". Second step if the CNIC already signs in (e.g. as a parent): "This person
    already has a sign-in" — "<name> already signs in to <school>, for example as a parent." with a
    bullet list "sign them out everywhere; reset their password to the default, their CNIC digits;
    clear their email address." and "They will be asked to change that password the next time they
    sign in." Buttons "Back" / red "Reset and issue login". Success step "Principal login issued" —
    "<name> can now sign in to <school>." (or "…existing sign-in at this school now carries the
    principal role.") and "They sign in with school code <code> and their CNIC digits as the
    username. Their password is the same digits; they will be prompted to change it." Button "Done".
  - **Open support access to <name>** — "Read-only, for a few hours. The principals are told who
    opened it and why, and every record you read is in their audit log. Messages, documents, payroll
    and identity numbers are never shown." Fields: "Reason (shown to the principals)" (3–500; "Never
    write an identity number here."), "Ticket reference" (≤ 40), "Authenticator code" (a fresh 6-digit
    code; "That code is not valid, or was already used. Wait for the next one."). Form errors "This
    school already has open support access. Close it first, or ask its holder." / "You already hold
    three open sessions. Close one first." Buttons Cancel / "Open access" → goes to the support
    session page.
  - **Pin <name> to a plan** — "The school is billed on this plan whatever its student count, until
    unpinned. Its SMS limit becomes the plan’s allowance, replacing any limit set by hand." Fields:
    Plan ("<name>: 0–150 students, Rs X a month"), From (date; hint "On or after <date>, when the
    current plan started."), Reason. Buttons Cancel / "Pin to plan".
  - **Unpin <name>** (confirm-with-reason) — "From today the school is billed on the plan its
    student count falls in, and its SMS limit follows that plan unless it was set by hand."
- States: loading (4 rows); not found: "School not found" — "It may have been mistyped in the
  address. Find it in the school list."; the billing card has its own loading/error.
- Source: `apps/web/app/platform/(console)/schools/[id]/page.tsx`, `[id]/school-detail.tsx`,
  `[id]/status-change.tsx`, `[id]/issue-principal-login.tsx`, `[id]/messaging-knobs.tsx`,
  `[id]/school-billing.tsx`, `platform/(console)/support/open-support-session.tsx`,
  `platform/(console)/billing-ui.tsx`, `platform/(console)/messaging-ui.ts`

#### 112. Plans — `/platform/plans`
- Purpose: the subscription price tiers: bands of student counts (never overlapping among active
  plans), a monthly price and a bundled SMS allowance.
- Used by: platform admin.
- Shows: page header "Plans" — "Price tiers by student count. A school is billed each month on the
  band holding its count, unless pinned to a plan." with a primary "New plan" button (plus icon).
  Filter "Status": Active (default) / Archived / All. Columns: **Plan** (name; ghost "Archived" badge)
  · **Band** ("0–150 students" or "501+ students") · **Monthly price** · **SMS a month** · row
  actions. Plan status values: active, archived.
- Actions: row menu on active plans: "Edit" → dialog; "Archive" (red) → confirm-with-reason
  "Archive plan: <name>" — "An archived plan keeps its invoices but no school can be billed on it
  again, and its band becomes free for a new plan. A plan a school is on cannot be archived. This
  cannot be undone."
- Dialogs:
  - **New plan / Edit <name>**: description "The band is fixed once the plan exists. Active bands
    may not overlap." (new) or "The band is fixed. A new price or allowance applies from the next
    monthly run." (edit). Fields: Name (2–60), From (students), To (students) (hint "Blank: no upper
    limit."; both disabled when editing), Monthly price (Rs), SMS a month (hint "Becomes the school’s
    SMS limit unless set by hand."). Errors "This band overlaps an active plan.", "Must be at least
    the lower edge.", "Whole rupees, up to 10,000,000.". Buttons Cancel / "Add plan" or "Save
    changes".
- States: standard; empty "No plans yet" — "No school can be invoiced until the price tiers are
  entered."; archived filter: "No archived plans" — "Archived plans keep their invoices and history."
- Source: `apps/web/app/platform/(console)/plans/page.tsx`, `plans/plan-list.tsx`

#### 113. Invoices — `/platform/invoices`
- Purpose: every school's monthly subscription invoice; recording payments by hand; listing the
  schools past the 15-day grace (eligible for suspension — suspension itself is done on the school's
  page).
- Used by: platform admin.
- Shows: page header "Invoices" — "Each school’s monthly subscription invoice. Invoices are issued on
  the 1st; overdue and eligibility are marked daily." with an outline "Issue month" button
  (calendar-plus icon). Filters: "Status" (All statuses, Issued, Paid, Void), "Suspension" (Any /
  Eligible for suspension), "Order" (Newest first / Due date, earliest first). Columns: **Invoice**
  (monospace number) · **School** (link) · **Month** ("October 2026") · **Plan** (plan name; "N
  students" underneath) · **Amount** · **Due** · **Status** badge · row actions. Invoice status
  values: issued, paid, void; an issued invoice displays as "Issued" (outline), "Overdue" (red) or
  "Eligible for suspension" (red); Paid = secondary; Void = ghost.
- Actions: row menu on issued invoices: "Record payment" → dialog; "Void" (red) →
  confirm-with-reason "Void invoice <no>" — "A void invoice is kept on record. The month becomes open
  again: the next run for it issues a new invoice with a new number." Toast "<no> voided. The next
  run for <month> issues a new one."
- Dialogs:
  - **Record payment for <no>**: "<school>, <month>. Only the full amount, **Rs X**, can be
    recorded." Fields: Received on (date, not future), Reference (required, ≤ 60). Buttons Cancel /
    "Record Rs X". Toast "<no> marked paid."
  - **Issue a month**: "Runs the monthly invoicing by hand, as on the 1st. A school already invoiced
    for the month is left as it is." Field Month (not later than this month). Buttons Cancel /
    "Issue invoices". Result view: title "<Month> issued", "N new invoices; M already invoiced.", a red
    alert "K could not be issued — Run the month again to retry them.", and a scrollable list "Not
    invoiced (n)" of rows "School <id>" (link) with reasons "became active during or after the month"
    / "terminated" / "no student count in the last 7 days" / "no plan band holds its student count".
    Button "Done".
- States: standard; empty "No invoices yet" — "Invoices are issued on the 1st of each month once
  plans exist."; with suspension filter: "No school is past its grace period with an unpaid
  invoice."; filtered: "No invoices match" — "Try a different status."
- Source: `apps/web/app/platform/(console)/invoices/page.tsx`, `invoices/invoice-list.tsx`,
  `platform/(console)/billing-ui.tsx`

#### 114. Delivery health — `/platform/messaging`
- Purpose: how each school's messages are getting through, from a daily rollup; no message content
  or phone numbers.
- Used by: platform admin.
- Shows: page header "Delivery health" — "How each school’s messages are getting through, from the
  rollup. No message content or phone numbers are shown." Filters: Search ("School name or short
  code"; red hint if an identity number is typed: "Search by the school’s name or short code."),
  "WhatsApp" (Any, Connected, Down, Waiting to connect, No number), "School status" (All but
  terminated, Trial, Active, Suspended, Terminated), "Sort" (Name, A–Z; Name, Z–A; Most failures
  today; Most SMS used). Columns: **School** (link; short code in monospace and a status badge when
  not active, underneath) · **WhatsApp** (badge: Waiting to connect = outline, Connected = secondary,
  Down = red, Disabled = outline, No number = ghost; "Last working <date time>"; a monospace error code
  when not connected) · **Today** and **Yesterday** (small per-channel lines: "**WhatsApp** 120 sent ·
  110 delivered · 3 failed (red) · 2 held", same for SMS, Push, Email; or "None") · **SMS this month**
  ("used / cap", red when at or over cap) · **Computed** (date-time or "Not yet").
- Actions: none beyond filters and the school link.
- States: standard; empty "No schools yet" — "Schools appear here once created."; filtered "No
  schools match" — "Try a different search or filter."
- Source: `apps/web/app/platform/(console)/messaging/page.tsx`, `messaging/delivery-health.tsx`

#### 115. Platform settings — `/platform/settings`
- Purpose: platform-wide messaging defaults for every school left on "platform default".
- Used by: platform admin.
- Shows: page header "Platform settings" — "Defaults for every school." One card (max ~42rem)
  "Messaging providers" — "Applies to every school on platform default, at once. A school’s WhatsApp
  number that is already connected keeps working through its own provider. Last changed <date
  time>." Fields: "Default WhatsApp provider" (WAHA (QR pairing) / WhatsApp Business Cloud API; one
  switched off on this deployment is disabled and labelled "(switched off on this server)"; hint "How
  schools on the default connect a new WhatsApp number."), "Default SMS provider" (Sendpk; hint "Used
  for the next SMS of every school on the default."). Buttons "Save changes" / "Discard" (disabled
  until changed). Toast "Platform settings saved."
- States: standard card states (3 rows).
- Source: `apps/web/app/platform/(console)/settings/page.tsx`, `settings/platform-settings.tsx`

#### 116. Support access — `/platform/support`
- Purpose: every read-only support session on a school, newest first. Sessions are opened from a
  school's page.
- Used by: platform admin. Only the admin who opened a session can read through it or close it.
- Shows: page header "Support access" — "Read-only sessions on a school, opened from the school's
  page. Each lasts a few hours, the principals are told, and every read is in both audit logs."
  Filter "Status": Open (default) / Ended / All. Columns: **School** (a link only for my own open
  sessions) · **Status** (solid badge "Open until <date time>", or secondary "Closed" / "Revoked by
  the school" / "Expired") · **Opened by** ("You" or the admin's email) · **Ticket and reason**
  ("<ticket> · <reason>", muted) · **Opened** (date-time) · row actions. Support session status
  values: open, ended (end kinds closed, revoked, expired).
- Actions: row menu (own open sessions): "Close access" (red; immediate, no confirmation). Toast
  "Access to <school> closed."
- States: standard; empty "No open support access" (open filter) or "No support sessions" — "Open
  access from a school's page when a ticket needs it."
- Source: `apps/web/app/platform/(console)/support/page.tsx`, `support/support-session-list.tsx`

#### 117. Support session — `/platform/support/[id]`
- Purpose: the six read-only views a support session may open on one school; every fetch is
  audited in both logs.
- Used by: the platform admin who opened the session, while it is open.
- Shows: back link "← Support access". Page header = school name, description "Ticket <ref> ·
  <reason>", outline "Close access" button (x-circle icon) at right. A line with the session status
  badge and "Read-only. Every view below is recorded in the school's audit log." Three toggle buttons
  acting as tabs: "Student and fees" (default) · "School settings" · "Audit log".
  - **Student and fees**: card "Find a student" — "By admission number only. Identity numbers are
    never shown or searched." Field "Admission number" (≤ 30) and outline "Find" (search icon).
    Results list rows "<name> · <admission no> · <class section or 'no current class'> · <status>"
    each with an outline "Open". Opening shows: a student card (name; "Admission X · admitted <date> ·
    <status> · <year>, <class section>"; guardians "<name> (<relationship>) · <phone or 'no phone'> ·
    primary contact · pays fees" or "No guardian linked."); a **Charges** table: Charge (head + raw
    period like "2026-04") · Due · Amount · Paid (paid + credited) · Owing · Status (raw value); a
    **Payments** table: Received · Receipt (or "—") · Method (raw value with spaces) · Amount · For
    this student · Status (raw value). Each paginated, 25 per page.
  - **School settings**: card titled "<school name> (<short code>)" with a two-column definition
    list: Status, Timezone, Fee due day, Fee cut-off day, Late fee ("Rs X after N days" or "Off"),
    Pay day, Expense approval above, Periods a day, Student logins (On/Off), Late counts as,
    Financial statement basis (raw values for status, late-counts-as and basis).
  - **Audit log**: card "Audit log" — "The school's own log, as its audit screen shows it (at most 92
    days)." From / To date inputs (default last 7 days). Table When · Action (monospace action code) ·
    By · Record ("<subject type> <id>") · Reason; paginated.
- States: not found: "Session not found" — "It may have been mistyped. Find it in the support list.";
  someone else's open session: "Another admin holds this session" — "Only the admin who opened it can
  read through it."; ended: "This session has ended" — "Open new access from the school’s page if the
  ticket still needs it."; a view refused because the session just ended: "This session has ended" —
  "The school revoked it, it expired, or it was closed."; empties "No student with that admission
  number" — "Check the number with the school.", "No charges" — "Nothing has been charged to this
  student.", "No payments" — "No payment has reached this student.", "Nothing recorded" — "No entries
  in these dates."
- Source: `apps/web/app/platform/(console)/support/[id]/page.tsx`, `support/[id]/support-session-views.tsx`

---

### 4.E Android app — the frame and shared building blocks

Source of truth: `apps/mobile` (React Native, Expo SDK 57, Expo Router, Android only, portrait only). Everything below is read from the code as it stands. Labels in quotes are the exact strings shipped. "Secure" means the screen sets Android FLAG_SECURE while open (no screenshots, no recent-apps thumbnail, no screen recording) because it shows a child's name or a family's money; designs for those screens cannot rely on screenshots being shared.

#### Identity
- App name: **"ASMS"** (development builds: "ASMS Dev"). Android package `pk.asms.app` (provisional). Version 0.1.0. Portrait only. (`apps/mobile/app.config.ts`)
- **App icon: none configured.** `app.config.ts` has no `icon` / adaptive-icon entry, so the build uses the Expo default.
- **Splash:** background `#FFFFFF`, image `assets/splash-icon.png` at width 200, which the config comments describe as "a transparent placeholder until the school-facing logo exists". `assets/` contains only that one file.
- Status bar: dark content (`StatusBar style="dark"`).
- While the session starts, a full-screen spinner with the accessibility label "Starting" (`src/app/_layout.tsx`).

#### Full-screen gate (before tabs)
The root layout shows exactly one of these by session status: tabs (signed in), Sign in (signed out), Update required (server answered 426), No access (account has no capacity), Offline/Unreachable (cold start offline with nothing cached). `/` redirects to whichever applies. (`src/app/_layout.tsx`, `src/app/index.tsx`)

(The tab bar per role is in section 6.3.)

#### Theme (`src/ui/theme.ts`)
Light mode only ("the shape keeps a dark set additive"). One accent colour, the system font, no gradients, no decoration.

| Token | Value |
|---|---|
| background / card / popover | `#FFFFFF` |
| foreground | `#0A0A0A` |
| muted / secondary / accent | `#F5F5F5` |
| mutedForeground | `#737373` |
| secondaryForeground | `#171717` |
| border / input | `#E5E5E5` |
| primary | `#1D5AB0` |
| primaryForeground | `#FAFAFA` |
| ring | `#5787CE` |
| destructive | `#E7000B` |
| radius | 10 |
| space | xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32 |
| fontSize | caption 12 · small 14 · body 16 · title 18 · heading 22 |
| TAP_TARGET | 48 dp minimum |

Attendance status colours (white text on each, 4.5:1 or better; colour never the only signal — every chip carries a letter or word):

| Status | Colour | Letter | Word |
|---|---|---|---|
| present | `#15803D` | P | Present |
| absent | `#B91C1C` | A | Absent |
| late | `#B45309` | L | Late |
| on_leave | `#475569` | O | On leave |
| partial (day only) | `#B45309`, dashed border | — | Partly absent |
| not recorded | `#F5F5F5` fill, `#737373` hollow border | — | Not recorded |

Fonts: system font throughout; the only other face is `monospace` on the Diagnostics log. No custom font is loaded.

#### Shared components (`src/ui/`)
- **Screen**: safe-area page; optional title (22 bold, 16 px side padding), a right-hand *accessory* (usually the sync chip), a full-width *banner* slot, scrolling body (padding 16, 16 gap between blocks), optional pull-to-refresh (disabled offline), optional *footer* pinned below the scroll with a hairline top border (primary actions "in thumb reach"), optional `secure`.
- **Button**: 48 min height, radius 10, label 16 semibold. Variants: primary (blue fill, white text), secondary (white, grey border, black text), destructive (white, red border, red text), link (blue text, no box). Disabled/busy = 50 % opacity; busy replaces the label with a spinner.
- **Field**: label (14 semibold) above a bordered 48-high input; under it either a red error (14) or a grey hint (14). Error turns the border red.
- **ListRow**: the workhorse. Title (16) with optional grey detail line (14) beneath, optional right-aligned short grey *value* (14), hairline bottom border, 48 min height, grey press highlight. A destructive row has red title. No chevrons, no icons.
- **Sheet**: a bordered card (radius 10, 16 horizontal padding) grouping rows; optional title rendered as a 12-pt uppercase grey caption.
- **ModalSheet**: bottom sheet over a 40 % black backdrop, max 90 % height, top corners rounded; header with title (18 semibold) and a text "Close" link; scrolling content; optional pinned footer. Drawn inside the screen (not a native modal) so secure screens stay secure. Hardware back closes it.
- **ReasonSheet**: ModalSheet titled e.g. "Reason for the change"; lists the affected lines, a multiline "Reason" field (3–500 characters; refuses identity/phone numbers), a confirm button (default "Save with this reason").
- **DateSheet**: ModalSheet "Date": a plain list of the last 30 days, "Today, 22 Oct 2026" first, chosen row valued "Chosen". Not a calendar widget.
- **SegmentedPicker**: label plus a wrap of 48-high bordered option pills; chosen pill filled blue with white text. Used for every short (and some long) choice.
- **StatusChip**: 48×48 rounded square in the status colour with its letter.
- **MonthHeader**: "Previous" button · month title (18 semibold) · "Next" button (both secondary text buttons).
- **Paging**: "Previous" and "Next 25" (or "Next 50") secondary buttons; hidden on a single page.
- **Banner**: grey (`#F5F5F5`) rounded box with border, 14-pt text, optional blue semibold action and a grey "Dismiss". The "warning" tone only changes the border to `#5787CE`.
- **States** (`src/ui/states.tsx`): Loading (centred spinner), Empty (centred 18 semibold title + optional grey line; default "Nothing here yet"), Error (title "Something went wrong", message, "Try again"), No permission (title "You do not have access", "Your account does not have access to this. Ask your principal if you need it."), Not available offline (title "Not available offline" + per-screen sentence + "Try again"). Error messages: "Cannot reach the school. Check your connection and try again." for no answer, else "This could not be shown. Try again." or the server's own sentence.
- **AsOf**: a 12-pt grey line "as of 09:32" (today) or "as of 22 Oct 2026, 09:32", with " (device time)" when the server sent no date.
- **Attachment**: nothing loads until tapped. "Show photo" (secondary) with "12 KB — opens on tap" or "Needs a connection"; then a 160×160 thumbnail and "Show full size (12 KB)"; then a full-width 4:3 image. PDFs: "Open PDF (120 KB)" hands the file to the share sheet. Failure: "This file is no longer available."
- **AttendanceMonth**: 7-column grid, Sunday first, weekday letters S M T W T F S; each day cell shows the day number and a 24×24 mini chip with its letter; non-school days at 40 % opacity with no chip. Legend of dots (Present, Absent, Late, On leave, Partly absent for students, Not recorded). Summary lines beneath. Tapping a day opens a ModalSheet titled with the date: the chip, the word (or "Not a school day"/"Not a working day"), per-period lines "Period 2 — Late (arrived 08:40)", and "Amended" when it was.

#### Offline behaviour as the user sees it
- **Three kinds of screen:**
  1. *Cached reads* (calendar, today, register, diary, remarks, fees, inbox, announcements, tests and marks grids…): shown from the phone's SQLite cache with the banner **"Offline — showing what was saved, as of 09:32."** (or just **"Offline."**) when offline or when the last refresh failed. With nothing cached: "Not available offline" plus a screen-specific sentence.
  2. *Writes that wait on the phone* (the outbox): registers, diary entries and their photo, remarks, expenses and their receipt, deposit slips and their photo, new class tests, marks. Saving writes to the phone first and the app says so. These are the only offline-capable writes.
  3. *Online-only* (approvals, announcements, leave, payslips, results, timetable, events, transport, result sheets, amending a single mark, assigning cover, disputes, password change, sign-out of other devices): offline the screen shows an empty state **"Needs a connection"** with a sentence ("Results are read online only.", etc.), or the action button is disabled with the grey line **"Needs a connection"** beside it. Never a toast after the tap.
- **State line** under every item saved on the phone (`src/ui/StateLine.tsx`), grey 14 (red when failed):
  - "Saved on device" / "Saved on device · retrying in 3 min"
  - "Sending"
  - "Saved on server at 09:32" (only after the server confirmed)
  - "Not saved: <server's reason>"
- **Sync chip** in the header accessory of many screens (`src/ui/SyncChip.tsx`): hidden when nothing is waiting; otherwise a grey pill "3 on device", or with a red border and red text "1 not saved". Tapping opens Sync status.
- **Refused items** offer a remedy where the item is shown: "Add a reason and resend", "Reload and save again", "Open the existing entry", "Edit and resend", "Try again", or "Discard" (destructive, with a native confirm "Discard this item? It has not reached the school and will be lost." Keep / Discard).
- **Session ended with unsent items:** sign-in banner "Your session ended. Sign in again. 2 unsent items will be sent after you sign in." with action "Discard them"; if items were older than seven days and dropped, a dismissible warning banner "2 unsent items were discarded because your session ended: Register (4 Oct 2026), …" on Sign in and Home.
- Pull-to-refresh is the one manual refresh and is disabled offline.

#### Banners in use
- Home: offline notice; discarded-items notice; **default password**: "You are using the default password. Change it." with action "Change password" and "Dismiss".
- Sign in: session-ended / unsent-items notice; discarded-items notice.
- Register: "The amendment window closed. Ask the principal." / "Not a teaching day."
- New announcement: "Needs a connection".
- Marks grid: "Changed elsewhere: …" with "Reload"; "Not saved: …" with "Discard and enter again" or "Discard".
- Today: a dismissible info banner after arranging cover ("Cover arranged; <name> has been told.").

---

### 4.F Android app — screens

#### 118. Sign in — `/sign-in`
- Purpose: sign in with school code, CNIC/B-Form number and password.
- Used by: everyone signed out.
- Shows: title "Sign in"; Field "School code" (remembered between sessions); if the school code is filled, link button "Not your school?"; either Field "CNIC or B-Form number" (number pad, placeholder "35201-1234567-1") or, once remembered, a label "CNIC or B-Form number" with the masked number "35201-*****-1" and link "Not you? Forget me"; Field "Password" (masked).
- Actions: "Sign in" (primary, disabled until code, number and password are filled; spinner while busy) → signs in; "Not your school?" → clears the remembered school; "Not you? Forget me" → native confirm "Forget this number? Anything on this phone from your account is removed." (Cancel / Forget me); banner action "Discard them" → confirm "Discard unsent items? They have not reached the school and will be lost." (Keep them / Discard).
- States: errors in red under the form: "Enter the 13-digit CNIC or B-Form number.", "No connection. Sign-in needs a connection.", "Check the school code.", "The school’s system is busy. Try again shortly.", "Sign-in failed. Try again." (password field clears). Banners as in section A. No "forgot password" link exists on the phone.
- Source: `src/app/sign-in.tsx`, `src/auth/sign-in.ts`

#### 119. Update required — `/update-required`
- Purpose: block the app when the server says this version is too old.
- Used by: anyone, when the server answers 426.
- Shows: title "Update ASMS"; the server's message or "This version of the app is no longer supported. Update the app to continue."; "Required version: x.y.z" (if given); "Installed version: 0.1.0"; a note line after Check again.
- Actions: "Update" (primary) → opens the Play Store page; "Check again" (secondary) → retries the server.
- States: only screen while blocked; nothing else renders.
- Source: `src/app/update-required.tsx`

#### 120. No access — `/no-access`
- Purpose: tell a person with no usable role that the app has nothing for them.
- Used by: accounts with no staff, guardian or student capacity.
- Shows: title "No access"; "Your account has no access to the app. Ask the office."
- Actions: "OK" → signs out.
- Source: `src/app/no-access.tsx`

#### 121. Offline (unreachable) — `/unreachable`
- Purpose: cold start with no connection and nothing cached.
- Used by: anyone.
- Shows: title "Offline"; "Cannot reach <school name>. Check your connection." (or "the school").
- Actions: "Try again" → retries start-up.
- Source: `src/app/unreachable.tsx`

#### 122. Start redirect — `/`
- Purpose: route to the right gate screen; shows a spinner while starting.
- Used by: everyone. Source: `src/app/index.tsx`

#### 123. Home — `/home`
- Purpose: who is signed in, at which school, plus personal staff cards.
- Used by: everyone (cards vary).
- Shows: title "Home", sync chip; full name (18 semibold), school name (16 grey), "as of 09:32". Then, for staff only, four cards (each a Sheet with one ListRow): "My attendance" with detail "October: 18 of 20 working days" (or "Loading…" / "Not on this phone yet"); "My leave" — "Balances and requests"; "My payslips" — "Salary and monthly payslips"; "My routes" — the route names (only if a vehicle names this staff member as driver, online only). For holders of "record expense": "Expenses" — "Record an expense and photograph its receipt". A parent or student sees only name, school and "as of".
- Actions: each card row → its screen; default-password banner "Change password" → Change password.
- States: spinner until `/me` is loaded; offline notice banner when offline or `/me` is stale.
- Source: `src/app/(tabs)/home/index.tsx`, `src/family/MyAttendance.tsx`, `src/leave/MyLeave.tsx`, `src/payslips/MyPayslips.tsx`, `src/transport/TransportScreens.tsx`, `src/expenses/ExpensesCard.tsx`

#### 124. My attendance (staff) — `/home/my-attendance`
- Purpose: a staff member's own attendance by month, and disputing a wrong day.
- Used by: staff.
- Shows: title "My attendance"; MonthHeader (Next disabled at the current month); "as of"; AttendanceMonth grid (staff version: no "Partly absent"); summary "20 working days" and "18 present · 1 absent · 1 late · 0 on leave · 0 not recorded"; note "Marked by the office or the biometric device. If a day is wrong, dispute it." Then Sheet "DISPUTE A DAY": one row per marked day — title date, detail "Present" or "Absent · by the device", value "Dispute" or "Dispute pending/approved/rejected/withdrawn"; offline note "Needs a connection to dispute a day." Then Sheet "MY DISPUTES" (latest 10, online): title "22 Oct 2026: Absent → Present", detail "Pending. Tap to withdraw." or "Rejected: <reason>", value status word.
- Actions: tap a day cell → day sheet; tap a disputable day → sheet "Dispute 22 Oct 2026": "It says Absent. A colleague decides.", picker "It should say" (the other statuses), Field "Reason", button "Send dispute"; tap a pending dispute → withdraws it ("Dispute withdrawn."). After sending: "Dispute sent. You will be told the decision."
- States: offline banner over cached month; "Not available offline — This month is not on this phone yet."; dispute sending online only ("Needs a connection").
- Source: `src/family/FamilyScreens.tsx` (AttendanceMonthScreen), `src/family/StaffDisputes.tsx`, `src/ui/AttendanceMonth.tsx`

#### 125. My leave — `/home/my-leave`
- Purpose: leave balances, own requests, request and cancel leave.
- Used by: staff.
- Shows: title "My leave"; small grey heading "Balance 2026"; Sheet rows per leave type, e.g. "Casual" — "7 of 10 left, 1 pending" or "3 days taken, no limit"; heading "Requests"; rows "Casual · Waiting for a decision" (or Approved / Rejected / Cancelled / Ended early), detail "Mon 12 Oct to Wed 14 Oct · 3 working days" (formatted as "12 Oct 2026 to 14 Oct 2026 · 3 working days"), value "Cancel" when cancellable; paging (25).
- Actions: footer "Request leave" → sheet "Request leave": picker "Type", rows "First day" / "Last day" (each opens a list sheet "First day"/"Last day" from 7 days back to 120 ahead), Field "Reason", button "Send request". Tap "Cancel" → ReasonSheet "Cancel this request?" confirm "Cancel the request". Messages: "Request sent. You are told when it is decided.", "Request cancelled.", errors "You already have leave on some of these days.", "Not enough leave left: 2 working days.", "That type of leave is no longer offered.", "This leave has started. Ask the principal to end it early."
- States: offline → empty state "Needs a connection" / "Leave is read and requested online only. Connect and open this again."; loading spinners per section; error with retry; empty "No requests yet" / "Requests you make appear here."
- Source: `src/leave/MyLeave.tsx`, `src/leave/my-leave.ts`

#### 126. My payslips — `/home/my-payslips`
- Purpose: own salary structure and monthly payslips.
- Used by: staff.
- Shows: title "My payslips"; heading "Salary"; Sheet rows "Basic" Rs 45,000, each allowance (Rs) and deduction (-Rs), and "From 1 Nov 2026 — A change is recorded" with the new basic. Heading "Payslips": rows month (e.g. "October 2026"), detail "Paid on 1 Oct 2026, cash" or "Not yet paid", value net pay; paging (12).
- Actions: tap a payslip → sheet "Payslip, October 2026": two-column rows "Basic (20 of 22 working days)", allowances, deductions/absence/advance recovery (negative), adjustments, "Net pay"; notes "<name>: Rs 500 not deducted this month", "Unpaid days: 1. Paid on …."; footer "Share" → plain-text share.
- States: offline "Needs a connection" / "Payslips are read online only. Connect and open this again."; "No salary recorded" / "The office records your salary."; "No payslips yet" / "A payslip appears here once its month's payroll is finalised."
- Source: `src/payslips/MyPayslips.tsx`, `src/payslips/my-payslips.ts`

#### 127. My routes (driver) — `/home/my-routes`
- Purpose: a staff driver's routes with stops and riders. Secure.
- Used by: staff named as a vehicle's driver.
- Shows: title "My routes"; per route a Sheet: route name (bold), "<vehicle registration> · 3 riders"; one row per stop in order "Link Road · 07:05" with detail of riders' names or "Nobody boards here"; a final "No stop chosen" row for unplaced riders.
- States: offline "Needs a connection" / "Transport is read online only."; "No routes" / "No school vehicle names you as its driver."; loading; error.
- Source: `src/transport/TransportScreens.tsx`, `src/transport/transport.ts`

#### 128. Expenses — `/home/expenses`
- Purpose: expenses recorded on this phone and their sync state.
- Used by: staff holding "record expense" (office staff by default).
- Shows: title "Expenses", sync chip; Sheet "ON THIS PHONE": per expense row "Rs 1,200 · Stationery", detail "22 Oct 2026 · No. 14 · Waiting for approval" (Recorded / Waiting for approval / Approved), state line, receipt line ("Receipt: waiting for the expense", "Receipt: queued", "Receipt: saved on server", "Receipt not saved: …").
- Actions: footer "New expense" → New expense; tap a row → sheet "Expense": description, "Paid to …", "Reference …", state line, "Edit and resend" (when refused for a fixable reason), "Discard" (confirm "Discard this expense?").
- States: empty "No expenses recorded on this phone." Only shows phone-recorded items; approval happens elsewhere.
- Source: `src/expenses/ExpensesScreen.tsx`, `src/expenses/labels.ts`

#### 129. New expense — `/home/expenses/new`
- Purpose: record an expense, offline-capable, with optional receipt photo.
- Used by: expense recorders.
- Shows: title "New expense" (or "Edit and resend"); picker "Category" (Electricity, Water, Internet, Cleaning, Stationery, Repairs, Maintenance, Fuel, Transport, Building, Daily purchases, Other); Field "Amount (Rs)"; row "Spent on" (DateSheet); Field "What for"; Field "Paid to (optional)"; picker "Paid by" (Cash, Bank transfer, JazzCash, Easypaisa); Field "Bill or reference number (optional)"; "Receipt (optional)" with "Receipt photographed (85 KB) — sent after the expense" or "The receipt from before is kept."
- Actions: "Photograph receipt", "Choose photo" (secondary); footer "Save expense" → saves on phone, returns.
- States: field errors "Choose a category.", "Enter whole rupees, 1 or more.", "At most 10,000,000.", "Say what it was for.", "Do not type an identity number or a phone number here."; photo errors "Camera permission is off. Allow it in the phone’s settings.", "Choose a JPEG or PNG photo.", "Photo too large"; "Could not save on this phone. Try again."
- Source: `src/expenses/ExpenseComposeScreen.tsx`

#### 130. ★ TOP 5 — Approvals — `/approvals`
- Purpose: the principal's decision inbox. Secure.
- Used by: staff holding a decision key (principal by default).
- Shows: title "Approvals"; a message line after each decision; up to seven queue cards, each titled "<QUEUE> · <count>" with the first 10 rows and, past 10, "Showing the first 10 of 23. The rest are on the web console.":
  - "Deposit slips": "Ali Khan · Rs 3,500", detail "Bank transfer, paid 20 Oct 2026, from <guardian>", value "Possible duplicate". Empty: "No deposit slips are waiting."
  - "Cash handovers": "<collector> · Rs 12,000", "4 payments, handed over 22 Oct 2026, 13:05". Empty: "No cash is waiting to be counted."
  - "Expenses": "No. 14 · Rs 7,500", "<description> · <recorder>, 21 Oct 2026". Empty: "No expenses are waiting for approval."
  - "Result sheets": "Class 5 A · Mid-term", "Submitted by <name>, <date>", value "Own child" or "Cover". Empty: "No result sheets are waiting."
  - "Documents": "<student> · B-Form", "Class 5 A · uploaded by <name>, <date>", value "Your upload". Empty: "No documents are waiting to be checked."
  - "Attendance disputes": "<staff> · 21 Oct 2026", "Absent → Present · marked by the device", value "Your own". Empty: "No attendance disputes are waiting."
  - "Staff leave": "<staff> · Casual", "12 Oct 2026 to 14 Oct 2026 · 3 working days · needs cover". Empty: "No leave requests are waiting."
- Actions (each row opens a bottom sheet; every decision online only):
  - Deposit slip sheet "Deposit slip": child · amount, "<class>, sent by <guardian>", "<method>, paid <date>", "Reference …", "Note: …", red duplicate warning "Another slip has the same method, reference and date. Check it is not the same payment twice.", the slip photo (tap to load), note "A lower amount or another paid date is verified on the web console." Buttons "Verify Rs 3,500" (disabled with no image) → "Verified: receipt R-0042 for Rs 3,500."; if nothing is owed, message and button "Keep as the child's advance"; "Not accepted…" → ReasonSheet "Do not accept this slip" confirm "Not accepted" → "Slip not accepted. The parent is told why."
  - Cash handover sheet: title, line, note, "Your own cash: another person counts it." (blocks), Field "Cash counted (Rs)" pre-filled; "Confirm the count" → "Handover confirmed." / "Handover confirmed, Rs 200 short. The principals are told." / "…over."
  - Expense sheet: title, line, "Paid to …", "Reference …", receipt attachment, "Your own expense: another approver decides it."; "Approve" → "Expense approved. The recorder is told."; "Reject…" → ReasonSheet "Reject this expense".
  - Result sheet row → pushes the Result sheet screen.
  - Document sheet: title, "Admission no. 1234", line, "You uploaded this: another member of staff checks it.", document image/PDF (never cached); "Verify" → "B-Form verified."; "Reject…" → ReasonSheet "Reject the B-Form" ("The reason stays with the school; the family is asked to upload it again.").
  - Dispute sheet: title, line, "Reason: …", "This is your own attendance: a colleague decides it."; "Approve" → "Dispute approved; the mark now says what was asked. <name> is told."; "Reject…" → ReasonSheet "Reject this dispute".
  - Leave sheet: title, "<period> · 3 working days", "Reason: …"; if sections need cover and the approver manages classes: label "Cover (optional)", picker "Section" (if several) or "For Class 5 A", list of staff (name, designation, "Chosen"), "Showing the first 50 staff; choose the cover on the web if not listed."; otherwise note "Class teacher of 5 A: a cover is arranged by someone who manages classes."; buttons "Approve" or "Approve, <name> covers" → "Leave approved; <name> covers. Both are told."; "Reject…".
- States: offline → empty state "Needs a connection" / "Approvals are read and decided online only. Connect and open this again."; loading spinner; error with retry; "Nothing for you to approve"; decision errors in red: "No connection. Nothing was sent; try again when connected.", "This is no longer in the queue." (closes and reloads), server sentence on 409.
- Source: `src/approvals/ApprovalsScreen.tsx`, `src/approvals/approvals.ts`

#### 131. Classes — `/classes`
- Purpose: a teacher's sections with their actions.
- Used by: staff with teaching assignments.
- Shows: title "Classes", sync chip; Sheet with "Timetable" — "Your week, period by period" and "Events" — "Your duties and your classes' events". Then one card per section: heading "Class 5 A" (18 semibold), caption "Class teacher · English, Urdu · Daily register" (or "Covering until 24 Oct 2026", "Period register"); rows "Register" (detail "Daily register is the class teacher’s" and disabled when a subject teacher may not take the daily register), "Diary", "Students" — each only if permitted.
- Actions: Timetable, Events, Register (opens today, period 1), Diary, Students; pull to refresh.
- States: spinner while whole-class sections load; empty "No classes assigned to you today. Ask the office."; offline banner.
- Source: `src/classes/MyClassesScreen.tsx`, `src/classes/my-classes.ts`

#### 132. Timetable (teacher) — `/classes/timetable`
- Purpose: the teacher's week, a day at a time.
- Used by: teachers.
- Shows: title "Timetable"; MonthHeader "Week of 19 Oct 2026" with Previous/Next; picker "Day" with pills "Mon 19", "Tue 20"…; Sheet of rows "Period 3 · Class 5 A", detail "English · Room 12", value "Substitution" or "Taken by <name>".
- Actions: tap a period (if allowed to mark and not taken by someone else) → that section's register for the date and period.
- States: offline "Needs a connection" / "The timetable is read online only."; "No school on this day"; "No periods on this day"; loading; error.
- Source: `src/timetable/TimetableScreens.tsx`

#### 133. Events (teacher) — `/classes/events`
- Purpose: events where the teacher has a duty or their classes take part.
- Used by: teachers.
- Shows: title "Events"; rows title, detail "Parent-teacher meeting · 14 Nov 2026, 10:00–12:00", value duties ("Registration, Collection") or "Completed"/"Cancelled".
- Actions: tap → event.
- States: offline "Needs a connection" / "Events are read online only."; "No events for you" / "Events where you have a duty, or that your classes take part in, appear here."; loading; error.
- Source: `src/events/EventScreens.tsx`, `src/events/events.ts`

#### 134. Event (teacher) — `/classes/events/[id]`
- Purpose: event details, recording participation, collecting the event charge. Secure.
- Used by: teachers with a duty or participating classes.
- Shows: title = event title; detail card: type, when, venue, details, "Charge: Rs 300 a student, due 10 Nov 2026", "Your duties: Collection" or "Your classes take part.", "Completed: participation is closed." / "Cancelled: <reason>". Heading "Participation": per student, while open, a SegmentedPicker labelled with the student's name (Attended / Absent / Excused); once closed, a row with the status or "Not recorded"; caption "Roll 4 · Class 5 A · Rs 300 owed" (or "Rs 100 of Rs 300 owed", "Rs 300 · Paid"); on a collection duty "Collect Rs 300". Heading "Payments collected": rows payer/students, "R-0042 · 22 Oct 2026", amount or "Voided"; caption "Hand the cash you collect to the office."
- Actions: "Save participation" / "Save participation (3 changed)" → "Participation saved."; "Collect Rs 300" → sheet "Collect for the event": name, caption, Field "Cash received (Rs)", Field "Receipt book or note (optional)", "Record cash" → "Receipt R-0042: Rs 300 from <name> recorded."
- States: offline "Needs a connection"; "No students on this event's roster"; "No payments collected yet"; errors "At most Rs 300 is owed.", "You cannot collect for your own child. Another collector or the office records it.", "This event is no longer open: it was completed or cancelled. Nothing was saved."
- Source: `src/events/EventScreens.tsx`

#### 135. ★ TOP 5 — Register — `/classes/[sectionId]/register` and `/today/[sectionId]/register`
- Purpose: take or amend a section's attendance, offline-capable. Secure.
- Used by: class teachers, covers, subject teachers (period mode), office staff and principal (school-wide).
- Shows: title "Register", sync chip; header: "Class 5 A" (18 semibold); a blue date link "Today, 2026-10-22" (raw ISO date); in period mode a picker "Period" 1…N; "Recorded by <name> at 08:15 · Amended by <name>"; "Viewing only"; state line; after server save the counts line; remedy button when refused. Roster: one row per student — roll number (grey, 32 wide), name, "left" / "changed" captions, and a 48×48 status chip at the right. A new register is pre-filled Present. Footer: counts "P 28 · A 2 · L 1 · O 0" and "Save register".
- Actions: tap a row or chip → cycles Present → Absent → Late → On leave → Present; long-press (or tap when read-only) → row sheet titled with the student's name: chip and word, "amended", Field "Note (optional)", Field "Arrived at (HH:MM)" when late, mark history ("Absent → present, by <name>, 22 Oct 2026, 09:10: <reason>", "Never amended.", "Loading the history…"), "Amend this mark" (online only) → sheet "Amend — <name>": "Now: absent", picker "New status", "Arrived at (HH:MM)", "Reason", "Note (optional)", "Amend mark". Date link → DateSheet (last 30 days). "Save register" → saves on phone (amend mode first opens ReasonSheet listing "Ali: present → absent", confirm "Save with this reason"). Remedies: "Add a reason and resend" (ReasonSheet "Changed since you loaded:"), "Reload and save again", "Try again", "Discard".
- States: banners "The amendment window closed. Ask the principal." / "Not a teaching day."; offline cached banner; nothing cached: "Not available offline — Cannot load this register offline. Open it once while connected."; after a sign-out wipe, a nameless line "28 marks saved on device (2 absent, 1 late) — sign in to see names"; errors "Could not save on this phone. Try again.", "A note or the reason has an identity number or a phone number. Remove it and save again.", amend errors "This mark was changed by a colleague to absent. Reload and amend again.", "You cannot amend this mark. Ask the principal."
- Source: `src/attendance/RegisterScreen.tsx`, `src/attendance/register-model.ts`, `src/attendance/AmendMarkSheet.tsx`, `src/attendance/MarkHistory.tsx`

#### 136. Section diary — `/classes/[sectionId]/diary`
- Purpose: the section's diary entries by week, plus entries waiting on this phone.
- Used by: teachers (and anyone who can write diary).
- Shows: title "Diary", sync chip; Sheet "ON THIS PHONE": rows "22 Oct 2026 · <topic>", detail "Due 25 Oct 2026", value "Photo", state line, photo state line. Then one Sheet per week titled "19 Oct 2026 – 25 Oct 2026": rows "22 Oct 2026 · English", detail "<topic> · Due … · edited", value "Photo"/"PDF"; "No entries." inside an empty week; "Earlier" button adds the previous week.
- Actions: footer "New entry"; tap a server entry → entry sheet (heading subject; date; labelled fields Topic, Assignment, Learning outcome, Due, Written by; attachment); tap a local entry → sheet "Diary entry" with state, photo state ("Photo: waiting for its diary entry" / "queued" / "saved on server"), remedies "Open the existing entry" ("Already written for this date and subject."; native prompt "Attach to the existing entry?" Discard photo / Attach), "Edit and resend", "Discard".
- States: offline banner "Offline."; per week "This week's diary is not on this phone yet."; empty "No entries."
- Source: `src/diary/SectionDiaryScreen.tsx`, `src/diary/DiaryEntrySheet.tsx`

#### 137. New diary entry — `/classes/[sectionId]/diary/new`
- Purpose: write a diary entry with optional photo, offline-capable.
- Used by: diary writers.
- Shows: title "New diary entry" / "Edit and resend"; row "Date" ("Today, 22 Oct 2026", opens DateSheet); picker "Subject"; Field "Topic"; Field "Assignment (optional)"; Field "Learning outcome (optional)"; picker "Due on (optional)" with 15 pills ("None" and the next 14 dates); "Photo (optional)" with caption "Photograph the board or the book, not the children." and "Photo chosen (120 KB) — sent after the entry" / "The photo from before is kept."
- Actions: "Take photo", "Choose photo"; footer "Save entry" → saves on phone, back.
- States: "Loading subjects"; errors "Choose a subject.", "Write the topic.", "At most 500 characters.", "The due date is on or after the date.", "Could not save on this phone. Try again."
- Source: `src/diary/DiaryComposeScreen.tsx`

#### 138. Students — `/classes/[sectionId]/students`
- Purpose: a section's roster. Secure.
- Used by: staff who can view students.
- Shows: title "Students"; Sheet titled "CLASS 5 A": rows name, detail "Roll 4".
- Actions: tap → student sheet.
- States: "Not available offline — The class list is not on this phone yet. Open it once while connected."; "No students in this section."
- Source: `src/remarks/StudentsScreen.tsx`

#### 139. Student (staff view) — `/classes/[sectionId]/students/[studentId]`
- Purpose: a student's remarks and adding a new remark. Secure.
- Used by: teachers.
- Shows: title = student's name, sync chip; caption "Class 5 A · Roll 4"; Sheet "ON THIS PHONE" (remark category · date, text, state line, "Edit and resend", "Discard"); Sheet "REMARKS": heading line "Behaviour · 22 Oct 2026 · English · Staff only · corrected", text, author.
- Actions: footer "New remark" → sheet "New remark": row "Date", picker "Category" (Academic, Behaviour, Homework, Attendance, Participation, General), Field "Remark", picker "Who can see it" (School default, Staff only, Parents, Parents and student), picker "Subject (optional)", caption "Saved on this phone first; sent when there is a connection.", "Save remark".
- States: "This student's remarks are not on this phone yet."; "No remarks."; errors "Write the remark.", "Do not type an identity number or a phone number here."
- Source: `src/remarks/StudentSheetScreen.tsx`, `src/remarks/RemarkForm.tsx`

#### 140. Marks — `/marks`
- Purpose: the teacher's sections for marks entry.
- Used by: teachers (and marks viewers with assignments).
- Shows: title "Marks", sync chip; Sheet rows "Class 5 A", detail "Class teacher · English"; caption "You enter marks for the subjects you teach. A class teacher reads every subject of the section."
- Actions: tap → tests and exams.
- States: "No classes assigned to you today. Ask the office."; offline banner.
- Source: `src/marks/MarksHomeScreen.tsx`

#### 141. Tests and exams — `/marks/[sectionId]`
- Purpose: a section's tests and exams; create a class test; open the result sheet.
- Used by: teachers.
- Shows: title "Tests and exams", sync chip; Sheet "ON THIS PHONE" (local tests: name, "22 Oct 2026 · out of 20", state line, "Edit and resend", "Discard", "Marks typed on it are kept until you discard it."); Sheet of server tests: name, "22 Oct 2026 · English · Weekly test" (or "Exam"), value "18 marked".
- Actions: footer "New test" (if the teacher enters marks here), "Result sheet" (class teacher or cover only); tap a test → marks grid; pull to refresh.
- States: "This section's tests are not on this phone yet. Open them once while connected."; "No tests yet" / "Create a class test to enter its marks."
- Source: `src/marks/SectionAssessmentsScreen.tsx`

#### 142. New test — `/marks/[sectionId]/new`
- Purpose: create a class test, offline-capable.
- Used by: teachers who enter marks.
- Shows: title "New test" / "Edit and resend"; picker "Subject"; picker "Type" (Daily, Weekly, Monthly, Other; default Weekly); Field "Name"; Field "Maximum marks" (default 20); row "Held on".
- Actions: footer "Save test".
- States: "Loading subjects"; "No subject of yours is on this class’s list. Ask the principal."; errors "Choose a subject.", "Name the test.", "A whole number from 1 to 1000."
- Source: `src/marks/NewTestScreen.tsx`

#### 143. Marks grid — `/marks/test/[id]`
- Purpose: enter marks for one test, offline-capable. Secure.
- Used by: subject teachers; class teachers read.
- Shows: title "Marks", sync chip; header: test name, caption "Class 5 A · English · 22 Oct 2026 · out of 20" (local test: "… · not on the server yet"), state line, read-only reason ("This test was voided.", "Locked: the result sheet for this term was submitted.", "Viewing only: you do not teach this subject here.", or local-test reasons). Rows: roll, name ("excused", "changed elsewhere", red row error), a 64-wide numeric input, an "Absent" toggle pill (fills blue when on). Footer "15 of 30 marked · 3 to save" and "Save marks".
- Actions: type marks, toggle Absent, "Save marks"; banners "Reload", "Discard and enter again"/"Discard".
- States: "This test's marks are not on this phone yet. Open it once while connected."; "This test is no longer on this phone."; "No students on this test."
- Source: `src/marks/MarksGridScreen.tsx`, `src/marks/marks-model.ts`

#### 144. Result sheet picker — `/marks/[sectionId]/sheet`
- Purpose: class teacher picks a term to open the section's result sheet.
- Used by: class teachers / covers.
- Shows: title "Result sheet"; Sheet "WHICH TERM?": rows term name with detail "2026-04-01 to 2026-09-30" (raw dates), and "Final result" — "The whole year, once its terms are published".
- Actions: tap → opens or creates the sheet.
- States: offline "Needs a connection" / "Result sheets are opened online only."; loading; error; failure line in red.
- Source: `src/results/SheetPickerScreen.tsx`

#### 145. Result sheet — `/marks/sheet/[id]` and `/approvals/sheet/[id]`
- Purpose: preview a section's term results, write remarks, submit; principal approves, publishes or returns. Secure.
- Used by: class teacher (Marks tab), principal (Approvals tab).
- Shows: title "Class 5 A · Mid-term"; status line "Waiting for approval · submitted by <name> (covering)" (Draft, Waiting for approval, Returned, Approved, Published); action message; red "Returned: <reason>"; red own-child note "<name> is a guardian of a student on this sheet."; "Approved by its own submitter, the school's only principal."; red "3 marks are missing."; note "A preview from the marks so far. Nothing is stored until approval." or "The stored results."; Sheet "STUDENTS · 30": rows "4. Ali Khan", detail "74.50 % · B · 3 / 30 · fail · 1 missing", value "Att. 92.00 %"; under each a Field "Remark for <name>" (class teacher) or the remark text.
- Actions (footer, each only when the server allows): "Save remarks (2)", "Submit for approval" ("Submitted for approval."), "Approve" ("Approved."), "Publish" ("Published. Families are being told."), "Return…" → ReasonSheet "Return the sheet" confirm "Return sheet" ("Returned to the class teacher."). Errors: "Some marks are missing. Enter a mark or an absence for every student first.", "The term exam is not set up for every subject of this section.", "You submitted this sheet: another principal decides it.", "Publish every held term of the year for this section first."
- States: offline "Needs a connection" / "Result sheets are read and decided online only. Connect and open this again."; loading; error; "No students on this sheet".
- Source: `src/results/ResultSheetScreen.tsx`, `src/results/results.ts`

#### 146. Today — `/today`
- Purpose: the principal's/office's day: unrecorded registers and the attendance summary.
- Used by: principal, office staff (view-all attendance).
- Shows: title "Today", sync chip; date "22 Oct 2026" (grey); Sheet "NOT RECORDED": "as of", per section "Class 5 A" (bold), lines "<class teacher> / No class teacher", "Cover: <name>", "32 students · Daily register", buttons "Record now" (primary) and "Assign cover" (secondary); paging (25). Sheet "SUMMARY": per class name (bold), per section a text line "A: 28 P · 2 A · 1 L · 0 O · 1 partly · 2 not recorded" (+ " (updating…)", or "A: not yet computed"); paging (50).
- Actions: "Record now" → register in Today's stack; "Assign cover" (online only) → sheet "Cover for Class 5 A": "Covering for <class teacher>." / "Covering a section with no class teacher.", Field "Search staff" (hint "Search by name" if digits typed), staff rows name/designation/"Chosen", Field "From (YYYY-MM-DD)", Field "Until (YYYY-MM-DD)", "Arrange cover" → info banner "Cover arranged; <name> has been told." Errors: "Choose who covers.", "Use YYYY-MM-DD.", "Ends before it starts.", "<name> cannot mark registers.", "You already hold every class.", "Cannot load the staff list. Check the connection.", "No one matches."
- States: "Every register is recorded."; "Not a teaching day."; "Not yet computed."; offline "Today's registers are not on this phone yet." / "Today's summary is not on this phone yet."
- Source: `src/today/TodayScreen.tsx`, `src/today/CoverSheet.tsx`, `src/today/today-model.ts`

#### 147. Announce — `/announce`
- Purpose: SMS usage, start a new announcement, recent announcements.
- Used by: staff who may send school-wide (principal by default).
- Shows: title "Announce"; usage card (only with school-settings permission) "SMS this month: 120 of 1000 · 880 left" + "as of"; primary button "New announcement"; Sheet "RECENT": rows title, detail "Sent 22 Oct 2026, 09:30 · 83 people" or "Created …", value status ("Draft", "Scheduled", "Sending…", "Sent", "Cancelled", "Sending failed. Try again."); a draft row has a secondary "Send" button; paging (25).
- Actions: New announcement; tap row → announcement; "Send" on a draft (online only).
- States: "The announcements are not on this phone yet."; "No announcements yet."; offline banner; send failure in red.
- Source: `src/announce/AnnounceScreen.tsx`, `src/announce/announce-model.ts`

#### 148. New announcement — `/announce/new`
- Purpose: compose and send a school notice. Online only.
- Used by: as Announce.
- Shows: title "New announcement"; "Saved as a draft. Send it, or edit it from the list." (after a partial failure); Field "Title"; Field "Message" with counter hint "120 / 1000 · Longer than one SMS"; picker "Priority" (Normal, "Urgent (WhatsApp and SMS)"); picker "Category" (Holiday, Exam, Fee, Event, General); picker "Who receives it" (Everyone, All parents, All students, All staff, One class, One section); then picker "Class" (up to 50 classes as pills), picker "Section", picker "Send to" (Parents and students / Parents only). Footer: live reach line "Reaches 83 people (60 parents, 20 students, 3 staff) · SMS: 120 units of 900 left", warnings in red ("Not enough SMS left this month for this message.", "Over 3 SMS segments: shorten it or send as normal.", "Nobody would receive this. Choose another audience.", "WhatsApp is not connected: parents get SMS instead."), "Send" / "Send draft".
- Actions: Send → confirm sheet "Send this announcement?" (title, reach line, "Urgent: WhatsApp and SMS together."), "Send now", and when the SMS cap is exceeded "Send without SMS".
- States: banner "Needs a connection" and disabled fields offline; "Counting…", "Choose who receives it.", "Counting paused — try again in 30 s.", "Cannot count without a connection."; errors "Enter a title.", "Enter the message.", "This needs 120 SMS units; 40 are left this month. Send as normal (no SMS) or ask the platform to raise the cap.", "This was already saved. Opening the draft."
- Source: `src/announce/ComposeScreen.tsx`

#### 149. Announcement — `/announce/[id]`
- Purpose: one announcement and its delivery.
- Used by: as Announce.
- Shows: title = announcement title; caption "Sent · 22 Oct 2026, 09:30 · Urgent"; body text (selectable); "To: Class 5, All staff" (children and parents never named); "as of"; Sheet "DELIVERY": "83 people", per channel "WhatsApp: 40 accepted · 38 delivered · 1 failed · 2 suppressed" (App, WhatsApp, SMS, Email). Refreshes every 3 s while sending.
- Actions: footer "Send" on a draft (with "Sending failed. Try again." if a previous send failed).
- States: "This announcement is not on this phone yet."; "The delivery summary needs a connection."
- Source: `src/announce/AnnouncementScreen.tsx`

#### 150. ★ TOP 5 — Children — `/children`
- Purpose: a parent's home: one card per child. Secure.
- Used by: guardians.
- Shows: title "Children", sync chip; per child a card: row name, detail "Class 5 A · Roll 4" (or "No current class"), value "Left" / "Suspended"; today block with a 48 status chip and "Present" / "Not recorded yet" / "No school today", "This month: 92% — 23 of 25 days" (or "No recorded days yet"), "as of"; then rows "Diary", "Remarks", "Results", "Timetable", "Events", "Transport", "Fees".
- Actions: name row → attendance; each row → its page; pull to refresh.
- States: "Loading attendance…" / "Attendance not on this phone yet."; empty "No children are linked to your account. Ask the school office."
- Source: `src/family/ChildrenScreen.tsx`

#### 151. Child attendance — `/children/[studentId]/attendance` (also `/student/attendance`)
- Purpose: a month of a child's (or the student's own) attendance. Secure.
- Used by: guardians, students.
- Shows: title = child's name; MonthHeader (Next disabled at current month); "as of"; AttendanceMonth (with Partly absent); summary lines "92% — 23 of 25 days", "20 present · 2 absent · 1 late · 0 on leave · 1 partly absent · 1 not recorded", "2 leave days not counted".
- Actions: Previous/Next month; tap a day → day sheet with per-period lines.
- States: "This month is not on this phone yet."; offline banner.
- Source: `src/family/FamilyScreens.tsx`, `src/ui/AttendanceMonth.tsx`

#### 152. Child diary — `/children/[studentId]/diary` (also `/student/diary`)
- Purpose: the child's diary by fortnight. Secure.
- Used by: guardians, students.
- Shows: title = child's name; heading "Diary"; per fortnight a Sheet "8 Oct 2026 – 22 Oct 2026" with rows "22 Oct 2026 · Class 5 A · English", detail "<topic> · Due …", value "Photo"/"PDF"; "No entries."; "Earlier".
- Actions: tap → entry sheet (Topic, Assignment, Learning outcome, Due, Written by, attachment tap-to-load).
- States: banner "Offline." when offline; "This part of the diary is not on this phone yet."
- Source: `src/family/FamilyScreens.tsx`, `src/diary/DiaryEntrySheet.tsx`

#### 153. Child remarks — `/children/[studentId]/remarks` (also `/student/remarks`)
- Purpose: teacher remarks about the child. Secure.
- Used by: guardians, students.
- Shows: title = child's name; heading "Remarks"; Sheet items: "Behaviour · 22 Oct 2026 · English" (bold small), text, author; corrected ones at 60 % opacity with "Corrected — see the newer remark".
- States: "The remarks are not on this phone yet."; "No remarks."
- Source: `src/family/FamilyScreens.tsx`

#### 154. Child results — `/children/[studentId]/results` (also `/student/results`)
- Purpose: published term results and class-test marks. Online only, never cached. Secure.
- Used by: guardians, students.
- Shows: title = child's name; "Older year" / "Newer year" buttons (when several years); withheld card — parent: "The report card is held back for unpaid fees." + "Rs 4,500 is owed. Pay at the school office to see the full card." (or "The full card shows here once the school says the fees are cleared."); student: "Report card not available." + "Please ask your parent or the school office."; Sheet titled with the year: rows "Mid-term" / "Final result", detail "78.50 % · B · Revised". Sheet "CLASS TESTS": rows "English · Weekly test 3", detail "20 Oct 2026 · Mid-term", value "17 / 20" / "Absent" / "Excused"; "Load older".
- Actions: tap a result → report card.
- States: offline "Needs a connection" / "Results are read online only."; "No results published yet" / "A term result appears here once the school publishes it."; "No class test has been marked yet."; loading; error.
- Source: `src/family/FamilyResults.tsx`

#### 155. Report card — `/children/[studentId]/results/[resultId]` (also `/student/results/[resultId]`)
- Purpose: one report card. Secure.
- Used by: guardians, students.
- Shows: card: school name, "Report card · Mid-term · 2026-27", "Ali Khan · Class 5 A · Roll 4", "Superseded: a corrected version exists" (red) or "Revised on 22 Oct 2026"; a three-column table Subject / Marks / Grade (e.g. "English (Ab)", "45 / 100", "C"; "—" when not assessed), Total row; legend "Ab: absent from the exam, counted as 0. Ex: absence from the exam excused; the subject is composed from the tests taken."; "78.50 % · Passed", "Position 3 / 30", "Attendance 92.00 %", the remark in italic quotes.
- Actions: "Share" → plain-text version via the share sheet.
- States: offline "Needs a connection"; withheld card as above; loading; error.
- Source: `src/results/ReportCardView.tsx`, `src/family/FamilyResults.tsx`

#### 156. Child timetable — `/children/[studentId]/timetable` (also `/student/timetable`)
- Purpose: the child's section week. Online only.
- Used by: guardians, students.
- Shows: title "Timetable"; "Week of …" with Previous/Next; caption "Class 5 A"; Day picker; rows "Period 1 · English", detail "<teacher> · Room 12".
- States: offline "Needs a connection" / "The timetable is read online only."; "Not in a class this week" / "The timetable shows once the school places the student in a section."; "No school on this day"; "No timetable for this day yet".
- Source: `src/timetable/TimetableScreens.tsx`

#### 157. Child events — `/children/[studentId]/events` (also `/student/events`)
- Purpose: events the child's class is invited to. Online only, read-only.
- Used by: guardians, students.
- Shows: title "Events"; one card per event: title (bold), "Trip" or "Trip · Held", when, venue, details, "Charge: Rs 300 owed" / "Charge: Rs 300 · Paid".
- States: offline "Needs a connection" / "Events are read online only."; "No events yet" / "Meetings, trips and functions the class is invited to appear here."
- Source: `src/events/EventScreens.tsx`

#### 158. Child transport — `/children/[studentId]/transport` (also `/student/transport`)
- Purpose: the child's school route. Online only.
- Used by: guardians, students.
- Shows: title "Transport"; card: route name, "Link Road · pickup 07:05" (or "Stop not chosen yet"), "Driver: <name>" (or "Driver not named yet"), "From 1 Apr 2026 to 30 Jun 2026" / "Starts 1 Nov 2026".
- States: offline "Needs a connection" / "Transport is read online only."; "No school transport" / "Ask the school office to arrange a route."
- Source: `src/transport/TransportScreens.tsx`, `src/transport/transport.ts`

#### 159. Fees — `/children/[studentId]/fees`
- Purpose: what a child owes, deposit slips, receipts. Secure.
- Used by: guardians.
- Shows: title = child's name, sync chip; heading "Fees"; "as of"; Sheet: "Owed" (detail "Next due 10 Nov 2026", value "Rs 4,500"), "Paid in advance", one row per charge "Tuition Oct 2026" / "Due 10 Oct 2026" / outstanding; "The school takes fees at the office." when slips are not accepted. Sheet "DEPOSIT SLIPS ON THIS PHONE": "Rs 3,500 · Bank transfer", "Paid 20 Oct 2026", state line, slip line ("Slip: waits for the claim to reach the school", "Slip: sending", "Slip: with the school", "Slip not sent: …", "Slip discarded"), "Discard". Sheet "DEPOSIT SLIPS": "Rs 3,500 · Bank transfer · paid 20 Oct 2026", detail status ("Waiting for the office", "Verified", "Not accepted", "Withdrawn", "Expired: the slip never arrived"). Heading "Receipts": rows "Receipt R-0042", "22 Oct 2026 · voided", amount.
- Actions: footer "Upload deposit slip" (only if the school accepts slips); tap a slip → sheet "Deposit slip" (line, status, reference, the office's reason, "You claimed Rs 3,500.", "Withdraw"); tap a receipt → sheet "Receipt R-0042": "Rs 3,500 paid 22 Oct 2026 · 2026-27", lines "<child>: Tuition Oct 2026 — Rs 3,000", "Other children", "This receipt was voided.", footer "Share".
- States: "The fees are not on this phone yet."; "The receipts are not on this phone yet."; "No receipts yet."; "Could not withdraw. Try again."
- Source: `src/fees/FeesScreen.tsx`, `src/fees/fees.ts`

#### 160. Upload deposit slip — `/children/[studentId]/deposit-slip`
- Purpose: claim a bank/wallet payment with a slip photo, offline-capable. Secure.
- Used by: guardians.
- Shows: title = child's name; heading "Upload deposit slip"; caption "Paid at a bank or by wallet? Send the slip; the office checks it and the receipt follows. It is saved on this phone first and sent when there is a connection."; Sheet "THE SCHOOL'S ACCOUNTS" (account number, bank · title; online only); picker "Paid by" (Bank transfer, JazzCash, Easypaisa); Field "Amount (Rs)"; row "Paid on"; Field "Transaction or slip number (optional)"; Field "Note (optional)"; "Slip" with "Slip photographed (95 KB)".
- Actions: "Photograph slip", "Choose photo"; footer "Save slip".
- States: errors "Choose how you paid.", "Enter whole rupees, 1 or more.", "Photograph the slip.", photo-permission messages, "Could not save on this phone. Try again."
- Source: `src/fees/DepositSlipScreen.tsx`

#### 161. My school — `/student`
- Purpose: the student's index of their own pages. Secure.
- Used by: students.
- Shows: title = the student's own name, sync chip; one Sheet of rows "Attendance", "Diary", "Remarks", "Results", "Timetable", "Events", "Transport". (No Fees row.)
- Actions: each row → the shared family screen bound to the student.
- Source: `src/family/StudentIndexScreen.tsx`

#### 162. Inbox — `/inbox`
- Purpose: every message the school sent this person. Secure for guardians.
- Used by: everyone.
- Shows: title "Inbox"; picker "Show" (All, Holiday, Exam, Fee, Event, General); "as of"; list rows: bold title, right time "09:32" or date, chips row: red "Urgent" badge, grey chips "via Ali" (child's first name), "Photo"/"PDF". Urgent rows get a 3-px red left edge. Paging (25).
- Actions: tap → message; pull to refresh.
- States: "Messages are not on this phone yet."; "Nothing from the school yet."; offline banner.
- Source: `src/inbox/InboxScreen.tsx`, `src/inbox/inbox-model.ts`

#### 163. Message — `/inbox/[id]`
- Purpose: one message; push taps land here.
- Used by: everyone.
- Shows: title = message title; caption "Urgent · Exam · Sent 09:32"; body (selectable, line height 22); attachment (tap to load); for parents "Open <child name>" buttons to that child's attendance/diary/remarks; "as of"; full date-time.
- States: "This message is not on this phone yet."; offline banner.
- Source: `src/inbox/InboxItemScreen.tsx`

#### 164. Calendar — `/calendar`
- Purpose: the school's holidays and weekly off days by month.
- Used by: everyone.
- Shows: title "Calendar", sync chip; MonthHeader "October 2026" (no limit either way); "as of"; "Weekly off: Sunday" or "No weekly off days."; Sheet "HOLIDAYS": name, "25 Dec 2026" or "1 Jan 2027 – 3 Jan 2027", value "Public"/"School".
- States: "No holidays this month"; cached offline banner; no-data states.
- Source: `src/app/(tabs)/calendar.tsx`

#### 165. Account — `/account`
- Purpose: account actions and app status.
- Used by: everyone.
- Shows: title "Account"; full name, school name; Sheet: "Change password" (detail "Needs a connection" offline), "Email" — "Add or change your email on the web." (non-interactive), "Sync status" value "All sent" / "3 waiting", "Diagnostics"; Sheet: "Sign out other devices", "Sign out" (red; "Signing out…"); "Version 0.1.0" centred grey.
- Actions: Sign out other devices → native confirm "Sign out other devices? Every other phone and browser signed in to your account is signed out." (Cancel / Sign out others) → "2 signed out" / "Not done"; Sign out → if the school is unreachable, native confirm "Could not reach the school. Sign out anyway? …" (Cancel / Sign out anyway).
- Source: `src/app/(tabs)/account/index.tsx`, `src/auth/account.ts`

#### 166. Change password — `/account/change-password`
- Purpose: change the password. Online only.
- Used by: everyone.
- Shows: native header "Change password"; offline note "Changing the password needs a connection."; Fields "Current password", "New password" (hint "At least 8 characters."), "New password again".
- Actions: "Change password" → back on success.
- States: "Use at least 8 characters.", "The two new passwords do not match.", "Add and verify an email on the web first.", "No connection. Changing the password needs a connection.", "The password could not be changed. Try again."
- Source: `src/app/(tabs)/account/change-password.tsx`

#### 167. Sync status — `/account/sync`
- Purpose: every item not yet on the server, by kind.
- Used by: everyone with outbox items.
- Shows: native header "Sync status"; flag line "Update the app to continue." / "Paused — sign in to continue." / "Offline. Items are sent when the connection returns."; Sheet "DIARY PHOTO" rows "Waiting for its diary entry" value "Discard"; one Sheet per lane (Register, Diary entry, Remark, Diary photo, Expense, Expense receipt, Deposit slip, Deposit slip photo, Class test, Marks, Notification registration): rows "Saved on device" / "Sending" / "Not saved: <reason>" (red), detail "Retrying in 3 min · Created 22 Oct 2026, 09:10" plus hints like "Open the register to add a reason and resend.", value "Discard".
- Actions: "Discard" → confirm; "Retry now" (secondary, disabled when empty).
- States: "Everything is on the server".
- Source: `src/app/(tabs)/account/sync.tsx`, `src/outbox/lanes.ts`

#### 168. Diagnostics — `/account/diagnostics`
- Purpose: the last 200 scrubbed log lines for support.
- Used by: everyone (support use).
- Shows: native header "Diagnostics"; "Refresh", "Share" buttons; monospace 12-pt log "09:32:10 info register.saved_on_device {…}".
- States: "No log lines yet".
- Source: `src/app/(tabs)/account/diagnostics.tsx`

#### 169. More — `/more`
- Purpose: the overflow tabs when more than five apply.
- Used by: principals, teachers with assignments, anyone with six or more tabs.
- Shows: title "More"; one Sheet of plain rows with the tab names in order.
- Actions: tap → that tab.
- Source: `src/app/(tabs)/more.tsx`

---

---

## 5. Realistic sample data

Use these in every mock-up. The formats are the product's real formats:
- **money** "Rs 12,500": whole rupees, comma every thousand, never decimals; a credit is "-Rs 500";
- **dates** "22 Oct 2026";
- **date-time** "22 Oct 2026, 09:32";
- **times** 24-hour "08:40";
- **academic year** "2026-27";
- **receipt numbers** "17/2026-27", sequential per school per year;
- **certificates** "LC-0042";
- **phones** "0300 1234567".

**Never show a CNIC or B-Form number in any list, card or URL.** Write "CNIC on file" if needed. All names below are invented.

**The school:**
- Green Valley School, short code `greenvalley`;
- 12-C, Main Boulevard, Gulberg III, Lahore; phone 042 3575 1234;
- principal Mrs Nadia Hussain;
- session 2026-27 (April to March);
- 438 students in 16 sections, 34 staff;
- fee due day: the 10th of each month;
- school days Monday to Saturday; registers open 08:00, absence alerts go at 09:30;
- "Today" in mocks: **Thursday 22 Oct 2026**.

Other schools on the platform: City Grammar School (Rawalpindi), Al-Noor Model School (Faisalabad), Beacon Academy (Multan), The Crescent School (Karachi), Iqra Public School (Gujranwala).

### 5.1 Students (Students list, ≥10 rows)

| Adm. no. | Student | Class | Roll | Fee-payer guardian | Contact by | Attendance (term) | Owes | Status |
|---|---|---|---|---|---|---|---|---|
| 1042 | Hamza Ali | Class 6 A | 14 | Imran Ali (father) | WhatsApp | 96% | Rs 4,500 | Active |
| 1007 | Fatima Noor | Class 6 A | 9 | Sadia Noor (mother) | Keypad phone | 99% | — | Active |
| 1118 | Usman Tariq | Class 6 A | 22 | Tariq Mehmood (father) | Smartphone | 78% | Rs 13,500 | Active · 2 documents missing |
| 0987 | Maryam Khan | Class 6 B | 3 | Asif Khan (father) | WhatsApp | 94% | — | Active |
| 1063 | Ali Raza | Class 6 B | 11 | Raza Hussain (father) | Keypad phone | 91% | Rs 4,500 | Suspended |
| 1021 | Hira Shahid | Class 6 B | 17 | Shahid Iqbal (father) | WhatsApp | 97% | — | Active |
| 1135 | Ahmed Farooq | Class 7 A | 5 | Farooq Ahmed (father) | Smartphone | 93% | Rs 2,500 (transport) | Active |
| 0954 | Zainab Qureshi | Class 8 A | 2 | Rabia Qureshi (mother) | WhatsApp | 98% | — | Active |
| 1149 | Muhammad Abdullah bin Tariq Chaudhry | Class 5 B | 1 | Tariq Chaudhry (father) | Keypad phone | 88% | Rs 3,500 | Active (long-name test) |
| 1002 | Areeba Siddiqui | Class 9 A | 12 | Kashif Siddiqui (father) | WhatsApp | 95% | Rs 11,000 | Active |
| 1177 | Saad Butt | Nursery A | 4 | Mehwish Butt (mother) | Smartphone | 86% | — | Active (joined 14 Oct) |
| 0899 | Laiba Malik | Class 10 A | 7 | Junaid Malik (father) | WhatsApp | — | Rs 0 | Left · leaving certificate LC-0042 |

### 5.2 Guardians

| Guardian | Relationship | Children | Phone | Contact by | Login | Email |
|---|---|---|---|---|---|---|
| Imran Ali | Father | Hamza Ali (6 A), Sara Ali (3 B) | 0300 4561237 | WhatsApp | Uses own password | imran.ali@gmail.com |
| Sadia Noor | Mother | Fatima Noor (6 A) | 0312 7788120 | Keypad phone | Default password | — (office resets) |
| Tariq Mehmood | Father | Usman Tariq (6 A), Hina Tariq (2 A) | 0333 2104567 | Smartphone with data | Uses own password | tariq.mehmood@yahoo.com |
| Asif Khan | Father | Maryam Khan (6 B) | 0321 9087654 | WhatsApp | Never signed in | — |
| Rabia Qureshi | Mother | Zainab Qureshi (8 A), Omar Qureshi (4 A) | 0345 6123098 | WhatsApp | Uses own password | rabia.q@outlook.com |
| Raza Hussain | Father | Ali Raza (6 B) | 0301 5550912 | Keypad phone | Default password | — |
| Kashif Siddiqui | Father | Areeba Siddiqui (9 A) | 0300 8823410 | WhatsApp | Uses own password | kashif.siddiqui@gmail.com |
| Mehwish Butt | Mother | Saad Butt (Nursery A) | 0322 4419087 | Smartphone with data | Default password | — |
| Farooq Ahmed | Father | Ahmed Farooq (7 A) | 0334 7120456 | Smartphone with data | Uses own password | farooq.ahmed@hotmail.com |
| Tariq Chaudhry | Father | Muhammad Abdullah (5 B) | 0306 2233445 | Keypad phone | No login | — |

### 5.3 Staff

| Name | Designation | Role | Class teacher of | Contract | Today |
|---|---|---|---|---|---|
| Nadia Hussain | Principal | Principal | — | Permanent | In 07:42 (device) |
| Bilal Ahmed | Accountant | Office staff | — | Permanent | In 07:55 |
| Sana Javed | Receptionist | Office staff | — | Probation, ends 10 Nov 2026 | In 08:02 |
| Ayesha Siddiqui | Senior teacher (English) | Teacher | Class 6 A | Permanent | On leave (casual) |
| Kamran Javed | Teacher (Mathematics) | Teacher | Class 7 B | Fixed-term, ends 31 Mar 2027 | In 07:58 |
| Saima Riaz | Teacher (Science) | Teacher | Class 5 A | Probation, ends 10 Nov 2026 | In 08:05 (late) |
| Usman Ghani | Teacher (Urdu) | Teacher | Class 8 A | Permanent | In 07:50 |
| Mehreen Akhtar | Teacher (Computer) | Teacher | — | Fixed-term | Not punched |
| Faisal Iqbal | Driver, Route 2 | Custom role "Driver" | — | Permanent | In 06:45 |
| Shazia Parveen | Teacher (Nursery) | Teacher | Nursery A | Permanent | In 07:48 |

### 5.4 Fee heads and amounts (seeded heads; the amounts are this school's)

- **Tuition**, monthly:
  - Nursery Rs 3,000;
  - Classes 1–5 Rs 3,500;
  - Classes 6–8 Rs 4,500;
  - Classes 9–10 Rs 5,500.
- **Admission**, once, never refunded: Rs 10,000.
- **Annual charges**, yearly: Rs 6,000.
- **Exam**, per term: Rs 1,500.
- **Transport**, monthly: by route; Route 1 Rs 2,500, Route 2 Rs 3,000.
- **Fine**, ad hoc, never discounted: e.g. "Late fee" Rs 300, "Lost library book" Rs 800.
- **Event**, ad hoc: "Lahore Museum trip" Rs 2,000.
- **Opening balance**, once: arrears brought from the old register.
- **Concessions:**
  - "Sibling 25% of tuition" (Hamza Ali);
  - "Staff child 50%";
  - "Fixed Rs 1,000 off tuition".

### 5.5 Defaulters (October 2026)

| Student | Class | Guardian | Phone | Months | Owed | Oldest due |
|---|---|---|---|---|---|---|
| Usman Tariq | 6 A | Tariq Mehmood | 0333 2104567 | 3 | Rs 13,500 | 10 Aug 2026 |
| Areeba Siddiqui | 9 A | Kashif Siddiqui | 0300 8823410 | 2 | Rs 11,000 | 10 Sep 2026 |
| Danish Shah | 7 B | Waqas Shah | 0331 4567012 | 2 | Rs 9,300 | 10 Sep 2026 |
| Hamza Ali | 6 A | Imran Ali | 0300 4561237 | 1 | Rs 4,500 | 10 Oct 2026 |
| Ali Raza | 6 B | Raza Hussain | 0301 5550912 | 1 | Rs 4,500 | 10 Oct 2026 |
| Muhammad Abdullah | 5 B | Tariq Chaudhry | 0306 2233445 | 1 | Rs 3,500 | 10 Oct 2026 |
| Iqra Butt | 4 A | Adeel Butt | 0300 1234567 | 1 | Rs 3,800 (incl. late fee Rs 300) | 10 Oct 2026 |
| Noor Fatima | 3 B | Zubair Ahmed | 0313 9988776 | 1 | Rs 3,500 | 10 Oct 2026 |
| Ahmed Farooq | 7 A | Farooq Ahmed | 0334 7120456 | 1 | Rs 2,500 | 10 Oct 2026 |
| Mahnoor Iqbal | 2 A | Shahid Iqbal | 0345 1112233 | 1 | Rs 3,500 | 10 Oct 2026 |

Totals: **58 students owe Rs 124,300**. The product uses Western thousands grouping; whether to show lakh grouping (Rs 1,24,300) is open question 10 in section 10. Collected this month: Rs 682,700 of Rs 807,000 (84.6%).

### 5.6 Payments today (Payments list / daily cash)

| Receipt | Time | From | For | Method | Amount | By |
|---|---|---|---|---|---|---|
| 31/2026-27 | 13:05 | Imran Ali | Hamza Ali: Tuition Oct 2026; Sara Ali: Tuition Oct 2026 | Cash | Rs 8,000 | Bilal Ahmed |
| 30/2026-27 | 12:40 | Rabia Qureshi | Zainab Qureshi: Tuition Oct 2026 | JazzCash, ref 8812034456 (verified slip) | Rs 4,500 | Bilal Ahmed |
| 29/2026-27 | 11:52 | Kashif Siddiqui | Areeba Siddiqui: Tuition Sep 2026 | Cash | Rs 5,500 | Sana Javed |
| 28/2026-27 | 11:15 | Farooq Ahmed | Ahmed Farooq: Transport Oct 2026 | Bank transfer, Meezan Bank, ref MZN-44120 | Rs 2,500 | Bilal Ahmed |
| 27/2026-27 | 10:30 | Mehwish Butt | Saad Butt: Admission; Tuition Oct 2026 | Cash | Rs 13,000 | Sana Javed |
| 26/2026-27 | 10:02 | Asif Khan | Maryam Khan: Tuition Oct 2026 + advance Rs 500 | Cash | Rs 5,000 | Bilal Ahmed |
| 25/2026-27 | 09:48 | Sadia Noor | Fatima Noor: Tuition Oct 2026 | Easypaisa, ref EP7712093 | Rs 4,500 | Bilal Ahmed |
| 24/2026-27 | 09:20 | Usman Ghani (staff, event collection) | Lahore Museum trip × 3 | Cash, collected in class | Rs 6,000 | Usman Ghani |
| 23/2026-27 | 09:05 | Tariq Mehmood | Usman Tariq: Tuition Aug 2026 | Cash | Rs 4,500 | Sana Javed |
| 22/2026-27 | 08:40 | Zubair Ahmed | Noor Fatima: Tuition Sep 2026 | Cash · **Voided** ("entered twice") | Rs 3,500 | Sana Javed |

Today: 31 receipts, **Rs 86,500** collected; 2 deposit slips waiting to be verified (Rs 7,500).

### 5.7 Approvals queue (principal)

- **Deposit slips (2):**
  - Hamza Ali · Rs 4,500, "Bank transfer, paid 21 Oct 2026, from Imran Ali";
  - Areeba Siddiqui · Rs 3,000, "JazzCash, paid 20 Oct 2026, from Kashif Siddiqui" · **Possible duplicate**.
- **Cash handovers (1):** Usman Ghani · Rs 6,000, "3 payments, handed over 22 Oct 2026, 13:05".
- **Expenses (1):** No. 14 · Repairs · Rs 18,000, "Generator repair, Ali Electric · Bilal Ahmed, 21 Oct 2026".
- **Staff leave (1):** Ayesha Siddiqui · Casual, "26 Oct 2026 to 27 Oct 2026 · 2 working days · needs cover" (7 periods; suggested cover Saima Riaz, free P1 and P3).
- **Result sheets (1):** Class 7 B · Mid-term, "Submitted by Kamran Javed, 21 Oct 2026, 15:10".
- **Documents (3):** Saad Butt · B-Form, "Nursery A · uploaded by Sana Javed, 22 Oct 2026".
- **Attendance disputes (1):** Mehreen Akhtar · 21 Oct 2026, "Absent → Present: device was off at the gate".
- **Concession request (1):** Hamza Ali, 6 A · 25% of tuition, "Sibling at the school".
- **Refund (1):** Laiba Malik, 10 A · Rs 9,000, "Advance for Nov–Dec, leaving".

### 5.8 Register, Class 6 A, 22 Oct 2026 (32 students, daily mode)

| Roll | Student | Mark | Note |
|---|---|---|---|
| 1 | Abdul Rehman | P | |
| 2 | Amna Shah | P | |
| 3 | Bilal Qureshi | **A** | Family told 09:31 by WhatsApp |
| 4 | Danish Iqbal | **L** | Arrived 08:40 |
| 5 | Fatima Noor | P | |
| 6 | Faisal Khan | P | |
| 7 | Hamza Ali | P | |
| 8 | Hassan Raza | **O** | On leave (family wedding) |
| 9 | Iqra Malik | P | |
| 10 | Junaid Ahmed | **A** | SMS sent 09:30 (keypad phone) |
| 11 | Kiran Butt | P | |
| 12 | Usman Tariq | P | |

Counts: **P 28 · A 2 · L 1 · O 1**. State line "Saved on server at 08:14".

### 5.9 Result sheet, Class 7 B, Mid-term 2026-27 (weights: tests 20%, exam 80%; pass 40%)

| Pos. | Student | English | Urdu | Maths | Science | Islamiat | Social St. | Computer | Total /700 | % | Grade | Attend. |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Zainab Akhtar | 88 | 84 | 95 | 91 | 90 | 86 | 94 | 628 | 89.7 | A | 98% |
| 2 | Omar Siddiqui | 85 | 80 | 92 | 88 | 87 | 83 | 90 | 605 | 86.4 | A | 96% |
| 3= | Laiba Khan | 82 | 79 | 85 | 84 | 88 | 80 | 86 | 584 | 83.4 | A | 99% |
| 3= | Saad Iqbal | 80 | 82 | 88 | 82 | 84 | 81 | 87 | 584 | 83.4 | A | 94% |
| 5 | Nimra Shah | 76 | 81 | 72 | 79 | 85 | 77 | 80 | 550 | 78.6 | B | 92% |
| 6 | Danish Shah | 70 | 68 | 64 | 71 | 76 | 69 | 75 | 493 | 70.4 | B | 85% |
| 7 | Mahnoor Butt | 65 | 72 | 58 | 66 | 80 | 70 | 68 | 479 | 68.4 | C | 90% |
| 8 | Adeel Raza | 60 | 55 | 48 | 57 | 70 | 62 | 66 | 418 | 59.7 | D | 81% |
| 9 | Kashif Malik | 52 | 49 | **Ab** | 50 | 64 | 55 | 58 | 328 | 46.9 | E | 77% |
| 10 | Waqas Ahmed | 41 | 38 | 35 | 44 | 55 | 42 | 50 | 305 | 43.6 | E · fail in Urdu, Maths | 72% |

Grade bands: A+ ≥ 90, A ≥ 80, B ≥ 70, C ≥ 60, D ≥ 50, E ≥ 40, F below. "Ab" = absent, "Ex" = excused, "—" = not assessed. Remark example: *"Zainab is attentive and consistent. Keep reading every day."*

### 5.10 Expenses

| No. | Date | Category | Description | Paid to | Amount | Status |
|---|---|---|---|---|---|---|
| 14 | 21 Oct 2026 | Repairs | Generator repair | Ali Electric | Rs 18,000 | Waiting for approval |
| 13 | 20 Oct 2026 | Electricity | LESCO bill, September | LESCO | Rs 64,250 | Approved |
| 12 | 19 Oct 2026 | Stationery | Chalk, registers, markers | Iqbal Book Depot | Rs 3,450 | Recorded |
| 11 | 18 Oct 2026 | Internet | PTCL Flash Fiber, October | PTCL | Rs 4,999 | Recorded |
| 10 | 16 Oct 2026 | Fuel | Diesel, Route 1 and 2 | PSO Gulberg | Rs 21,600 | Approved |
| 9 | 15 Oct 2026 | Cleaning | Cleaning supplies | Imtiaz Store | Rs 2,180 | Recorded |
| 8 | 12 Oct 2026 | Water | Drinking water, 20 bottles | Nestlé Pure Life dealer | Rs 3,000 | Recorded |
| 7 | 10 Oct 2026 | Maintenance | Classroom fans (3) | Pak Fan Centre | Rs 16,500 | Approved |
| 6 | 8 Oct 2026 | Daily purchases | Tea and milk, staff room | — | Rs 1,250 | Recorded |
| 5 | 5 Oct 2026 | Building | Whitewash, ground floor | Rashid & Sons | Rs 45,000 | **Rejected**: "Get a second quote" |

Expenses over **Rs 5,000** need the principal's approval.

### 5.11 Payroll, October 2026 (pay day 1 Nov)

| Staff | Basic | Allowances | Deductions | Absent days | Net | Method |
|---|---|---|---|---|---|---|
| Ayesha Siddiqui | Rs 55,000 | House Rs 8,000 · Conveyance Rs 3,000 | Advance instalment Rs 5,000 | 0 | Rs 61,000 | Bank transfer, HBL |
| Kamran Javed | Rs 48,000 | Conveyance Rs 3,000 | — | 1 (Rs 1,846) | Rs 49,154 | Bank transfer |
| Saima Riaz | Rs 38,000 | — | — | 0 | Rs 38,000 | Cash |
| Bilal Ahmed | Rs 42,000 | Conveyance Rs 2,500 | EOBI Rs 370 | 0 | Rs 44,130 | Cash |
| Faisal Iqbal | Rs 32,000 | Overtime Rs 4,000 | — | 0 | Rs 36,000 | Cash |

34 staff · total **Rs 1,486,400** · status "Draft" → "Finalised".

### 5.12 Announcements

| Title | Category | Priority | Audience | Sent | Delivered |
|---|---|---|---|---|---|
| School closed tomorrow, heavy rain | General | **Urgent** | Whole school | 22 Oct 2026, 18:10 | 402 of 415 families |
| Mid-term exams begin 3 Nov | Exam | Normal | Classes 5–10 | 20 Oct 2026, 09:00 | 288 of 291 |
| October fee due on the 10th | Fee | Normal | Whole school | 1 Oct 2026, 08:30 | 410 of 415 |
| Parent–teacher meeting, Friday 31 Oct | Event | Normal | Classes 5–8 | Scheduled 24 Oct 2026, 09:00 | — |
| 9 November: Iqbal Day holiday | Holiday | Normal | Whole school | Draft | — |

### 5.13 Events, transport and calendar

- **Events:**
  - "Parent–teacher meeting", PTM, Fri 31 Oct 2026, 09:00–12:00, Main hall, Classes 5–8. Duties: Registration (Sana Javed), Supervision (Usman Ghani).
  - "Lahore Museum trip", Trip, Wed 12 Nov 2026, Lahore Museum, Classes 6 A and 6 B, Rs 2,000 per student, 54 of 62 paid; Collection (Usman Ghani), Transport (Faisal Iqbal).
  - "Annual sports day", 6 Dec 2026, school ground.
- **Transport:**
  - Route 1 "Model Town – Gulberg", vehicle LEB-17-4521 (Hiace), driver Faisal Iqbal, Rs 2,500/month, 18 riders. Stops: Model Town Link Road 07:05 · Kalma Chowk 07:15 · Liberty 07:25 · School 07:40.
  - Route 2 "Johar Town – Faisal Town", vehicle LES-19-8830 (Coaster), Rs 3,000/month, 26 riders.
- **Calendar:**
  - Mid-term break 28–29 Oct;
  - Iqbal Day 9 Nov;
  - Quaid-e-Azam Day 25 Dec;
  - Winter vacation 22–31 Dec;
  - weekly off: Sunday.

### 5.14 Platform console

| School | Code | City | Plan | Students | Status | SMS used | Invoice |
|---|---|---|---|---|---|---|---|
| Green Valley School | greenvalley | Lahore | Medium (up to 600) | 438 | Active | 312 / 1,000 | INV-2026-00041 · Paid |
| City Grammar School | citygrammar | Rawalpindi | Large (unlimited) | 1,120 | Active | 1,844 / 2,500 | INV-2026-00042 · Paid |
| Al-Noor Model School | alnoor | Faisalabad | Small (up to 300) | 214 | Past due (grace, 9 days left) | 120 / 500 | INV-2026-00043 · Overdue |
| Beacon Academy | beacon | Multan | Medium | 512 | Active | 655 / 1,000 | INV-2026-00044 · Issued |
| The Crescent School | crescent | Karachi | Trial | 96 | Trial | 40 / 200 | — |
| Iqra Public School | iqrapublic | Gujranwala | Small | 288 | Suspended | 0 / 500 | INV-2026-00031 · Overdue |

Plan prices are placeholders: Small Rs 8,000/month, Medium Rs 11,000, Large Rs 15,000.

### 5.15 Messages as parents receive them (SMS and WhatsApp; the school name always opens the message)

- "Green Valley School: Bilal (Class 6 A) is absent today, 22 Oct 2026. Contact the school if unexpected."
- "Green Valley School: Receipt 31/2026-27: Rs 8,000 received for Hamza, Sara. Thank you."
- "Green Valley School: Fees overdue: Rs 13,500 for Usman (Class 6 A). Please pay at the office."
- "Green Valley School: Mid-term results for Zainab (Class 7 B) are published: 89.7%, grade A, position 1."

---

## 6. Navigation

### 6.1 Web school console: as built today

- **Shell:**
  - a 240 px left sidebar, fixed at 1024 px and wider, a drawer below that;
  - a 56 px top bar holding only the user's name and "Sign out";
  - content padding 16/24/32 px.
- **Sidebar:** the school name as small text at the top, then **one flat list**. Each entry is a 16 px line icon plus a label, with no groups or headings. Entries the user is not allowed to use are **hidden**. A principal sees about 33 entries and a teacher about 14.
- **Banners** stack above the page content when they apply:
  - support session in progress;
  - subscription suspended;
  - still using the default password;
  - privileged actions blocked until the password changes.
- **Page pattern:** H1 + one-line description + actions on the right. Detail pages have "← Back to <list>" above. **Areas with sub-pages use a tab row** (Fees has 10 tabs, Finance reports 8, Attendance 4, Academic structure 5, Timetable 5, Transport 2). The student record has up to 11 tabs.
- **After sign-in** everyone lands on "Your account". There is no home.

**Full sidebar list in today's order** (this ordering follows build history, not tasks; regrouping it is part of your job):

| # | Label | Route | Icon | Shown to |
|---|---|---|---|---|
| 1 | Approvals | /approvals | list-checks | anyone who verifies payments, confirms cash handovers, approves expenses, approves staff leave, verifies documents, or manages staff attendance (principal; office staff via document verification) |
| 2 | Students | /students | user-round | view students (principal, office staff, teachers) |
| 3 | Documents | /documents | file-check | verify documents (principal, office staff) |
| 4 | Certificates | /certificates | award | issue certificates (principal, office staff) |
| 5 | Staff | /staff | id-card | view staff (principal, office staff) |
| 6 | Guardians | /guardians | users-round | manage guardians (principal, office staff) |
| 7 | Attendance | /attendance | clipboard-check | mark student attendance or view all attendance (principal, office staff, teachers) |
| 8 | Diary | /diary | book-open-check | write the diary (principal, teachers) |
| 9 | Marks | /marks | clipboard-pen-line | enter marks or view all marks (principal, teachers) |
| 10 | Results | /results/sheets | graduation-cap | enter marks, view all marks or approve results (principal, teachers) |
| 11 | Mark corrections | /results/corrections | clipboard-pen-line | approve results or view all marks (principal) |
| 12 | Result reports | /results/reports | chart-column | view all marks (principal) |
| 13 | Promotion | /promotion | graduation-cap | define assessments (principal) |
| 14 | Announcements | /announcements | megaphone | send announcements to own classes or school-wide (principal, office staff, teachers) |
| 15 | Staff attendance | /staff-attendance | user-check | manage staff attendance (principal) |
| 16 | My attendance | /my-attendance | calendar-check | everyone (page is for staff) |
| 17 | My leave | /my-leave | plane | everyone (page is for staff) |
| 18 | Staff leave | /leave | calendar-off | approve staff leave or change school settings (principal) |
| 19 | Academic structure | /academics | book-open | everyone (read by all staff; writes per capability) |
| 20 | Timetable | /timetable | calendar-clock | staff capacity only |
| 21 | Calendar | /calendar | calendar-days | everyone (read by all staff; writes need holiday management) |
| 22 | Events | /events | calendar-range | staff capacity only |
| 23 | Transport | /transport | bus | manage transport (principal, office staff) |
| 24 | Fees | /fees | banknote | manage fee heads, create charges, view fee statements, record payments or verify payments (principal, office staff) |
| 25 | Children's fees | /my-children | wallet-cards | guardian (parent) capacity only |
| 26 | Children's results | /my-children/results | graduation-cap | guardian capacity only |
| 27 | My results | /my-results | graduation-cap | student capacity only |
| 28 | Expenses | /expenses | receipt | record expenses, approve expenses or view finance reports (principal, office staff) |
| 29 | Payroll | /payroll | wallet | view payroll or run payroll (principal) |
| 30 | My payslips | /my-payslips | file-text | everyone (page is for staff) |
| 31 | Finance reports | /reports | chart-column | view finance reports (principal) |
| 32 | User accounts | /users | shield-check | manage user accounts (principal, office staff) |
| 33 | Custom roles | /custom-roles | key-round | manage user accounts (principal, office staff can read; only principal edits) |
| 34 | Imports | /imports | file-up | publish results (principal) |
| 35 | Audit log | /audit | scroll-text | view the audit log (principal) |
| 36 | School settings | /settings | settings | change school settings (principal) |
| 37 | Messaging | /settings/messaging | message-square | change school settings (principal) |
| 38 | Inbox | /inbox | inbox | everyone |
| 39 | Your account | /account | circle-user-round | everyone |

Not in the sidebar but reachable: /admissions/new (from Students), /guardians/new, /staff/new, /staff/contracts (from an Approvals tile), /staff/report (from Staff), /documents/incomplete (from Documents), /custom-roles/new, /announcements/new, detail pages.

A principal therefore sees about 33 entries in one unbroken list; a teacher about 14.

**Areas the product naturally has** (input for your regrouping, not a decision):
- **Today and decisions:** home, approvals, inbox.
- **People:** students, admissions, guardians, staff, documents, certificates.
- **Teaching:** attendance, timetable, diary, marks, results, promotion.
- **Money:** fees, expenses, payroll, finance reports.
- **School:** events, transport, calendar, announcements.
- **Setup:** academic structure, settings, messaging, user accounts, custom roles, imports, audit log.
- **Me:** my attendance, my leave, my payslips, account.
- **Family logins** (parent, student) are a separate small set: children's fees, children's results, my results, inbox, account.

### 6.2 Web platform console (platform admin)

A separate console at `/platform`, with its own sign-in plus an authenticator code. The sidebar has:
- Schools;
- Delivery health;
- Plans;
- Invoices;
- Support access;
- Platform settings.

A school's detail page has billing, messaging, status, support access and principal login actions.

### 6.3 Android app: one app, role-aware tabs

- **Tab labels only, no icons** today.
- **At most five slots.** If more than five apply, slot 5 becomes **"More"**.
- Each tab is a stack. A tab's first screen draws a large title. Pushed screens show only a back arrow plus their own in-page title.
- A full-screen gate shows before the tabs: Sign in, Update required, No access, or Offline with nothing saved.
- Push notifications open the relevant screen.

- One app for everyone. After sign-in the server's `/me` returns the person's *capacities* (staff / guardian / student — one login can hold several), their *capabilities* (permission keys) and their *teaching assignments*. A pure function `composeTabs(me)` turns that into the tab list; nothing is hard-coded per role name. (`src/auth/tabs.ts`, `src/auth/shell.ts`)
- **Fixed order:** Home, Approvals, Classes, Marks, Today, Announce, Children, My school, Inbox, Calendar, Account.
- **Rules per tab:**
  - Home, Inbox, Calendar, Account: everyone.
  - Approvals: staff holding any of payment verify, cash-handover confirm, expense approve, staff-leave approve.
  - Classes: staff with at least one live teaching assignment AND (mark attendance or write diary or write remarks).
  - Marks: staff with an assignment AND (enter marks or view all marks).
  - Today: staff holding "view all student attendance".
  - Announce: staff holding "send announcement to the whole school".
  - Children: anyone who is a guardian.
  - My school: anyone who is a student.
- **At most five slots.** If more than five tabs apply, the bar shows the first four plus **"More"**, and More lists the rest in order.
- **Labels only, no icons.** Icons are explicitly hidden (`tabBarIconStyle: { display: 'none' }`). Label size 14, active colour primary blue `#1D5AB0`, inactive `#737373`, bar min-height 56, top border `#E5E5E5`, no tab-switch animation. (`src/app/(tabs)/_layout.tsx`)
- **What each default role sees** (from the system-role defaults in `packages/shared/src/capabilities.ts`):

| Person | Bar (left to right) | Under "More" |
|---|---|---|
| Principal (holds every key), no teaching assignment | Home · Approvals · Today · Announce · More | Inbox, Calendar, Account |
| Principal who also teaches | Home · Approvals · Classes · Marks · More | Today, Announce, Inbox, Calendar, Account |
| Office staff (defaults) | Home · Today · Inbox · Calendar · Account | — |
| Teacher with assignments | Home · Classes · Marks · Inbox · More | Calendar, Account |
| Teacher with no live assignment | Home · Inbox · Calendar · Account | — |
| Parent (guardian) | Home · Children · Inbox · Calendar · Account | — |
| Student | Home · My school · Inbox · Calendar · Account | — |
| Staff member who is also a parent | their staff tabs plus Children, overflowing into More | |

  A principal or office clerk whose permissions have been changed per user gets a different set by the same rules.
- Inside each tab is a stack. A tab's first screen draws its own large heading (no native header). A pushed screen gets a native header with **only a back arrow, tinted primary, and no title text, no shadow**; the screen draws its own title in its body. (`src/ui/theme.ts` `stackScreenOptions`, `src/ui/TabStack.tsx`). The Account stack is the exception: its pushed screens have native titles "Change password", "Sync status", "Diagnostics" (`src/app/(tabs)/account/_layout.tsx`).
- Push notification taps route to: the inbox message, Today (register deadline), Classes (new teaching assignment), Children or My school pages, else Home — never to a tab the person lacks. (`src/push/routing.ts`)
- Before Android's notification permission prompt, a native dialog: title "Notifications", text "The school sends attendance alerts, diary entries and notices to this phone.", buttons "Not now" / "Continue". (`src/auth/session.tsx`)

### 6.4 The three most common tasks: flows as built

**Flow 1: a teacher takes the morning register (Android, ★ screen 2).** This happens at 08:00–08:15 every school day, often with no signal.

1. Open the app. The **Home** tab shows today. Tap **Classes**: a list of my sections ("Class 6 A · class teacher").
2. Tap the section and then **Register**. Everyone is pre-filled **Present**. In period mode the teacher picks "Period"; a subject teacher sees only timetabled periods.
3. Tap a student's 48 × 48 chip to cycle **Present → Absent → Late → On leave**. Late asks "Arrived at (HH:MM)" in the row sheet. Long-press opens a note and the mark's history.
4. The footer shows the counts "P 28 · A 2 · L 1 · O 1". Tap **Save register**.
5. The state line reads **"Saved on device"**, then "Sending", then **"Saved on server at 08:14"**. A sync chip "3 on device" shows while anything waits.
6. At 09:30 the system sends absence alerts to each guardian by their contact capability: WhatsApp, app notification, or SMS for keypad phones.
7. Later changes are **amendments with a reason** and keep a history.

The office and principal also see **Today**: every section's register status, with a chase list of sections not marked.

**Flow 2: the office takes a fee payment at the counter (web, ★ screen 3).**

1. Sidebar → **Fees** → **Counter** tab.
2. **Find guardian:** type two or more letters of the name, or phone digits. Results appear as a list of guardians.
3. **Family dues:** each child shows a checkbox, class and "owes Rs X", plus a small table of open charges (description · due date · amount), oldest first. Children who owe are pre-ticked. If the family owes in two academic years, the office picks the year first.
4. Enter **Amount (Rs)**, **Method** (Cash, Bank transfer, JazzCash, Easypaisa), a slip reference when not cash, and **Received on**.
5. **Preview** shows "Where the money goes": the oldest charges are cleared first, across children, and anything left over becomes an advance. Then **Save Rs 8,000**.
6. **Done:** "Receipt 31/2026-27: Rs 8,000 from Imran Ali". Then **Print receipt** (opens a printable page), **Same family again**, or **Next family**. The guardian also gets the receipt by WhatsApp or SMS.

Related flows:
- A parent's deposit-slip photo arrives as a **claim** in **Fees → Deposit slips**. Another person verifies it, and only then is it credited.
- Cash collected by teachers is "handed over" and counted by someone else.

**Flow 3: the principal decides what is waiting (Android, ★ screen 1).**

1. Push notification or app open → **Approvals** tab.
2. Queue cards show each queue's count and the first 10 rows: **Deposit slips · Cash handovers · Expenses · Result sheets · Documents · Attendance disputes · Staff leave**. Past 10 rows, the card says "The rest are on the web console".
3. Tap a row to open a bottom sheet with the details, for example:
   - a deposit slip shows the child, amount, method, paid date, reference and the slip photo (loads on tap), plus a red "possible duplicate" warning when it applies;
   - a leave request shows the dates, working days and a cover-teacher picker.
4. One primary decision button: **"Verify Rs 4,500"**, **"Approve, Saima Riaz covers"** or **"Confirm the count"**. A secondary **"Not accepted…"** or **"Reject…"** opens a reason sheet.
5. A message line confirms, e.g. "Verified: receipt 31/2026-27 for Rs 4,500" or "Leave approved; Saima Riaz covers. Both are told."
6. Rules:
   - Decisions are **online only**.
   - **Separation of duties** is shown in the UI: "Your own expense: another approver decides it."
   - Result sheets open their own screen, with Approve and publish, or Return with a reason.

The web **Approvals** page shows the same queues plus principal-only figure tiles (fee proofs waiting, today's collections, outstanding this year, contracts ending and more). Each queue opens its full page.

**A frequent fourth flow** is the parent checking a child and sending a deposit slip (Android):
1. **Children** shows a card per child: today's attendance chip and the month's %.
2. Tap **Fees**: owed, next due date, each charge, deposit slips and receipts.
3. Tap **Upload deposit slip**: paid by, amount, paid on, slip number, and a photo of the slip.
4. Tap **Save slip**. It saves on the phone and sends when online. Its status moves from "Waiting for the office" to "Verified", and a receipt follows.

---

## 7. Technical constraints

### Web console

- **Framework:** **Next.js 16 (App Router), React 19, TypeScript.**
- **CSS:** **Tailwind CSS 4**, CSS-first: the theme is CSS variables in `globals.css` (`@theme`), with no config file. Your colours, type scale, radii and shadows must map to a **token set of CSS variables**.
- **Component library:** **shadcn/ui** ("base-nova" style) built on **Base UI** (`@base-ui/react`), not Radix. Icons are **lucide-react** line icons at 16 px.
- **Existing primitives:**
  - alert, badge, button, card, dialog, dropdown-menu, input, label, native select, separator, skeleton, toast (Sonner, top-right), table, textarea;
  - plus a shared DataTable (TanStack Table: sorting, server pagination "Showing 1–25 of 438"), filter row, confirm-with-reason dialog, CSV download button and page states.
- **Missing primitives:** there is **no** date picker, combobox or searchable select, tabs, sheet or drawer, switch, or styled checkbox and radio yet; native controls are used. You may specify these, but each must exist **once**: "a second card style, a second table style or a second date picker is a defect".
- **Forms:** react-hook-form + zod. Label above, hint below in 12 px muted text, error below in red.
- **Security headers (CSP) that affect design:**
  - **`font-src 'self'`**: **no Google Fonts or font CDN at runtime.** Any typeface must be licensed for self-hosting; Next.js bundles it at build time.
  - `img-src 'self' blob: data:`: no remote images or hot-linked illustrations; every asset ships with the app.
  - `connect-src 'self'`, `script-src` nonce + strict-dynamic: **no third-party scripts, analytics, chat widgets, embeds or iframes**. The app cannot be framed.
  - `style-src 'self' 'unsafe-inline'`: inline styles are permitted (the libraries need them). The codebase still uses Tailwind classes, not inline styles.
- **Printing:** receipts, payslips, report cards (one per page, about 60 per section), certificates and the student profile are **scriptless server-rendered HTML pages with only an inline `<style>`**. No PDF library, no JavaScript and no web fonts on print pages (system fonts only, unless a font is embedded as a data URI). Design them for **A4 portrait**, black-and-white printers and photocopying. There is no logo slot today; one could be added.
- **Dark mode:** tokens exist but **nothing ships**, and there is no toggle. Optional for your directions; see section 10.
- **Pagination:** page-based, **at most 50 rows per page** (usually 25). Lists never infinite-scroll.
- **Screen sizes:**
  - designed and tested at **1280 px desktop** and **768 × 1024 tablet** with no sideways page scroll; wide tables scroll inside their box;
  - office PCs may be **1366 × 768** laptops (assumption);
  - at phone width the web still works (drawer nav) but is not a priority, because phones use the app.

### Android app

- **Framework:** **React Native 0.86 with Expo SDK 57**, Expo Router (tabs + stacks). **Android only, portrait only.** iOS is deferred.
- **No UI kit.** Components are hand-built: Screen, Button, Field, ListRow, Sheet, ModalSheet (bottom sheet), ReasonSheet, DateSheet, SegmentedPicker, StatusChip, AttendanceMonth, Banner, SyncChip, StateLine, Paging, MonthHeader, states.
- **Theme:** a token file of hex colours, a spacing scale 4/8/12/16/24/32 and a type scale 12/14/16/18/22. **Light only** today. **System font (Roboto)**; a custom font would add download weight.
- **Minimum width 360 dp.** **Tap targets at least 48 dp** ("a corridor, one hand"). Primary actions sit in a pinned footer in thumb reach.
- **Low-end phones and slow, expensive data:**
  - no images in lists, and **nothing heavy loads before a tap** (photos show "Show photo · 95 KB" first);
  - a scripted teacher day must use **under 50 KB of data excluding images**;
  - no background prefetch, no polling;
  - keep animation to the platform's own transitions.
- **Offline is normal:**
  - cached screens show **"Offline — showing what was saved, as of 09:32."**;
  - offline-capable writes (register, diary, remarks, expenses, deposit slips, tests and marks) show a state line: "Saved on device" → "Sending" → "Saved on server at 09:32" / "Not saved: <reason>";
  - online-only screens show "Needs a connection".
  - **Design an offline variant for every ★ screen.**
- **Screens that show a child's name or family money block screenshots** (Android FLAG_SECURE). Users cannot screenshot them to share.
- **Receipts, payslips and report cards render natively** in the app and are shared as **text** (WhatsApp share). There is no WebView and no PDF.

### Everywhere

- **Language:** **English only.** No Urdu, no right-to-left, no language switch. Allow for long Pakistani names ("Muhammad Abdullah bin Tariq Chaudhry") and long class/section labels.
- **Sensitive data in the UI:**
  - **CNIC and B-Form numbers are never displayed** in lists or cards, never in URLs or logs;
  - the B-Form prints only on the leaving certificate;
  - the audit log never shows identity numbers;
  - a support-access banner shows to every staff user while the provider can read the school.
- **Accessibility:**
  - text contrast at least 4.5:1, including status chips with white text;
  - **never colour alone**: every status carries a word or letter;
  - a visible focus ring;
  - real buttons and links;
  - keyboard use on the web (the register supports keys).
  - No formal WCAG level is set; **aim for WCAG 2.2 AA.** Many users are older office staff, so do not go below 14 px body text on the web or 16 sp on the phone.
- **Formats:**
  - money: "Rs 12,500", whole rupees, comma thousands;
  - dates: "22 Oct 2026";
  - times: 24-hour "09:32";
  - timezone: Asia/Karachi;
  - week starts Sunday in month grids; Sunday is the default weekly off;
  - academic year: "2026-27".
- **No Delete anywhere:** the verbs are End, Archive, Void, Reverse, Withdraw, Cancel, each **with a reason** (3–500 characters).
- **Out of scope = "not found".** Hidden screens are hidden, not greyed out. A greyed-out button means "blocked until you change your default password" and carries a tooltip.

---

## 8. Current UI problems

**What the owner said, in their words:** they want the dashboards and screens to look **premium and distinctive**. In particular they do **not** want "default AI design": gradient backgrounds, the generic two-or-three dashboard templates, glassy stat cards. The current UI is functional but reads as **stock shadcn/ui defaults**: white, grey and one blue, with no identity.

**The honest summary** (each point is detailed with file paths below):

1. **No identity at all.** There is no logo, no app icon and no branded sign-in. The school name appears only as small grey text. The product palette (blue) does not match the sales documents (teal).
2. **No home.** Everyone lands on "Your account" after signing in. The principal's only overview is a tile row on Approvals. Parent and student Home on the phone is nearly empty.
3. **Navigation is one flat list** of up to 39 sidebar entries, in build order rather than task order. Icons are reused for unrelated items, and personal items are mixed with management ones. The header is empty: no title, no search, no notifications.
4. **Inconsistent building blocks.**
   - Four or five different tab-strip styles.
   - Hand-built tables beside the shared DataTable.
   - Three checkbox styles; native selects and date inputs; no searchable picker even for long staff lists.
   - Two form patterns; errors shown three ways (alert, inline text, toast).
   - Amounts left-aligned on some screens and right-aligned on others; three month formats.
5. **Status colour means nothing consistent.**
   - Badges come in only blue, grey and red. There is no green or amber, so "Verified", "Sent" and "Open" look identical.
   - Red means both "Suspended" and a mere "Own child" flag.
   - On mobile, warnings use the same red as errors.
6. **Weak hierarchy.**
   - Text-heavy screens of uniform grey 14 px copy.
   - Facts squeezed into "·"-joined grey lines ("P 28 · A 2 · L 1 · O 0", "74.50 % · B · 3 / 30 · fail").
   - Records open on an edit form instead of a summary.
   - Up to six mixed buttons in one header row.
   - Long single-page settings form with the save button at the bottom.
7. **Wide grids that fight small screens:**
   - the result sheet matrix (8–10 subjects with no sticky name column);
   - the timetable editor (48 cells × 3 controls);
   - payroll rows holding whole payslips;
   - a 13-column financial statement.
8. **Plain mobile app.**
   - No icons anywhere, not even on the tab bar.
   - Text-only "Previous / Next" navigation.
   - Typed "YYYY-MM-DD" dates in one sheet.
   - Long pill pickers (up to 50 class pills).
   - No toasts: messages are plain text lines.
   - No charts, progress bars or stat tiles, even for attendance % and fees.
   - Pushed screens waste a band on an empty header.
9. **Printed documents look like raw HTML.**
   - Receipts, payslips and report cards use the system font with no logo, address, signature or stamp line.
   - Parents have no printable receipt on the web.
10. **Raw technical values leak** in a few places: action codes and "Student 123" in the audit log, dotted permission keys beside labels, ISO dates "2026-10-22" on the mobile register.

**Screenshots:** none exist in the repository (see the appendix). The paths below are the current screens' source files, so our team can point to them when capturing screenshots.
### 8.1 Web — shell, people, administration, communication

1. **No home dashboard.** After sign-in every user lands on "Your account" (`lib/school-session.ts`, `SCHOOL_PATHS.home = '/account'`); "/" redirects to /login (`next.config`). The only overview is the principal's tile row on Approvals (`approvals/approvals-board.tsx`), which other roles never see. Teachers and office staff have no "today" view.
2. **Flat, long sidebar.** Up to 39 entries in one ungrouped list with no headings (`lib/nav.ts`, `components/app-shell.tsx`). Personal items (My attendance, My leave, My payslips, Inbox, Your account) are interleaved with management items rather than grouped. Order is by build phase, not task (e.g. Approvals first, Inbox and account last; Fees between Transport and Children's fees).
3. **Icon reuse.** `graduation-cap` is used for Results, Promotion, Children's results and My results; `clipboard-pen-line` for Marks and Mark corrections; `chart-column` for Result reports and Finance reports (`lib/nav.ts`).
4. **Empty header.** The top bar holds only the user's name and "Sign out" (`school-console.tsx`, `app-shell.tsx`); no page title, breadcrumb, global search, notifications or unread-inbox count. The school name appears only as small text in the sidebar; no logo.
5. **Three hand-rolled tab strips.** Student record, staff record and calendar each duplicate their own underline-tab markup instead of a shared Tabs component (`students/[id]/student-detail.tsx`, `staff/[id]/staff-detail.tsx`, `calendar/calendar-screen.tsx`). The student record has up to 11 tabs that wrap onto two lines on narrower screens; tab choice is not kept in the URL on the student record (it is on staff via `?tab=` only at load).
6. **Mixed table and pagination patterns.** Most lists use DataTable with "Showing x–y of n", but several screens hand-build plain tables (`staff/contracts/ending-contracts.tsx`, `students/[id]/certificates-panel.tsx`, `dues-clearance-panel.tsx`, `fees/_lib/fee-statement.tsx`, `imports/imports-home.tsx`, `settings/messaging/messaging-settings.tsx`, `announcements/[id]/announcement-detail.tsx`). Pagination varies: footer with icons (DataTable), "Newer"/"Older" buttons (`results-panel.tsx`, `contracts-tab.tsx`, `salary-tab.tsx`), "Previous"/"Next" (`ending-contracts.tsx`).
7. **Native form controls.** Selects are native `<select>` (`NativeSelect`), checkboxes and radios are raw inputs with `accent-primary`, dates are native date inputs, and there is no shadcn Checkbox, Switch, Select, Combobox, Tabs or date picker in `components/ui/` (only alert, badge, button, card, dialog, dropdown-menu, input, label, native-select, separator, skeleton, sonner, table, textarea).
8. **Badge colours carry little meaning.** Only five badge looks exist, all blue/grey/red (`components/ui/badge.tsx`); there is no green or amber. The same look means different things across screens: solid blue is "Verified" (documents), "Sent" (announcements) and "Open" (charges); light grey is "Active" (students, users), "Awaiting check" (documents), "Current" (enrolment/roles/contracts) and "Scheduled"; red is "Suspended", "Disabled", "Rejected", "Urgent", "Expired, not ended", "Not cleared" and "Revoke".
9. **Row actions are inconsistent.** Some rows use a "…" menu (students' guardian links, enrolments, users, certificates, holidays, assignments), others put buttons inline (Verify/Reject on documents, "Remove" on roles, "View" on imports, "Download"/"Print" ghost buttons).
10. **Lists rendered as card stacks.** Contracts and salary history are vertical stacks of full cards (`contracts-tab.tsx`, `salary-tab.tsx`); support sessions and payment accounts are divided lists inside a card; the inbox is a custom list. Similar "history of records" content uses three different presentations.
11. **One long settings form.** School settings is a single page of eight cards submitted by one "Save changes" button at the very bottom, followed by four more cards with their own buttons (`settings/school-settings.tsx`). There is no sticky save bar, no section navigation and no indication near the top that changes are unsaved. Settings and Messaging are linked only by small text links in the page headers.
12. **Text-heavy.** Nearly every card, dialog and field carries a sentence or two of explanatory copy (e.g. settings hints, import descriptions, contract dialogs). Useful, but it gives screens a uniform grey-text density with little visual hierarchy between primary and secondary information.
13. **Raw technical identifiers on screen.** The audit log shows raw action codes and raw detail keys (`audit/audit-log.tsx`); the custom-role checklist and permissions tab show the dotted capability key beside every label (`custom-roles/_lib/custom-roles-ui.tsx`, `staff/[id]/permissions-tab.tsx`); the audit "Record" column reads "Student 123" (internal id).
14. **Wide-screen whitespace.** Detail forms are capped (max-w-2xl/3xl) and left-aligned while the content column is unbounded, so on large monitors most of the width is empty (staff Details tab, settings, messaging, account, readmit, new guardian/staff).
15. **Weak summary hierarchy on records.** The student and staff records open on an edit form rather than a read view or summary; key facts (class, status, dues, attendance %) are split across tabs. The only numeric summary blocks are the fee statement's six stat boxes and the attendance percentage.
16. **Inconsistent back navigation.** Detail pages use a "Back" link above the header, but /documents/incomplete has none (only reachable via a button on /documents) (`documents/incomplete/page.tsx`); /staff/contracts is reachable only from an Approvals tile and links back to Staff.
17. **Mixed error presentation.** Some refusals are toasts (document verify/reject, user actions, dues override, certificate reissue/void), others are inline alerts in the form or dialog (status changes, links, imports, announcements).
18. **No visual distinction for guardian/student logins in the shell.** Parents and students get the same staff-style console and sidebar; several "everyone" entries (My attendance, My leave, Academic structure, Calendar, My payslips) are shown to them though the pages are for staff (`lib/nav.ts`, capability `null` without a capacity).
19. **Mobile.** The sidebar becomes a drawer below 1024px and tables scroll horizontally inside their card; filter rows wrap to full-width fields, so list screens with five filters (students, guardians, users, announcements) push the table well below the fold on phones.
20. **Dark mode tokens exist but are unused** — a `.dark` palette is defined in `app/globals.css` with no toggle anywhere.

### 8.2 Web — daily operations and academics

#### Navigation and information architecture
- The sidebar is one flat list of about 38 entries with no grouping or section headings (`apps/web/lib/nav.ts`). Related areas sit apart: "Results", "Mark corrections" and "Result reports" are three separate top-level entries; "Staff attendance", "My attendance", "My leave" and "Staff leave" are four.
- Icons are reused across unrelated entries: `GraduationCapIcon` for Results, Promotion, Children's results and My results; `ClipboardPenLineIcon` for Marks and Mark corrections; `ChartColumnIcon` for Result reports and Finance reports (`apps/web/lib/nav.ts`).
- Staff attendance reaches its sub-screens (Device punches, Disputes) through two outline buttons in the header rather than tabs, while Attendance, Academic structure, Timetable and Transport use tab rows (`staff-attendance/staff-day-sheet.tsx`).
- The attendance "Reports" screen reuses the header title "Attendance", as does the daily summary, so three of the four tabs share the h1 "Attendance" (`attendance/reports/reports-screen.tsx`, `attendance/summary/summary-screen.tsx`). Transport routes and vehicles both use the h1 "Transport".
- Academic structure renders its page header in the layout, so its class detail page has a second heading (the class name as h2) below the area title and tabs (`academics/layout.tsx`, `academics/classes/[id]/class-detail.tsx`).

#### Inconsistent tab and toggle styles
- Route-link underline tabs, wrapping: `attendance/_lib/attendance-nav.tsx` (`flex-wrap`).
- Route-link underline tabs, no wrap and no scroll: `academics/_lib/academics-ui.tsx` (`flex gap-1`; four tabs may overflow at phone width).
- Shared `AreaTabs` with horizontal scroll: timetable and transport (`components/area-tabs.tsx`).
- In-page underline buttons: `results/reports/result-reports.tsx`.
- Segmented pill control: `attendance/reports/reports-screen.tsx`, `sections/[id]/diary/section-diary.tsx`.
- A row of small default/outline Buttons acting as tabs: `results/corrections/corrections-screen.tsx`.
- Pill toggle chips for "Your sections" filters: `attendance/register/register-screen.tsx`, `marks/marks-home.tsx`; the diary home uses outline buttons for the same idea (`diary/diary-home.tsx`).

#### Tables: inconsistent construction and density
- Two table systems coexist: the shared `DataTable` (pagination footer, sort headers, muted header text) and hand-built `Table`s. Hand-built ones differ in header styling (some `text-muted-foreground px-4`, some plain with `px-4` only on the first column) and border/card wrapping: `results/sheets/results-home.tsx`, `results/sheets/[id]/result-sheet.tsx`, `promotion/promotion-home.tsx`, `promotion/[id]/promotion-sheet.tsx`, `timetable/timetable-week.tsx`, `timetable/grid/timetable-grid.tsx` use `rounded-lg border` without `bg-card`, while others use `bg-card`.
- Several lists silently cap at 50 rows with no pagination: Marks home (with a footnote), Result sheets, Mark corrections (`marks/marks-home.tsx`, `results/sheets/results-home.tsx`, `results/corrections/corrections-screen.tsx`). Promotion home lists every section unpaginated.
- Route riders use ad-hoc "Previous"/"Next" buttons instead of the shared pagination footer (`transport/[id]/route-detail.tsx`).
- Row actions vary: "…" dropdown menus (leave, academics, versions, substitutions), inline buttons in the row (vehicles "Edit"/"Retire", disputes "Approve"/"Reject", corrections, marks grid "Excuse"/"Request correction"/"Withdraw correction", event duties "End duty", riders "End"), and text links ("View" on promotion home).
- Empty states are sometimes wrapped in a bordered card (`StateCard`) and sometimes not (`results/sheets/results-home.tsx`, `results/sheets/[id]/result-sheet.tsx`, `promotion/promotion-home.tsx`).

#### Grids that will be hard on small screens
- The result sheet is a matrix: Student + one column per subject + Total, Percent, Grade, Position, Attendance + a 256 px-minimum Remark textarea per row. With 8–10 subjects this is very wide; it only scrolls horizontally inside its container, with no sticky student column (`results/sheets/[id]/result-sheet.tsx`).
- The timetable editor puts two native selects and a text input in every weekday × period cell, each column at least 176 px; 6 days × 8 periods is 48 three-control cells (`timetable/sections/[id]/edit/timetable-editor.tsx`). The week view (≥144 px per day) and the principal's grid (≥128 px per period, one row per section) also rely on sideways scrolling (`timetable/timetable-week.tsx`, `timetable/grid/timetable-grid.tsx`).
- The promotion sheet has six columns, three of them form controls per row (decision select, two target selects side by side, reason input) (`promotion/[id]/promotion-sheet.tsx`).
- The student register row holds four 32 px status buttons, a time input, a note input, the family-told text and a menu; the keyboard hint is hidden on phones but the table is the same (`attendance/register/register-sheet.tsx`). The staff day sheet is similar.
- The month heat map is a fixed 7-column grid with 48 px-tall cells and 11 px letters (`attendance/_lib/month-heat-map.tsx`).
- The automated responsive check covers tablet width (768 px) only, asserting the page does not scroll sideways; wide tables are allowed to scroll inside themselves (`apps/web/e2e/responsive.spec.ts`). No phone-width check exists for these screens.

#### Hierarchy and grouping
- Detail pages put many actions in one header row: the result sheet can show up to six buttons (Save remarks, Submit for approval, Return, Approve, Print report cards, Publish) with primary and outline styles mixed and no grouping (`results/sheets/[id]/result-sheet.tsx`). The event detail header can show four or five (Report, Edit, Cancel event, Mark completed / Publish…) (`events/[id]/event-detail.tsx`).
- The event detail page stacks four large cards (details, duties with an inline add form, participation roster with a select per student, payments with an inline form and a table) on one long page with no in-page navigation (`events/[id]/event-detail.tsx` and siblings).
- Status and context are often a single line of small grey text joined by "·" (register "Recorded by … · amended by …", result sheet "Submitted … · Published … · Tests 20 %, exam 80 %, pass at 40 %", the alert phrase list "told 09:31 · late advice sent · corrected ×2") rather than labelled fields (`attendance/register/register-sheet.tsx`, `results/sheets/[id]/result-sheet.tsx`, `attendance/_lib/attendance-ui.tsx`).
- Counts on the register and staff sheet are plain inline text ("Present 20 · Absent 2 …") rather than summary tiles; result reports and the event report use tiles/cards for the same kind of figures (`attendance/register/register-sheet.tsx` vs `results/reports/result-reports.tsx`, `events/[id]/report/event-report.tsx`).

#### Form controls and dialogs
- Native browser controls appear next to styled components: raw `<input type="checkbox">` (marks grid Absent, leave type "Paid leave", ShowArchived, Show voided, Show ended, event sections, transport assign list), a raw `<input type="file">` styled with `file:` utilities in the diary dialog, and `NativeSelect` everywhere a select is needed (no searchable combobox, including staff pickers listing every active staff member) (`marks/[id]/marks-grid.tsx`, `leave/leave-screen.tsx`, `academics/_lib/academics-ui.tsx`, `timetable/substitutions/substitution-list.tsx`, `transport/[id]/route-detail.tsx`, `events/event-form.tsx`, `sections/[id]/diary/diary-entry-dialog.tsx`, `timetable/_lib/timetable-ui.tsx`).
- Reason capture is inconsistent: most confirmations use the shared `ConfirmWithReasonDialog` (with a character counter), but the promotion "Cancel sheet" and the dispute "Approve" dialogs build their own textarea without a counter (`promotion/[id]/promotion-sheet.tsx`, `staff-attendance/disputes/disputes-queue.tsx`). Minimum lengths vary (0, 3 or 10).
- Weighty one-click actions have no confirmation: approving a mark correction (publishes a revised result and tells the family), activating an academic year, withdrawing one's own attendance dispute, approving a result sheet (`results/corrections/corrections-screen.tsx`, `academics/years/academic-years.tsx`, `my-attendance/my-attendance.tsx`, `results/sheets/[id]/result-sheet.tsx`). Publish and Apply do confirm.
- "Cancel this request?" puts "Cancel" next to "Cancel the request" (`my-leave/my-leave.tsx`); promotion's cancel dialog uses "Keep the sheet" / "Cancel sheet" instead.
- The "Request leave" and "Record leave for someone" dialogs are near-duplicates with the same fields (`my-leave/my-leave.tsx`, `leave/leave-screen.tsx`).
- Errors surface three ways: red alerts on the page, red inline text, and error toasts (leave, disputes, corrections and duties use toasts; the register, marks grid and timetable editor use alerts).

#### Smaller inconsistencies
- Year and section pickers differ: `PlacementSelects` (three selects Year/Class/Section) in attendance and diary, a single grouped "Section" select in timetable and transport, and per-screen Term/Class/Subject selects in result reports (`students/_lib/placement.tsx`, `timetable/_lib/timetable-ui.tsx`, `results/reports/result-reports.tsx`).
- Only some reports offer CSV: attendance Discrepancies does, but attendance Absent, Late and Percentage do not (`attendance/reports/reports-screen.tsx`).
- The report-card setting reads "Show position in class" while the position printed is within the section (`academics/terms/terms-results.tsx`).
- Badge colours are not used to one meaning: "Approved" is secondary for leave but the dispute "Pending" is filled; "Published" is filled for both result sheets and events; red is used both for refusals and for informational flags such as "Own child" and "Fees owed" (`leave/_lib/leave-ui.tsx`, `staff-attendance/disputes/disputes-queue.tsx`, `results/sheets/results-home.tsx`, `promotion/[id]/promotion-sheet.tsx`).
- Promotion sheet has no not-found state configured, unlike the other detail pages (`promotion/[id]/promotion-sheet.tsx`).
- The printable report card is a separate server-rendered page with its own plain styles (system font, black borders), unrelated to the app's design tokens (`apps/api/src/modules/results/result-print.ts`, `apps/api/src/common/print-view.ts`).

### 8.3 Web — money, reports, family pages, sign-in, platform

**Consistency of building blocks**
1. Three separate tab-strip implementations: the shared `AreaTabs` (`apps/web/components/area-tabs.tsx`,
   scrolls horizontally, `overflow-x-auto`), a copy in `apps/web/app/(school)/fees/_lib/fees-ui.tsx`
   and another in `apps/web/app/(school)/reports/_lib/reports-ui.tsx` (both `flex-wrap`, so 10 Fees
   tabs wrap onto two lines on narrow screens). Payroll uses a fourth style, in-page `role=tab`
   buttons that are not routes (`payroll/payroll-screen.tsx`); the support session uses solid/outline
   buttons as tabs (`platform/(console)/support/[id]/support-session-views.tsx`); Cash handovers uses
   solid/outline buttons as a radio filter (`fees/handovers/handover-desk.tsx`) where every other list
   uses a "Status" select.
2. Status badges have no consistent colour meaning. The same idea is drawn differently per screen:
   "open/live" is solid `default` on charges, concessions, claims and campaigns but `outline` on
   payroll runs, advances and school "Trial"; "done" is `ghost` on charges/runs but `secondary` on
   payroll, expenses and invoices; red `destructive` is used for both "Suspended" and "Terminated"
   schools and for "Overdue" invoices. Expense badges use secondary/outline (`expenses/expense-list.tsx`);
   my-children claim badges use default/destructive/secondary (`my-children/my-children-fees.tsx`).
   Most "done" states (Settled, Voided, Waived, Paid…) are visually identical.
3. Checkboxes are drawn three ways: the shared `CheckboxField` (fee heads, campaigns, generate
   month), raw `<input type=checkbox>` with no styling (`fees/concessions/concession-queue.tsx`
   approve dialog, campaign class list, `fees/counter/fee-counter.tsx` children, `payroll/payroll-screen.tsx`
   grant dialog) and raw inputs with `accent-primary` (`reports/defaulters/defaulters-report.tsx`,
   `platform/(console)/schools/[id]/status-change.tsx`). Radios are raw inputs
   (`reports/defaulters/defaulters-report.tsx`).
4. Forms are built two ways: react-hook-form + `FormField` with inline field errors (fee heads,
   structures, charges, expenses, platform screens) and hand-rolled `useState` forms with one red
   line at the bottom for any error (`payroll/payroll-screen.tsx`, `payroll/[id]/run-detail.tsx`,
   `fees/counter/fee-counter.tsx`, `fees/claims/claim-queue.tsx` Decide card,
   `my-children/my-children-fees.tsx` slip form, `fees/payments/payment-list.tsx` refund/carry). The
   parent slip form shows its error as a red Alert box; the payroll dialogs as a plain red paragraph.
5. Date and month filters are plain `Input` elements with labels, sized `w-40` or `w-44` depending on
   the screen (`fees/charges/charge-list.tsx`, `fees/payments/payment-list.tsx`,
   `reports/_lib/reports-ui.tsx`), not part of the shared `list-filters` set.
6. Amount columns are right-aligned on fee screens but left-aligned on payroll runs, advances, plans,
   invoices and the school billing invoice table (`payroll/payroll-screen.tsx`,
   `platform/(console)/plans/plan-list.tsx`, `platform/(console)/invoices/invoice-list.tsx`,
   `platform/(console)/schools/[id]/school-billing.tsx`).
7. Three month formats are in use: "Apr 2026" (`formatMonth`, fees and reports), "October 2026"
   (`monthLabel`, payroll; `formatYearMonth`, platform billing) and a raw "2026-04" (support session
   charges, `support/[id]/support-session-views.tsx`).

**Raw values and labels**
8. Raw enum values reach the screen: handover shortfall resolution via `replaceAll('_',' ')`
   ("Shortfall written off", `fees/handovers/handover-desk.tsx`); payslip print view method
   (`apps/api/src/modules/payroll/payslip-print.ts`, "bank transfer"); and in the support session,
   student status, charge status, payment status and method, school status, "late counts as" and the
   statement basis are printed as stored (`support/[id]/support-session-views.tsx`). The audit view
   there shows action codes in monospace and "Record <type> <id>".
9. The "Issue a month" result lists skipped schools as "School <id>" rather than by name
   (`platform/(console)/invoices/invoice-list.tsx`).
10. The counter's guardian search results show only the guardian's full name — no phone, children
    or other cue to tell two guardians with the same name apart (`fees/counter/fee-counter.tsx`).

**Confirmation and feedback gaps**
11. Some consequential actions run on a single click with no confirmation: campaign "Charge now"
    (charges every targeted student, `fees/campaigns/campaign-list.tsx`), "Hand over" cash
    (`fees/handovers/handover-desk.tsx`), parent "Withdraw" slip (`my-children/my-children-fees.tsx`),
    payroll "Recompute" (`payroll/[id]/run-detail.tsx`) and support "Close access"
    (`support/support-session-list.tsx`, `support/[id]/support-session-views.tsx`).
12. The Finalise payroll dialog reuses confirm-with-reason with `minLength={0}`, so it shows a
    "Reason" box and a counter ("0 of 500 characters.") for an optional reason
    (`payroll/[id]/run-detail.tsx`).
13. The Defaulters report has no academic-year control: it silently uses the active year
    (`useDefaultYearId('')`, `reports/defaulters/defaulters-report.tsx`), while the other year reports
    have a year picker.
14. The Fees area page description, "What the school charges for, and how much each class pays.",
    sits over all ten tabs including the counter, payments, handovers and deposit slips
    (`fees/layout.tsx`).

**Printing and family-facing output**
15. Receipts and payslips are bare server HTML: system font, no school logo, address or contact,
    no signature or stamp line, no print button (relies on the browser's print command), no page
    size rules (`apps/api/src/modules/payments/receipt-print.ts`,
    `apps/api/src/modules/payroll/payslip-print.ts`, `apps/api/src/common/print-view.ts`).
16. Parents have no printable or downloadable receipt on the web: a receipt opens as an on-screen
    dialog only (`my-children/my-children-fees.tsx`, comment: "no print view"). The family report
    card likewise has no print or download action on screen (`my-results/_lib/my-results-ui.tsx`).
17. The parent "Children's fees" page stacks one card per child with no summary of the family total
    at the top, and the "Send a deposit slip" form expands inline inside each child's card
    (`my-children/my-children-fees.tsx`).

**Layout and density**
18. The Payroll run table renders a full payslip breakdown and day lists inside each row (`min-w-64`
    and `max-w-72` cells), so rows are tall and the table is wide (`payroll/[id]/run-detail.tsx`).
19. The financial statement is a 13-column table that relies on horizontal scrolling
    (`reports/financial-statement/financial-statement-report.tsx`).
20. `PageHeader` places its actions in a non-wrapping `flex` row (`components/app-shell.tsx`); the
    school detail header carries three outline buttons ("Open support access", "Issue principal
    login", "Change status") and the payroll run header a badge plus two buttons.
21. The deposit-slip review needs an extra-large screen for its side-by-side layout
    (`xl:grid-cols-…`); below that the review panel stacks under the whole list (up to 25 rows)
    and the page does not scroll to it when "Review" is pressed (`fees/claims/claim-queue.tsx`).
22. The sign-in frame carries no product or school identity at all — no logo, name or footer — for
    both school and platform sign-in (`apps/web/app/(auth)/layout.tsx`).
23. Finance reports always show all eight tabs; there is no per-tab gating (unlike Fees), and the
    whole area depends on `finance.report.view` (`reports/_lib/reports-ui.tsx`).
24. Report empty states are inconsistent: most grouped tables keep the header and Total footer with
    a centred muted sentence inside (`reports/_lib/reports-ui.tsx`), the financial statement shows a
    separate empty card with no description ("Nothing in this window"), and an incomplete date range
    shows a bare red line "Choose both dates." (`reports/financial-statement/financial-statement-report.tsx`).

### 8.4 Android app

1. **No icons anywhere.** Tab bar icons are switched off (`src/app/(tabs)/_layout.tsx`, `tabBarIconStyle: { display: 'none' }`); ListRow has no leading icon or chevron (`src/ui/ListRow.tsx`); no icon library is imported in any screen. Tappable and non-tappable rows look the same apart from the press highlight (e.g. Account "Email" row is inert but styled like the others, `src/app/(tabs)/account/index.tsx`).
2. **No brand assets.** No app icon in `app.config.ts`; the splash image is a transparent placeholder on white; `assets/` holds only `splash-icon.png`. No school logo appears in the app.
3. **Light mode only**, one accent colour; status colours live in `theme.ts`. The Inbox urgent badge and edge reuse the attendance "absent" red (`src/inbox/InboxScreen.tsx`).
4. **Warning tone is barely distinct.** Banner "warning" only swaps the border to the ring blue `#5787CE` on the same grey fill (`src/ui/Banner.tsx`). Meanwhile many plain warnings (duplicate slip, own-child note, missing marks) are rendered in destructive red text (`src/approvals/ApprovalsScreen.tsx`, `src/results/ResultSheetScreen.tsx`), the same as errors.
5. **Feedback is plain text.** Success and failure messages appear as unstyled text lines at the top of the screen or in sheet footers (`approvals.message`, `event.message`, `myLeave.message`, `sheet.message`), not dismissible and not visually separated. No toasts or snackbars exist.
6. **Two confirmation patterns.** Native `Alert.alert` dialogs (sign out, discard, forget me, attach photo) alongside in-app bottom sheets (ReasonSheet, confirm send) — e.g. `src/app/(tabs)/account/index.tsx` vs `src/announce/ComposeScreen.tsx`.
7. **Inconsistent section headings.** Sheet titles are 12-pt uppercase grey captions (`src/ui/Sheet.tsx`); Fees, Payslips and Event screens add 18-pt bold Text headings (`src/fees/FeesScreen.tsx`, `src/payslips/MyPayslips.tsx`, `src/events/EventScreens.tsx`); My leave uses 14-pt grey headings (`src/leave/MyLeave.tsx`); family Diary/Remarks put the child's name as the page title and "Diary"/"Remarks" as a body heading (`src/family/FamilyScreens.tsx`).
8. **Hard-coded values outside the token scale**: `paddingTop: 8` (`src/classes/MyClassesScreen.tsx`, `src/marks/MarksHomeScreen.tsx`); OfflineNotice radius 6 vs token 10 (`src/ui/states.tsx`); StatusChip letter `fontSize: 18` (`src/ui/StatusChip.tsx`); AttendanceMonth mini chip 24×24 radius 6, dots 14 (`src/ui/AttendanceMonth.tsx`); inbox body `lineHeight: 22` only there (`src/inbox/InboxItemScreen.tsx`); ListRow text gap 2.
9. **Information packed into "·"-joined strings.** Many rows carry three or four facts in one grey detail line (e.g. Today summary "A: 28 P · 2 A · 1 L · 0 O · 1 partly · 2 not recorded" as plain text, `src/today/today-model.ts`; result row "74.50 % · B · 3 / 30 · fail · 1 missing", `src/results/results.ts`). There are no charts, progress bars or stat tiles anywhere, including attendance percentages and fee totals.
10. **Raw ISO dates leak in two places**: the register date link shows "Today, 2026-10-22" (`src/attendance/RegisterScreen.tsx`) and the term picker shows "2026-04-01 to 2026-09-30" (`src/results/SheetPickerScreen.tsx`); elsewhere dates use "22 Oct 2026". Payslip method shows lower-case raw values like "bank transfer" (`src/payslips/my-payslips.ts`).
11. **Typed dates and times.** Assign cover asks for "From (YYYY-MM-DD)" / "Until (YYYY-MM-DD)" text fields (`src/today/CoverSheet.tsx`), and late arrival is typed "HH:MM" (`src/attendance/RegisterScreen.tsx`, `AmendMarkSheet.tsx`); other screens pick dates from a 30-day list (`src/ui/DateSheet.tsx`). There is no date or time picker widget.
12. **SegmentedPicker stretched to long lists**: 15 "Due on" pills (`src/diary/DiaryComposeScreen.tsx`), up to 50 class pills (`src/announce/ComposeScreen.tsx`), 12 expense categories, a full week of day pills, and one picker per student on the event roster labelled with the student's name (`src/events/EventScreens.tsx`).
13. **Navigation controls are text buttons**: MonthHeader "Previous"/"Next", Paging "Previous"/"Next 25", results "Older year"/"Newer year" — all full-width-ish secondary buttons, no arrows (`src/ui/MonthHeader.tsx`, `src/ui/Paging.tsx`, `src/family/FamilyResults.tsx`).
14. **Pushed screens have an empty native header** (back arrow only, `headerTitle: ''`) and then a second in-body title, so the top of each pushed screen spends two bands of space (`src/ui/theme.ts`, `src/ui/Screen.tsx`).
15. **Parent and student Home is nearly empty**: only name, school and "as of" (all cards are staff-only or expense-only) (`src/app/(tabs)/home/index.tsx`). The parent's real home is the Children tab.
16. **Children card is long**: each child card stacks seven plain navigation rows (Diary, Remarks, Results, Timetable, Events, Transport, Fees) under the attendance block; with several children the screen becomes a long uniform list (`src/family/ChildrenScreen.tsx`). The student's My school page is a plain list of seven rows (`src/family/StudentIndexScreen.tsx`).
17. **Empty and offline states are text only**, centred, with long sentences; no illustrations (`src/ui/states.tsx`). "Needs a connection" empty states replace whole screens for online-only features.
18. **Approvals for default office staff**: office staff hold "document verify" by default, but the Approvals tab appears only for the four money/leave keys, so the Documents queue is not reachable on the phone for a default office clerk (`src/auth/tabs.ts` vs `packages/shared/src/capabilities.ts`). Each queue shows at most 10 rows, the rest "on the web console".
19. **Report card is a flex-row table** with fixed column widths (Marks 96, Grade 48) and a text-only Share (`src/results/ReportCardView.tsx`); receipts and payslips are likewise two-column text rows shared as plain text.
20. **Diagnostics** shows raw monospace log lines to end users (`src/app/(tabs)/account/diagnostics.tsx`).
21. Some files have long single-line JSX (e.g. `src/approvals/ApprovalsScreen.tsx`, `src/fees/FeesScreen.tsx`) while others are fully wrapped; styling is per-file `StyleSheet.create` with repeated local `caption`/`body`/`error`/`note` styles instead of shared text styles.

---

## 9. Must-keep and must-avoid

### Must keep
- **The principal's phone app is an approvals inbox**: the things waiting for them, decided in one tap. It is **not a shrunken web admin**.
- **"If it needs a keyboard, it belongs on the web."** These are web-only:
  - admissions, settings, salary structures and timetables;
  - the marks grid at scale, result-sheet setup, report-card printing and certificates;
  - long announcements and reports.
- **The register marks exceptions only**: pre-filled Present, one tap cycles the status, done in under a minute.
- **Colour is never the only signal.** Every status carries a word or letter (P / A / L / O). Keep the meaning of present, absent, late and on leave consistent everywhere, and keep **one accent colour**.
- **Every state is designed:**
  - loading;
  - empty, with its first action;
  - error, saying what went wrong and how to fix it;
  - **offline / "as of 09:32"** and "saved on device";
  - no-permission;
  - the realistic **800-row list**, not five rows.
- **A deposit slip is a claim, not a payment.** Never style an unverified slip as paid, and keep "waiting for the office" visibly different from "verified".
- **Delivered is never "read".** Show delivery counts, never read receipts.
- **A school-wide notice reaches a parent with three children once**, and per-child items are labelled with the child.
- **The student's own login never shows money.**
- **Separation of duties is visible.** You cannot verify your own slip, approve your own expense or approve your own result sheet; the UI says who must.
- **Reason dialogs** for every reversal, void, rejection and amendment. There is no Delete.
- **One component per job**: one table, one card, one date picker, one tab style.
- **Existing copy style**: plain verbs ("Save register", "Verify Rs 3,500", "Arrange cover", "Same family again"). Restyle it, do not make it cute.
- **Formats** from section 7: Rs, whole rupees, "22 Oct 2026", 24-hour time, "Class 6 A", "2026-27".

### Must avoid
- **The owner's explicit dislike:** the "default AI design" look:
  - gradient washes and gradient buttons;
  - glassmorphism;
  - generic SaaS dashboard templates;
  - big decorative stat cards.
- Also avoid (project design rules):
  - 3D or cartoon icons and childish school clip art (pencils, apples, smiling cartoon kids);
  - decorative illustration;
  - excessive or decorative animation;
  - heavy shadows;
  - more than one accent colour;
  - oversized components;
  - **"dashboards of numbers nobody acts on"**.
- Designs that assume the parent has the app or a fast connection.
- Images or heavy assets in mobile lists; anything that loads before a tap.
- Web fonts or assets from a CDN at runtime; third-party embeds.
- Right-to-left layouts or a language switch.
- Showing CNIC or B-Form numbers anywhere in lists, cards or URLs.
- A Delete button or a trash-can icon.

---

## 10. Open questions for the owner

1. **What does "ASMS" stand for**, and is "ASMS" the final product name? Is `pk.asms.app` the final Android package?
2. **Logo:** is there a logo or wordmark, or should each direction propose one?
3. **Brand colour:** the product is **blue `#1D5AB0`** and the sales documents are **teal `#0F5C63`**. Is either one the brand, or are the directions free to propose a new one?
4. **Fonts:** the documents use Archivo, Source Serif 4 and IBM Plex Mono, and the product uses Geist. Should the product move to the documents' typefaces, or are directions free? Any licensing budget for a paid font?
5. **Per-school branding:** should a school's own **logo, crest or colour** appear on the web, the app, sign-in and printed receipts, report cards and certificates? There is no field for it today. And how should one shared app look before the user has picked a school?
6. **Competitors:** which school systems do Pakistani schools use today that we compete with? Do we have screenshots? What do we want to look better than?
7. **References:** which apps or sites do you like the look of? Banking apps, HBL, Meezan, JazzCash, Careem, Daraz, Notion, Linear, Stripe? What should it feel closest to?
8. **Dark mode:** wanted at all, for web, the app, or neither?
9. **Charts:** should reports and home pages get charts (attendance trend, collection by day, results distribution), or stay tables-first? There is no chart palette today.
10. **Number format:** keep Western grouping (Rs 1,250,000) or switch to **lakh grouping** (Rs 12,50,000), which many Pakistani users read more naturally?
11. **Minimum devices:** the lowest Android version, RAM and screen size to support? Office PC screen resolution (1366 × 768?) and browser?
12. **Parent connectivity mix:** roughly what share of parents use WhatsApp, smartphone with data, or keypad phone? This decides how much the parent app matters versus printed and WhatsApp output.
13. **Print branding:** should receipts and report cards carry the school's address, phone, logo, a signature or stamp line, and a colour accent, or stay strictly black and white?
14. **Marketing site and onboarding:** is a public website, pricing page or school sign-up wanted in this design round? (None exists; schools are set up by the provider.)
15. **Platform console:** should it share the school console's look, or have its own "provider" look?
16. **Icons:** keep lucide line icons, or is a custom icon set in scope? Should the mobile tab bar get icons? (It has none today.)
17. **Earlier exploration:** two rough directions ("Register", ruled and dense; "Desk", work queue with split panes) were sketched on 17 Oct and not chosen. Share them with the designer as a starting point, or keep the four directions independent?
18. **Deliverable format:** Figma file with a component library and tokens? How many screens per direction, and with mobile + web + print in each?
19. **Timeline and budget** for the four directions and the final chosen system.

---

## Appendix — files you can share

**Screenshots of the product: none exist** in the repository. Our team can capture them from the running development system (web console at desktop and tablet widths, and the Android app on an emulator) before sending this brief.

Image files that do exist, neither of which is a UI screenshot:
- `apps/mobile/assets/splash-icon.png`: a transparent placeholder splash image.
- `apps/mobile/maestro/assets/deposit-slip.png`: a test photo of a bank deposit slip used by automated tests (useful to see what parents upload).

Documents that show the current visual language of the **client-facing material** (HTML; open in a browser):
- `docs/asms-school-presentation.html`: the sales and presentation deck. Teal palette, Archivo / Source Serif 4 / IBM Plex Mono.
- `docs/asms-system-design.html`: the client-facing system design, including a principal phone mock ("Waiting for you").
- `docs/announcements-concept.html`: the announcements concept. Slides 01, 02, 07 and 08 are partly out of date; use it for the audience picker and the announcement fields.
