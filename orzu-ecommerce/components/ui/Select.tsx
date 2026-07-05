'use client';

import React, { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  /** Array of options to render */
  options: SelectOption[];
  /** Placeholder option shown when no value is selected */
  placeholder?: string;
  /** Error message displayed below the select */
  error?: string;
  /** Label displayed above the select */
  label?: string;
  /** Hint text displayed below the select (hidden when error is shown) */
  hint?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      options,
      placeholder,
      error,
      label,
      hint,
      id,
      value,
      defaultValue,
      ...props
    },
    ref,
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    const hasPlaceholder = !!placeholder;
    // Check if we need to show placeholder styling
    const isPlaceholderSelected =
      value === '' || value === undefined || value === null;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={selectId}
            className="mb-1.5 block text-sm font-medium text-neutral-700"
          >
            {label}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined
            }
            defaultValue={defaultValue ?? (hasPlaceholder ? '' : undefined)}
            className={cn(
              'focus-ring block w-full appearance-none rounded-lg border bg-white px-3 py-2 pr-10 text-sm',
              'transition-colors duration-200 ease-out',
              'disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500',
              isPlaceholderSelected && hasPlaceholder && 'text-neutral-400',
              error
                ? 'border-danger-500 focus-visible:ring-danger-500/40'
                : 'border-neutral-200 hover:border-neutral-300 focus-visible:border-accent-500 focus-visible:ring-accent-500/40',
              className,
            )}
            {...props}
          >
            {hasPlaceholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-400">
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>

        {error && (
          <p id={`${selectId}-error`} className="mt-1.5 text-xs text-danger-600" role="alert">
            {error}
          </p>
        )}

        {!error && hint && (
          <p id={`${selectId}-hint`} className="mt-1.5 text-xs text-neutral-500">
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = 'Select';

export default Select;
export { Select };
