'use client';

import React, { type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type CardVariant = 'flat' | 'elevated' | 'interactive';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  /** Remove default padding */
  noPadding?: boolean;
  /** Remove default border */
  noBorder?: boolean;
  children: ReactNode;
}

const variantClasses: Record<CardVariant, string> = {
  flat: 'bg-white border border-neutral-200 shadow-soft',
  elevated: 'bg-white border border-neutral-200 shadow-elevated',
  interactive:
    'bg-white border border-neutral-200 shadow-soft hover:shadow-elevated hover:-translate-y-0.5 cursor-pointer transition-all duration-200 ease-out',
};

const Card: React.FC<CardProps> = ({
  className,
  variant = 'flat',
  noPadding = false,
  noBorder = false,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'rounded-xl',
        variantClasses[variant],
        noBorder && 'border-0',
        noPadding ? '' : 'p-6',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

Card.displayName = 'Card';

export default Card;
export { Card };
