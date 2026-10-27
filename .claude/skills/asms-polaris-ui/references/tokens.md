# Tokens (exact values)

Source: `mockups/asms-polaris.css`, copied from Polaris 13.9.5 (light theme). If anything here disagrees with that file, **that file wins**.

## Web: Tailwind 4 `@theme` (in `globals.css`)

Map the existing shadcn variable names (`--background`, `--card`, `--primary`, …) to these values, so every existing primitive picks up the new look without a second set.

```css
@theme {
  /* surfaces */
  --color-frame: #1A1A1A;            /* top bar */
  --color-canvas: #F1F1F1;           /* page background */
  --color-nav: #EBEBEB;              /* sidebar background */
  --color-nav-hover: #F1F1F1;
  --color-nav-selected: #FAFAFA;     /* active nav pill */
  --color-surface: #FFFFFF;          /* cards */
  --color-surface-hover: #F7F7F7;
  --color-surface-active: #F3F3F3;
  --color-surface-secondary: #F7F7F7;/* table header, inset areas */
  --color-surface-inverse: #303030;  /* search box on the top bar */
  --color-fill-tertiary: #E3E3E3;

  /* text, icon, border */
  --color-text: #303030;
  --color-text-secondary: #616161;
  --color-text-disabled: #B5B5B5;
  --color-text-link: #005BD3;
  --color-text-inverse: #E3E3E3;
  --color-icon: #4A4A4A;
  --color-icon-secondary: #8A8A8A;
  --color-border: #E3E3E3;
  --color-border-secondary: #EBEBEB;
  --color-border-tertiary: #CCCCCC;
  --color-border-focus: #005BD3;
  --color-input-bg: #FDFDFD;
  --color-input-border: #8A8A8A;

  /* primary button = near-black, not a brand colour */
  --color-primary: #303030;
  --color-primary-hover: #1A1A1A;
  --color-primary-foreground: #FFFFFF;

  /* status (badge background / text) */
  --color-success-bg: #AFFEBF;  --color-success-text: #014B40;  --color-success-fill: #047B5D;
  --color-info-bg: #D5EBFF;     --color-info-text: #003A5A;     --color-info-surface: #EAF4FF;
  --color-caution-bg: #FFEB78;  --color-caution-text: #4F4700;
  --color-warning-bg: #FFD6A4;  --color-warning-text: #5E4200;  --color-warning-surface: #FFF1E3;
  --color-critical-bg: #FED1D7; --color-critical-text: #8E0B21; --color-critical-fill: #C70A24; --color-critical-surface: #FEE8EB;
  --color-neutral-bg: #E3E3E3;  --color-neutral-text: #303030;

  /* charts */
  --color-viz-primary: #4BB4E8;
  --color-viz-primary-fill: rgb(75 180 232 / 0.10);
  --color-viz-compare: #A6D9F3;   /* dotted comparison line */
  --color-viz-grid: #EBEBEB;

  /* type: Inter, self-hosted through next/font/local (OFL licence); no Google Fonts at runtime (CSP) */
  --font-sans: var(--font-inter), -apple-system, "Segoe UI", Roboto, sans-serif;
  --text-xs: 12px;    /* captions, badges, counts */
  --text-sm: 13px;    /* default UI text (Polaris body) */
  --text-base: 14px;  /* form inputs, long text; minimum for body copy per the brief */
  --text-lg: 16px;
  --text-xl: 20px;    /* page titles (650) */
  /* weights: regular 450, medium 550, semibold 650, bold 700 */

  /* radius */
  --radius-sm: 4px;  --radius-md: 8px;  --radius-lg: 12px;  --radius-full: 9999px;

  /* shadows */
  --shadow-card: 0 1px 0 0 rgb(26 26 26 / .07), 0 0 0 1px rgb(0 0 0 / .08);  /* white card on grey */
  --shadow-popover: 0 8px 16px -4px rgb(26 26 26 / .22);
  --shadow-modal: 0 12px 20px -8px rgb(26 26 26 / .24);
  --shadow-button: 0 -1px 0 0 #b5b5b5 inset, 0 0 0 1px rgb(0 0 0 / .1) inset, 0 .5px 0 1.5px #FFF inset;
  --shadow-button-primary: 0 -1px 0 1px rgb(0 0 0 / .8) inset, 0 0 0 1px #303030 inset, 0 .5px 0 1.5px rgb(255 255 255 / .25) inset;
}
```

**About the 13px default:** Polaris UI text is 13px. The brief says "do not go below 14px body text". Use **14px for paragraphs, form fields and table cells that hold sentences**, and 13px for labels, nav and table cells that hold short values. Check with the owner if any 13px screen reads too small on a 1366×768 office laptop.

**Space:** 4px grid: 2, 4, 6, 8, 12, 16, 20, 24, 32. Card padding is 16px. The gap between cards is 16px. Page max width is about 1000px for detail and form pages, and full width for index tables.

**Layout:** top bar 56px; sidebar 240px; the content frame has a 12px top-left radius against the dark top bar (see `home.png`).

## Android: React Native `src/ui/theme.ts`

Same palette, with the existing scales kept.

```ts
export const color = {
  canvas: '#F1F1F1', surface: '#FFFFFF', surfaceSecondary: '#F7F7F7',
  text: '#303030', textSecondary: '#616161', textDisabled: '#B5B5B5', link: '#005BD3',
  border: '#E3E3E3', borderStrong: '#CCCCCC', icon: '#4A4A4A', iconSecondary: '#8A8A8A',
  primary: '#303030', primaryPressed: '#1A1A1A', onPrimary: '#FFFFFF',
  successBg: '#AFFEBF', successText: '#014B40', criticalBg: '#FED1D7', criticalText: '#8E0B21',
  warningBg: '#FFD6A4', warningText: '#5E4200', cautionBg: '#FFEB78', cautionText: '#4F4700',
  infoBg: '#D5EBFF', infoText: '#003A5A', neutralBg: '#E3E3E3',
  tabActive: '#303030', tabInactive: '#8A8A8A',
};
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 16, full: 999 };      // cards 16 on mobile (see parent-app.png)
export const type = { caption: 12, body: 16, bodySmall: 14, title: 18, heading: 22, amount: 26 }; // body 16sp minimum (brief)
```

- **Attendance status colours stay as the brief defines them** (P/A/L/O letters plus colours). On the phone, show them as Polaris-style badges: pill, light background, dark text, plus the letter.
- **Mobile font:** Roboto (system), per the brief's data-weight rule. It is visually close to Inter. Bundle Inter only if the owner asks.
