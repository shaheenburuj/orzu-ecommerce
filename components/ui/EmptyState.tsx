'use client';

import React, { type ReactNode } from 'react';
import { ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export interface EmptyStateProps {
  /** Icon component to display (default: ShoppingBag) */
  icon?: ReactNode;
  /** Headline text (stone-800, font-semibold) */
  headline: string;
  /** Description text (stone-500) */
  description?: string;
  /** Optional CTA button label */
  actionLabel?: string;
  /** Optional CTA button onClick handler */
  onAction?: () => void;
  /** Additional class names */
  className?: string;
  /** Custom icon wrapper class name */
  iconClassName?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  headline,
  description,
  actionLabel,
  onAction,
  className,
  iconClassName,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 text-center',
        className,
      )}
    >
      {/* Icon in circle */}
      <div
        className={cn(
          'mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100',
          iconClassName,
        )}
        aria-hidden="true"
      >
        {icon ? (
          <div className="h-7 w-7 text-neutral-500">{icon}</div>
        ) : (
          <ShoppingBag className="h-7 w-7 text-neutral-500" aria-hidden="true" />
        )}
      </div>

      {/* Headline */}
      <h3 className="text-lg font-semibold text-neutral-800">{headline}</h3>

      {/* Description */}
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-neutral-500">{description}</p>
      )}

      {/* CTA Button */}
      {actionLabel && onAction && (
        <Button
          variant="primary"
          size="md"
          className="mt-6"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

EmptyState.displayName = 'EmptyState';

export default EmptyState;
export { EmptyState };
