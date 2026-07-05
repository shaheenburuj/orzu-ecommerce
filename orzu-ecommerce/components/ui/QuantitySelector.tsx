'use client';

import React, { useCallback } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface QuantitySelectorProps {
  /** Current quantity value */
  value: number;
  /** Called when the user changes the quantity */
  onChange: (value: number) => void;
  /** Minimum allowed quantity (default: 1) */
  min?: number;
  /** Maximum allowed quantity (stock limit) */
  max?: number;
  /** Disable all interactions */
  disabled?: boolean;
  /** Additional class names */
  className?: string;
  /** Size variant */
  size?: 'sm' | 'md';
}

const buttonSizeClasses = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
};

const inputSizeClasses = {
  sm: 'h-7 min-w-[2.5rem] text-xs',
  md: 'h-9 min-w-[3rem] text-sm',
};

const iconSizeClasses = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
};

const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  value,
  onChange,
  min = 1,
  max,
  disabled = false,
  className,
  size = 'md',
}) => {
  const atMin = value <= min;
  const atMax = max !== undefined && value >= max;

  const decrement = useCallback(() => {
    if (!atMin && !disabled) {
      onChange(value - 1);
    }
  }, [atMin, disabled, onChange, value]);

  const increment = useCallback(() => {
    if (!atMax && !disabled) {
      onChange(value + 1);
    }
  }, [atMax, disabled, onChange, value]);

  return (
    <div
      className={cn('inline-flex items-center gap-0.5', className)}
      role="group"
      aria-label="Quantity selector"
    >
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || atMin}
        aria-label="Decrease quantity"
        className={cn(
          'focus-ring inline-flex items-center justify-center rounded-l-lg border border-neutral-200 bg-white text-neutral-600',
          'transition-colors duration-150 ease-out',
          'hover:bg-neutral-50 hover:text-neutral-800',
          'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white',
          buttonSizeClasses[size],
        )}
      >
        <Minus className={iconSizeClasses[size]} aria-hidden="true" />
      </button>

      <div
        className={cn(
          'flex items-center justify-center border-y border-neutral-200 bg-white px-2 font-medium text-neutral-900',
          'select-none',
          inputSizeClasses[size],
        )}
        aria-live="polite"
        aria-atomic="true"
        aria-label={`Quantity: ${value}`}
      >
        {value}
      </div>

      <button
        type="button"
        onClick={increment}
        disabled={disabled || atMax}
        aria-label="Increase quantity"
        className={cn(
          'focus-ring inline-flex items-center justify-center rounded-r-lg border border-neutral-200 bg-white text-neutral-600',
          'transition-colors duration-150 ease-out',
          'hover:bg-neutral-50 hover:text-neutral-800',
          'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white',
          buttonSizeClasses[size],
        )}
      >
        <Plus className={iconSizeClasses[size]} aria-hidden="true" />
      </button>
    </div>
  );
};

QuantitySelector.displayName = 'QuantitySelector';

export default QuantitySelector;
export { QuantitySelector };
