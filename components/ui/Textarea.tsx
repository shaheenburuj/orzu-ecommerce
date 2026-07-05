'use client';

import React, { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Error message displayed below the textarea */
  error?: string;
  /** Label displayed above the textarea */
  label?: string;
  /** Hint text displayed below the textarea (hidden when error is shown) */
  hint?: string;
  /** Show character count in the bottom-right corner */
  showCharCount?: boolean;
  /** Maximum character length (also applied to the native maxLength) */
  maxLength?: number;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      error,
      label,
      hint,
      showCharCount = false,
      maxLength,
      value,
      defaultValue,
      id,
      ...props
    },
    ref,
  ) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    // Track current length for char count display
    const currentLength =
      typeof value === 'string'
        ? value.length
        : typeof defaultValue === 'string'
          ? defaultValue.length
          : 0;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="mb-1.5 block text-sm font-medium text-neutral-700"
          >
            {label}
          </label>
        )}

        <div className="relative">
          <textarea
            ref={ref}
            id={textareaId}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined
            }
            maxLength={maxLength}
            className={cn(
              'focus-ring block w-full rounded-lg border bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400',
              'transition-colors duration-200 ease-out',
              'resize-y min-h-[80px]',
              'disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500',
              showCharCount && 'pb-8',
              error
                ? 'border-danger-500 focus-visible:ring-danger-500/40'
                : 'border-neutral-200 hover:border-neutral-300 focus-visible:border-accent-500 focus-visible:ring-accent-500/40',
              className,
            )}
            {...props}
          />

          {showCharCount && maxLength && (
            <div className="pointer-events-none absolute bottom-2 right-3 text-xs text-neutral-400">
              <span
                className={cn(
                  currentLength >= maxLength && 'text-danger-600 font-medium',
                )}
              >
                {currentLength}
              </span>
              <span className="text-neutral-400">/{maxLength}</span>
            </div>
          )}
        </div>

        {error && (
          <p id={`${textareaId}-error`} className="mt-1.5 text-xs text-danger-600" role="alert">
            {error}
          </p>
        )}

        {!error && hint && (
          <p id={`${textareaId}-hint`} className="mt-1.5 text-xs text-neutral-500">
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

export default Textarea;
export { Textarea };
