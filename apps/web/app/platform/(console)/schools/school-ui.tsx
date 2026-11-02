'use client';

import { DEFAULT_TIMEZONE, type SchoolStatus } from '@asms/shared';
import { useMemo, useSyncExternalStore } from 'react';
import type { FormFieldOption } from '@/components/form-field';
import { Badge } from '@/components/ui/badge';

// Pieces shared by the school list, create and detail screens.

export const SCHOOL_STATUS_LABELS: Record<SchoolStatus, string> = {
  trial: 'Trial',
  active: 'Active',
  suspended: 'Suspended',
  terminated: 'Terminated',
};

// Tones and glyphs as approved in platform-schools.html: Trial info, Active success, Suspended
// warning, Terminated neutral. The word is always there; colour is never the only signal.
const STATUS_BADGE = {
  trial: { variant: 'info', progress: 'incomplete' },
  active: { variant: 'success', progress: 'complete' },
  suspended: { variant: 'warning', progress: 'partial' },
  terminated: { variant: 'neutral', progress: 'complete' },
} as const satisfies Record<SchoolStatus, { variant: string; progress: string }>;

export function SchoolStatusBadge({ status }: { status: SchoolStatus }) {
  const { variant, progress } = STATUS_BADGE[status];
  return (
    <Badge variant={variant} progress={progress}>
      {SCHOOL_STATUS_LABELS[status]}
    </Badge>
  );
}

// Time-zone options come from the browser (contracts/slice-1.md §8). The server render uses
// only the default so it cannot disagree with the browser's list during hydration.
let browserZones: readonly string[] | null = null;
const subscribe = () => () => {};
const getZones = () => (browserZones ??= Intl.supportedValuesOf('timeZone'));
const SERVER_ZONES: readonly string[] = [DEFAULT_TIMEZONE];
const getServerZones = () => SERVER_ZONES;

/** Time-zone select options; `current` is always included, even if this browser lacks it. */
export function useTimezoneOptions(current?: string): FormFieldOption[] {
  const zones = useSyncExternalStore(subscribe, getZones, getServerZones);
  return useMemo(() => {
    const all = new Set(zones);
    all.add(DEFAULT_TIMEZONE);
    if (current) all.add(current);
    return [...all].sort().map((zone) => ({ value: zone, label: zone.replaceAll('_', ' ') }));
  }, [zones, current]);
}
