'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps {
  /** Size variant */
  size?: SpinnerSize;
  /** Optional text label displayed beside the spinner */
  label?: string;
  /** Additional class names */
  className?: string;
  /** Color variant */
  color?: 'accent' | 'neutral' | 'white';
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-10 w-10',
};

const labelSizeClasses: Record<SpinnerSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

const colorClasses: Record<string, string> = {
  accent: 'text-accent-600',
  neutral: 'text-neutral-400',
  white: 'text-white',
};

const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  label,
  className,
  color = 'accent',
}) => {
  return (
    <div
      className={cn('inline-flex items-center justify-center gap-2', className)}
      role="status"
      aria-label={label || 'Loading'}
    >
      <Loader2
        className={cn('animate-spin', sizeClasses[size], colorClasses[color])}
        aria-hidden="true"
      />
      {label && (
        <span className={cn('font-medium', labelSizeClasses[size], colorClasses[color])}>
          {label}
        </span>
      )}
    </div>
  );
};

Spinner.displayName = 'Spinner';

export default Spinner;
export { Spinner };
