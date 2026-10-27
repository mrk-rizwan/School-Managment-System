# Android app (Expo / React Native): the approved look

The source of truth is `mockups/parent-app.png` / `.html`. The owner approved it as "perfect". Apply the same language to every role: Polaris colours, white cards with a 16px radius on #F1F1F1, a near-black primary button, light badges, and generous spacing.

## Frame

- **Header** (not a native header, drawn by the screen):
  - a 36px school avatar tile (initials on a colour);
  - the school name (16sp/650) with ⌄ to switch child or school;
  - a subtitle (e.g. "Asghar Raza · parent of 2");
  - search and bell icons on the right.
  A pushed screen keeps the brief's rule: back arrow only, with the title drawn in the body.
- **Filter chips row:** white chips with a 1px border: `Today`, `Both children ⌄`, and so on. Use it on list and home screens.
- **Cards:**
  - white, 16px radius, 1px #E3E3E3 border plus a very light shadow, 16px padding, 12px between cards;
  - the card title 16sp/650 with a badge on the right (e.g. `Overdue`);
  - the big amount 26sp/700.
- **Buttons:**
  - primary is #303030, 48dp tall (tap target), 12px radius, white 16sp/650 (e.g. "Pay Rs 17,740");
  - secondary is white with a border, and an icon is allowed ("Upload slip");
  - primary actions sit in a pinned footer when a screen is long (brief rule).
- **Child/student card:**
  - avatar initials (a pastel circle), name 16sp/650, class in secondary text;
  - a badge row (`Present` + "in at 08:04");
  - then a 3-column fact row split by thin dividers (Attendance 94% · Diary 2 new · Last result 78% · A).
- **Bottom tab bar:**
  - **icon + label (owner-approved change** from the brief's labels-only rule), using lucide icons at 24px;
  - active is #303030 with a filled icon, inactive is #8A8A8A;
  - a badge count on the icon (e.g. Fees 1);
  - the bar is 64dp tall with a top border of #E3E3E3.
  The brief's `composeTabs(me)` logic, the fixed order and "More" in slot 5 stay as they are.

## Home per role (same building blocks)

| Role | Home content, top to bottom |
|---|---|
| **Parent** | The approved mockup: fee due card (Pay / Upload slip) → a card per child → notices and date sheet |
| **Principal** | A to-do card (approvals by type with counts; a tap goes to Approvals) → a "Today" card (present 352/384, registers 14/16, staff absent 2) → a "Money" card (collected today, owed this month) → Coming up |
| **Teacher** | A "Your day" card (periods with class, room and time; register status per class with "Mark register" as the primary) → Diary / marks to do → Notices |
| **Office staff** | Today (registers, absent) → Fees today → Inbox |
| **Student** | Today's timetable → Homework → Results → Notices |

## Key screens

- **Approvals (principal):**
  - a filter-chip row by type;
  - each item is a card with who, what and amount, plus a badge (`Possible duplicate`);
  - a tap opens a bottom ModalSheet with the evidence: the slip opens on tap ("Show photo · 95 KB", per the brief);
  - a pinned footer holds **Reject** (secondary) and **Approve** (primary), and a reject asks for a reason.
- **Register (teacher):**
  - a list of students, each with a P/A/L/O segmented control, all defaulting to Present (exceptions only, under one minute);
  - a pinned footer with "Save register · 31 present";
  - an offline state line ("Saved on device → Sending → Saved on server at 09:32").
- **Fees (parent):** a dues card, then a payment history list, then a receipt screen (native, shared as text, FLAG_SECURE).

## Keep from the brief

- Minimum 360dp width.
- 48dp tap targets.
- Body text at least 16sp.
- No images in lists.
- No prefetch or polling.
- Platform transitions only.
- Offline variants for every ★ screen.
- FLAG_SECURE where a child's name or money shows.
- Light theme only.
