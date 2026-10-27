---
name: asms-polaris-ui
description: The approved ASMS visual design, in the Shopify-admin (Polaris) visual language, for the web school console, the web platform console and the Android app. Use it for ANY UI work in ASMS: building or restyling a screen, adding a component, designing a screen that has no mockup yet, or reviewing UI. It holds the tokens, component rules, the screen map for every module, the platform console, the mobile app, and the approved mockups to match pixel for pixel.
---

# ASMS UI: the Polaris (Shopify admin) look

The owner, the CEO and the senior developer chose this design on 2026-10-26 after reviewing six rounds. Their verdict was: "perfect, no crowding". Your job is to **build it exactly**, not to reinterpret it.

## The approved mockups (source of truth)

`mockups/` holds the approved screens as HTML and PNG. Open the HTML in a browser to inspect exact spacing.

| Mockup | What it defines |
|---|---|
| `home.html` / `.png` | App frame (dark top bar, grey nav, white cards), home patterns: metric strip with chart, to-do chips, "All caught up", activity card |
| `students.html` | Index table: tabs, search and filters, filter pills, checkboxes, bulk-action bar, badges |
| `student.html` | Detail page: header with back arrow, badges and actions; main column plus right sidebar of cards; timeline with a note box |
| `fee-collect.html` / `fee-collect-done.html` | Form/transaction page: line items with checkboxes, payment summary, "Collect fee ⌄" menu, success banner |
| `attendance.html` | Editable table plus contextual save bar ("Unsaved changes · Discard · Save") |
| `parent-app.html` | Android app: header, chips, cards, primary/secondary buttons, bottom tab bar |
| `asms-polaris.css` | **All token values**, copied from Polaris 13.9.5 (light) |
| `ref-shopify-*.png/jpg` | The real Shopify screens the owner picked |

The mockups use Google Fonts. That is only for the mockup. Production must follow the CSP rules below.

## Non-negotiable rules

1. **Match the mockups.** For every screen you build, take a screenshot at 1280 and 1440 wide (Playwright) and put it beside the matching mockup PNG. Fix differences in spacing, font size, weight, radius, shadow, border colour and density. Do at least two passes. Do not say a screen is done until it matches. See `references/fidelity-checklist.md`.
2. **Tokens only.** Every colour, size, radius and shadow comes from the token set in `references/tokens.md`, mapped into Tailwind 4 `@theme` in `globals.css` for the web, and into `src/ui/theme.ts` for the app. No hard-coded hex values in components.
3. **One of each primitive.** One card, one table (DataTable), one badge, one button set, one date picker, one sheet. A second style of anything is a defect. Restyle the existing shadcn/Base UI primitives to the Polaris look. Do not add a second library. See `references/components.md`.
4. **Calm density.** Shopify's density is the target:
   - 13–14px UI text;
   - white cards on #F1F1F1;
   - colour only for status badges and charts;
   - one near-black primary button per view.
   If a screen feels crowded, use progressive disclosure: tabs, a "View all" link, a sheet, or a collapsed section. Never shrink text below the brief's minimums.
5. **Keep all ASMS product rules from DESIGN-BRIEF.md:**
   - CSP: self-hosted fonts only, no remote images or scripts;
   - CNIC/B-Form never shown;
   - no Delete; every reversal is a verb with a reason;
   - hidden, not greyed, when out of scope;
   - WCAG 2.2 AA, never colour alone;
   - pagination at most 50;
   - English only;
   - the offline states on Android;
   - FLAG_SECURE screens;
   - print pages stay scriptless, A4 and black-and-white (the Polaris look does not apply to print).
   **Formats:** use the formatters ASMS already has (money, dates, 24-hour time). The mockups' number and time formatting is illustrative, not a design decision.
6. **No Shopify branding.** Use the ASMS logo and name only. Never Shopify's logo, name, green bag or the word "Polaris" in the UI.
7. **New screens need a mockup first.** If a screen has no mockup, design it as a static HTML mockup in the same `mockups/` style first, using the patterns in `references/screens-web.md`, `platform-console.md` and `mobile-app.md`. Show it to the owner and build it only after approval. Design the first screen of each new pattern; later screens that reuse an approved pattern can go straight to build.

## Workflow for a build session

1. Read `references/tokens.md` and `references/components.md` once.
2. **Phase 1, foundation:**
   - tokens in `globals.css` (`@theme`);
   - self-host Inter (OFL) via `next/font/local`;
   - restyle the primitives;
   - the new app frame: dark top bar with centred search, a grouped grey sidebar, banners, the page header pattern;
   - the contextual save bar.
   Screenshot the empty shell against `home.png`.
3. **Phase 2:** the screens that have mockups: home (principal), students, student record, fee collection plus receipt, attendance register.
4. **Phase 3:** every other school-console module, using the pattern map in `references/screens-web.md`. Get mockups approved for new patterns.
5. **Phase 4:** the platform console (`references/platform-console.md`). Mockup the Schools list and School detail first.
6. **Phase 5:** the Android app (`references/mobile-app.md`). Start with the theme, the tab bar and Home for each role.
7. After each phase: run tests, run the screenshot comparison, and give the owner a short report with the screenshots.

## Reference files

- `references/tokens.md`: web `@theme` block and React Native theme, with exact values.
- `references/components.md`: every primitive, its Polaris look, states and do/don't.
- `references/screens-web.md`: the school console sidebar regrouping, page patterns, the **expanded role-aware Home** and a pattern for every module.
- `references/platform-console.md`: the provider console design.
- `references/mobile-app.md`: the Android app design (Expo / React Native).
- `references/fidelity-checklist.md`: the side-by-side check.
