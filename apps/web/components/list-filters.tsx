'use client';

import { ChevronDownIcon, SearchIcon, XIcon } from 'lucide-react';
import { Children, isValidElement, useId } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from '@/lib/utils';

// The filter row above a list: a search box and labelled selects, the same on every screen.
// Inside an index card (asms-polaris-ui students.png) the same controls take the bar look: a
// full-width search field and filter pills ("Class is 9 ×"). Both looks are the same native,
// labelled controls, so the keyboard, screen readers and the tests reach them the same way.

/** A list's search box. `hint` is shown under it (a too-short term, an identity number, ...). */
export function SearchField({
  value,
  onChange,
  placeholder,
  hint,
  hintTone = 'muted',
  maxLength = 100,
  className = 'sm:w-72',
  bar = false,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  hint?: React.ReactNode;
  hintTone?: 'muted' | 'destructive';
  maxLength?: number;
  className?: string;
  /** The index-card look: no visible label, full width, compact. */
  bar?: boolean;
}) {
  const id = useId();
  return (
    <div className={cn('grid w-full gap-1.5', !bar && className)}>
      <Label htmlFor={id} className={cn(bar && 'sr-only')}>
        Search
      </Label>
      <div className="relative">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-icon-secondary"
        />
        <Input
          id={id}
          type="search"
          value={value}
          maxLength={maxLength}
          autoComplete="off"
          placeholder={placeholder}
          className={cn('pl-8', bar && 'h-7 text-sm')}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {hint && (
        <p
          id={`${id}-hint`}
          className={cn('text-xs', hintTone === 'destructive' ? 'text-destructive' : 'text-text-secondary')}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

/** A labelled filter select. `T` is the union of its option values, `''` for "any". */
export function FilterSelect<T extends string>({
  label,
  value,
  onChange,
  children,
  disabled,
  className = 'sm:w-40',
  pill = false,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
  /** The index-card look: a filter pill. */
  pill?: boolean;
}) {
  const id = useId();
  if (pill) {
    return (
      <FilterPill
        label={label}
        value={value}
        valueLabel={optionLabel(children, value)}
        onChange={(next) => onChange(next as T)}
        disabled={disabled}
      >
        {children}
      </FilterPill>
    );
  }
  return (
    <div className={cn('grid w-full gap-1.5', className)}>
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {children}
      </NativeSelect>
    </div>
  );
}

/** The text of the `<option>` among `children` whose value is `value`. */
function optionLabel(children: React.ReactNode, value: string): string {
  for (const child of Children.toArray(children)) {
    if (isValidElement<{ value?: string; children?: React.ReactNode }>(child) && child.props.value === value) {
      return String(child.props.children ?? '');
    }
  }
  return value;
}

/**
 * A filter pill (students.png): dashed and named when unset ("Class ⌄"), filled and stated when
 * set ("Class is 9 ×", the × clearing it). The pill is a native select, labelled with its name,
 * laid over the drawing, so choosing works like any select. An empty value means "any".
 */
export function FilterPill({
  label,
  value,
  valueLabel,
  onChange,
  disabled,
  children,
}: {
  label: string;
  value: string;
  /** What the chosen option says; shown after "is". */
  valueLabel: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** The `<option>`s, including the empty "any" one. */
  children: React.ReactNode;
}) {
  const set = value !== '';
  return (
    <span
      className={cn(
        'relative inline-flex h-6 shrink-0 items-center gap-0.5 rounded-lg border text-xs font-medium whitespace-nowrap',
        set ? 'border-transparent bg-fill-tertiary text-text' : 'border-dashed border-text-disabled bg-surface text-icon',
        disabled && 'opacity-50',
        'focus-within:outline-2 focus-within:outline-border-focus',
      )}
    >
      <span className={cn('pointer-events-none flex items-center gap-0.5 pl-2.5', !set && 'pr-1.5')}>
        {set ? `${label} is ${valueLabel}` : label}
        {!set && <ChevronDownIcon className="size-4" aria-hidden="true" />}
      </span>
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
      >
        {children}
      </select>
      {set && (
        <button
          type="button"
          aria-label={`Clear ${label}`}
          disabled={disabled}
          onClick={() => onChange('')}
          className="relative z-10 mr-0.5 grid size-4 place-items-center rounded-sm text-icon-secondary hover:bg-fill-transparent-hover hover:text-text"
        >
          <XIcon className="size-3" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

/** "Clear all" at the end of a pill row; shown only when a filter is set. */
export function ClearFilters({ onClear }: { onClear: () => void }) {
  return (
    <button type="button" onClick={onClear} className="ml-1 text-xs text-text-link hover:underline">
      Clear all
    </button>
  );
}

/**
 * The top of an index card (students.png): an optional row of view tabs, the search bar, then the
 * filter pills with "Clear all" while any is set. Passed to DataTable's `toolbar`, so every list
 * has the same three rows in the same order.
 */
export function IndexToolbar({
  tabs,
  search,
  filters,
  filtersSet = false,
  onClearFilters,
}: {
  /** A FilterTabs. */
  tabs?: React.ReactNode;
  /** A SearchField with `bar`. */
  search?: React.ReactNode;
  /** FilterSelect `pill`s. */
  filters?: React.ReactNode;
  filtersSet?: boolean;
  onClearFilters?: () => void;
}) {
  return (
    <>
      {tabs && <div className="flex min-h-11 items-center px-2 py-1.5">{tabs}</div>}
      {search && <div className={cn('p-2', tabs && 'border-t border-border-secondary')}>{search}</div>}
      {filters && (
        <div
          className={cn(
            'flex flex-wrap items-center gap-2 py-2 pr-2 pl-3',
            (tabs || search) && 'border-t border-border-secondary',
          )}
        >
          {filters}
          {filtersSet && onClearFilters && <ClearFilters onClear={onClearFilters} />}
        </div>
      )}
    </>
  );
}
