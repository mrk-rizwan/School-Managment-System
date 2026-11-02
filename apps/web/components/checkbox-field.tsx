'use client';

import { useId } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { ChangedMark } from '@/components/form-field';

/**
 * A boolean form field: a checkbox with its label and a hint underneath, wired to
 * react-hook-form. `disabled` keeps the value but stops the user changing it (a rule fixes it).
 * `markChanged` dots the label while the value differs from the saved one (a save-bar form).
 */
export function CheckboxField<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  disabled,
  markChanged,
}: {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  hint: string;
  disabled?: boolean;
  markChanged?: boolean;
}) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="flex items-start gap-3">
          <input
            id={id}
            type="checkbox"
            className="mt-0.5"
            checked={Boolean(field.value)}
            disabled={disabled}
            onChange={(event) => field.onChange(event.target.checked)}
            onBlur={field.onBlur}
            ref={field.ref}
            aria-describedby={`${id}-hint`}
          />
          <div className="grid gap-0.5">
            <label htmlFor={id} className="text-sm font-medium">
              {label}
              {markChanged && fieldState.isDirty && <ChangedMark className="ml-1.5" />}
            </label>
            <p id={`${id}-hint`} className="text-xs text-muted-foreground">
              {hint}
            </p>
          </div>
        </div>
      )}
    />
  );
}
