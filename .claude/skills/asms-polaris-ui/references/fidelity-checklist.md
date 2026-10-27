# Fidelity check: do this before calling any screen done

1. Seed the realistic sample data from DESIGN-BRIEF §5. Do not judge a screen with "Test User 1".
2. Take a Playwright screenshot at **1440×900** and at **1280×800**. For the app, use a 360×800 and a 412×915 emulator screenshot.
3. Put it **side by side** with the matching file in `mockups/` (or with the approved new mockup). Compare at 100% zoom.
4. Go through the list and fix every "no":
   - [ ] Top bar: 56px, #1A1A1A, search centred, max 600px, ⌘K hint.
   - [ ] Canvas #F1F1F1; the content frame has a 12px top-left radius; the sidebar is #EBEBEB at 240px.
   - [ ] Nav items are 28px tall, 13px/550, and the active one is a white pill at 650.
   - [ ] Cards: white, 12px radius, card shadow, 16px padding, 16px gaps.
   - [ ] Type: Inter (self-hosted). Sizes are only 12/13/14/16/20; weights only 450/550/650/700.
   - [ ] Exactly one primary (near-black, bevelled) button per view.
   - [ ] Badges: pill, light background, dark text, a glyph plus a word.
   - [ ] Table header #F7F7F7 at 12px/550, and the row height matches the mockup.
   - [ ] Numbers use tabular figures and amounts are right-aligned.
   - [ ] No hard-coded colours (grep the diff for `#` in components).
   - [ ] Contrast is at least 4.5:1, there is a visible focus ring, and status is never shown by colour alone.
   - [ ] The screen does not feel crowded. If it does, move items behind tabs, "View all" or a Sheet. Never shrink the text.
5. Attach both images (yours and the mockup) to the report you send the owner.
