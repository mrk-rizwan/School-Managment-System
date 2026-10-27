'use client';

import { useId } from 'react';
import { FilterPill } from '@/components/list-filters';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { useClasses, useSections, useYears, type Call } from '../../academics/_lib/options';

// Year → class → section pickers over the academic-structure list endpoints (contracts/slice-6.md
// §10: dropdowns use the list endpoints with limit=50). Used by the list filters, the admission
// wizard, readmission and change-class.

export type Placement = { academicYearId: string; classId: string; sectionId: string };
export const NO_PLACEMENT: Placement = { academicYearId: '', classId: '', sectionId: '' };

/**
 * Three dependent selects. Changing the year clears class and section; changing the class clears
 * the section. With `anyLabel` each select offers "any" (filters); without it, a choice is asked
 * for. `fixedYearId` hides the year select (a class move stays in its year, R38). Closed years are
 * left out unless `includeClosedYears` (filters over history).
 */
export function PlacementSelects({
  value,
  onChange,
  anyLabel,
  fixedYearId,
  includeClosedYears = false,
  disabled,
  call,
  errors,
  compact = false,
  pills = false,
}: {
  value: Placement;
  onChange: (value: Placement) => void;
  anyLabel?: string;
  fixedYearId?: string;
  includeClosedYears?: boolean;
  disabled?: boolean;
  call?: Call;
  errors?: Partial<Record<keyof Placement, string>>;
  /** Filter-bar widths instead of a form column. */
  compact?: boolean;
  /** The index-card look: filter pills ("Class is 9 ×"). Needs `anyLabel`. */
  pills?: boolean;
}) {
  const ids = { year: useId(), cls: useId(), section: useId() };
  const yearId = fixedYearId ?? value.academicYearId;
  const years = useYears(call);
  const classes = useClasses(yearId, { call });
  const sections = useSections(value.classId, call);
  const yearOptions = (years.data?.data ?? []).filter(
    (y) => includeClosedYears || y.status !== 'closed',
  );
  const blank = anyLabel ?? 'Choose…';
  const width = compact ? 'w-full sm:w-44' : 'w-full';

  const select = (
    id: string,
    label: string,
    current: string,
    options: { id: string; name: string }[],
    loading: boolean,
    onPick: (id: string) => void,
    error: string | undefined,
    off: boolean,
  ) =>
    pills ? (
      <FilterPill
        key={id}
        label={label}
        value={current}
        valueLabel={options.find((o) => o.id === current)?.name ?? ''}
        onChange={onPick}
        disabled={disabled || off}
      >
        <option value="">{loading ? 'Loading…' : blank}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </FilterPill>
    ) : (
    <div className={`grid gap-1.5 ${width}`}>
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect
        id={id}
        value={current}
        disabled={disabled || off}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onPick(event.target.value)}
      >
        <option value="">{loading ? 'Loading…' : blank}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </NativeSelect>
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );

  return (
    <>
      {fixedYearId === undefined &&
        select(
          ids.year,
          'Academic year',
          value.academicYearId,
          yearOptions,
          years.isPending,
          (academicYearId) => onChange({ academicYearId, classId: '', sectionId: '' }),
          errors?.academicYearId,
          false,
        )}
      {select(
        ids.cls,
        'Class',
        value.classId,
        classes.data?.data ?? [],
        classes.isFetching,
        (classId) => onChange({ academicYearId: yearId, classId, sectionId: '' }),
        errors?.classId,
        yearId === '',
      )}
      {select(
        ids.section,
        'Section',
        value.sectionId,
        sections.data?.data ?? [],
        sections.isFetching,
        (sectionId) => onChange({ ...value, academicYearId: yearId, sectionId }),
        errors?.sectionId,
        value.classId === '',
      )}
    </>
  );
}
