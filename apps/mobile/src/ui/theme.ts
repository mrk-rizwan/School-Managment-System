import { ATTENDANCE_STATUS_LABELS } from '@asms/shared';

// Theme tokens: the approved Polaris look (asms-polaris-ui skill, references/tokens.md and
// mockups/parent-app.png), the web's palette. Light only; the shape keeps a dark set additive.
// White cards on a #F1F1F1 canvas, a near-black primary, colour only for status badges; the
// system font, a 4-dp spacing scale, 48-dp tap targets. No gradients, no decoration. Attendance
// status colours live here, not per screen.

export const colors = {
  /** The screen behind the cards. */
  canvas: '#F1F1F1',
  /** A surface: a card, a sheet, a field, a secondary button. */
  background: '#FFFFFF',
  foreground: '#303030',
  card: '#FFFFFF',
  popover: '#FFFFFF',
  muted: '#F7F7F7',
  secondary: '#F1F1F1',
  accent: '#F1F1F1',
  mutedForeground: '#616161',
  secondaryForeground: '#303030',
  border: '#E3E3E3',
  borderStrong: '#CCCCCC',
  input: '#8A8A8A',
  icon: '#4A4A4A',
  iconSecondary: '#8A8A8A',
  primary: '#303030',
  primaryPressed: '#1A1A1A',
  primaryForeground: '#FFFFFF',
  link: '#005BD3',
  ring: '#005BD3',
  destructive: '#C70A24',
  tabActive: '#303030',
  /** #8A8A8A in the mockup; #616161 so the inactive label meets 4.5:1 (WCAG 2.2 AA). */
  tabInactive: '#616161',
  infoSurface: '#EAF4FF',
  infoBorder: '#A8D8FF',
  warningSurface: '#FFF1E3',
  warningBorder: '#FFD6A4',
} as const;

/** Badge tones: a light pill with dark text (Polaris), never colour alone. */
export const tones = {
  success: { background: '#AFFEBF', foreground: '#014B40' },
  critical: { background: '#FED1D7', foreground: '#8E0B21' },
  warning: { background: '#FFD6A4', foreground: '#5E4200' },
  caution: { background: '#FFEB78', foreground: '#4F4700' },
  info: { background: '#D5EBFF', foreground: '#003A5A' },
  neutral: { background: '#E3E3E3', foreground: '#303030' },
} as const;

export type Tone = keyof typeof tones;

/** Buttons, fields and chips; cards and sheets use `cardRadius`. */
export const radius = 12;
export const cardRadius = 16;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const fontSize = { caption: 12, small: 14, body: 16, title: 18, heading: 22, amount: 26 } as const;

/** Minimum tap target: a corridor, one hand. */
export const TAP_TARGET = 48;

/**
 * Attendance status colours (slice-16 §3.3), used only through statusTone: Polaris badges, a
 * light fill with dark text. A colour is never the only carrier of meaning: every chip also
 * carries its letter or word. Each text colour on its fill is at least 4.5:1.
 */
export const statusColors = {
  present: tones.success.background,
  presentText: tones.success.foreground,
  absent: tones.critical.background,
  absentText: tones.critical.foreground,
  late: tones.warning.background,
  lateText: tones.warning.foreground,
  on_leave: tones.neutral.background,
  on_leaveText: tones.neutral.foreground,
  partial: tones.warning.background,
  partialText: tones.warning.foreground,
  unrecorded: '#F7F7F7',
  unrecordedText: '#616161',
} as const;

export type ChipStatus = 'present' | 'absent' | 'late' | 'on_leave' | 'partial';

export type StatusTone = {
  background: string;
  foreground: string;
  /** partial: a dashed border; unrecorded: a hollow chip. */
  border: 'none' | 'dashed' | 'hollow';
  /** One letter in a chip; '' for partial and unrecorded (the word says it). */
  letter: string;
  word: string;
};

const TONES: Record<ChipStatus, StatusTone> = {
  present: {
    background: statusColors.present,
    foreground: statusColors.presentText,
    border: 'none',
    letter: 'P',
    word: ATTENDANCE_STATUS_LABELS.present,
  },
  absent: {
    background: statusColors.absent,
    foreground: statusColors.absentText,
    border: 'none',
    letter: 'A',
    word: ATTENDANCE_STATUS_LABELS.absent,
  },
  late: {
    background: statusColors.late,
    foreground: statusColors.lateText,
    border: 'none',
    letter: 'L',
    word: ATTENDANCE_STATUS_LABELS.late,
  },
  on_leave: {
    background: statusColors.on_leave,
    foreground: statusColors.on_leaveText,
    border: 'none',
    letter: 'O',
    word: ATTENDANCE_STATUS_LABELS.on_leave,
  },
  partial: {
    background: statusColors.partial,
    foreground: statusColors.partialText,
    border: 'dashed',
    letter: '',
    word: 'Partly absent',
  },
};

const NOT_RECORDED: StatusTone = {
  background: statusColors.unrecorded,
  foreground: statusColors.unrecordedText,
  border: 'hollow',
  letter: '',
  word: 'Not recorded',
};

/** The tone of a status; null (nothing recorded) is muted with "Not recorded". */
export function statusTone(status: ChipStatus | null): StatusTone {
  return status === null ? NOT_RECORDED : TONES[status];
}

/**
 * A tab's stack (slice-16 §2): its index has no header; a pushed screen shows only the back
 * control, and the screen's own title names it (a child's name on a secure screen).
 */
export const stackScreenOptions = {
  headerTintColor: colors.foreground,
  headerTitle: '',
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.canvas },
} as const;
