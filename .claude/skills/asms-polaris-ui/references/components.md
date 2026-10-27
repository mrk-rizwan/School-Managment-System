# Components: one of each, in the Polaris look

Restyle the **existing** shadcn ("base-nova") / Base UI primitives. Where a primitive is missing (tabs, sheet, combobox, date picker, switch, styled checkbox/radio), build it **once** in `components/ui/`, on Base UI. Icons are lucide-react: 20px in the nav and page headers, 16px inline, stroke width 1.75, coloured `--color-icon`.

| Primitive | Polaris look (see the mockup) | Notes |
|---|---|---|
| **App frame** | Top bar #1A1A1A, 56px: ASMS logo and name on the left; centred search (max 600px, #303030 field, ⌘K/Ctrl K hint); bell and user menu on the right. Below it, the grey canvas with a 12px top-left radius. | Replaces today's header (name plus Sign out). Sign out moves into the user menu. The school name sits in the user/school chip (`home.png`). |
| **Sidebar** | #EBEBEB, 240px. Items 28px tall, 13px/550, 20px icon. Active item is a white pill (#FAFAFA) at 650. Counts sit in a grey pill on the right. Group headings are 12px/550 secondary and can collapse (chevron). Sub-items are indented 36px and only shown under the active parent. | Settings is pinned at the bottom. Hidden items stay hidden (brief rule). |
| **Page header** | Optional back arrow (icon button), then title 20px/650, then status badges inline; actions on the right: secondary buttons, "More actions ⌄", one primary. | Replaces "H1 + description". The one-line description becomes optional secondary text under the title. |
| **Card** | White, 12px radius, `--shadow-card`, 16px padding. Header row: title 13–14px/650 with an optional link or action on the right. Sections inside are split by a 1px #EBEBEB divider. | The only card style. |
| **Metric strip** | Inside a card: up to 4 metrics. The label is 13px with a **dotted underline** (it opens a definition popover); the value is 16px/650 with a small change arrow (green up, red down, plus text). The selected metric has a #F1F1F1 tile and drives the chart below. | `home.png`. |
| **Chart** | Area line `--color-viz-primary` with a 10% fill, comparison as a dotted `--color-viz-compare` line, grid #EBEBEB, a legend chip at the bottom right. | Self-hosted chart code only (CSP): a small SVG component or a bundled library. |
| **To-do chips** | A row of white bordered buttons, each with an icon and "12 fee slips to verify". Each opens a filtered list. When nothing is pending: a divider with "✓ All caught up". | `home.png`. |
| **Index table (DataTable)** | Card containing: tab row (All / saved views + "+"), search field + filter pills ("Class is 9 ×", "Fee status ⌄", "Add filter +", "Clear all"), header row on #F7F7F7 at 12px/550, rows 40–44px, checkbox column, hover #F7F7F7. With rows selected, the header shows "3 selected" and a **floating bulk-action bar** sits at the bottom centre. Pagination footer per the brief ("Showing 1–25 of 438"). | `students.png`. Keeps TanStack plus server pagination. Wide tables scroll inside the card. |
| **Badge** | A pill 20px tall, 12px/550, light background with dark text, plus a small status glyph (○ ◐ ●): Paid = neutral, Unpaid = caution, Partially paid = warning, Overdue = critical, Present = success, Absent = critical, Late = warning, On leave = neutral. | Never colour alone: always a word or letter. |
| **Button** | Secondary: white with `--shadow-button`, 8px radius, 28–32px tall, 13px/550. Primary: #303030 with `--shadow-button-primary` and the subtle top gradient. Plain/link: `--color-text-link`. Critical: red fill for confirms that end or void something. | **One primary per view.** Split/menu button: "Collect fee ⌄" (`fee-collect.png`). |
| **Menu / popover** | White, 12px radius, `--shadow-popover`, items 32px, 13px. Destructive items in red. | `fee-collect.png` shows the open menu. |
| **Banner** | Polaris banner: coloured title strip with an icon (info / success / warning / critical), white body, optional actions, dismiss ×. | Used for the brief's persistent notices (support session, suspended, default password) and for success states (`fee-collect-done.png`). |
| **Contextual save bar** | When a form or register has unsaved edits, the top bar is replaced by a dark bar: "Unsaved changes" plus "Discard" (secondary) and "Save" (primary). | `attendance.png`. Use it for every editable page instead of bottom save buttons. |
| **Form fields** | Label 13px/550 above; input 32–36px tall, #FDFDFD, 1px #8A8A8A border, 8px radius; focus ring #005BD3 2px; hint 12px secondary below; error 12px critical with an icon. | react-hook-form + zod are unchanged. Native selects get the same box. |
| **Sheet / modal** | Modal: white, 12px radius, `--shadow-modal`, header with title and ×, footer with buttons on the right. Sheet: a right side panel, 420–480px wide, for record previews and reason dialogs. | The confirm-with-reason dialog uses this. |
| **Timeline** | On detail pages: a note box at the top ("Leave a note…"), then dated events with a small dot and the time on the right. | `student.png`. Use it for audit-style history on any record. |
| **Empty / loading / error** | Empty: a centred illustration-free card with a title, one line and one action. Loading: skeleton bars inside the same card. Error: a critical banner with "Try again". | One component each. |
| **Toast** | A dark #303030 toast at the bottom centre, white text, 13px. | Replaces Sonner's top-right position. Keep Sonner and style it. |

## Do / don't

- **Do** keep tables inside cards; keep 16px between cards; put secondary information in the right sidebar on detail pages.
- **Do** use tabs for areas with sub-pages (Fees, Attendance, Timetable…), styled like the index tabs.
- **Don't** add coloured backgrounds to cards or sections, use gradients, put big numbers in coloured tiles, or use more than one primary button.
- **Don't** add icons to every table cell. Icons belong in the nav, page headers, to-do chips and activity rows.
