'use client';

import React, { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';

// ── Category colour palette ──────────────────────────────────────────────
// Each category gets a distinctive gradient pair using the ORZU brand's
// rose / neutral palette. Falls back gracefully for unknown categories.
const CATEGORY_STYLES: Record<string, { from: string; to: string; icon: string }> = {
  'Handbags':              { from: 'from-rose-100',   to: 'to-rose-200/70',     icon: 'text-rose-400' },
  'Tote Bags':             { from: 'from-amber-100',  to: 'to-rose-200/60',     icon: 'text-amber-400' },
  'Clutches':              { from: 'from-violet-100', to: 'to-rose-200/60',     icon: 'text-violet-400' },
  'Crossbody Bags':        { from: 'from-sky-100',    to: 'to-rose-200/60',     icon: 'text-sky-400' },
  'Shoulder Bags':         { from: 'from-emerald-100',to: 'to-rose-200/60',     icon: 'text-emerald-400' },
  'Backpacks':             { from: 'from-indigo-100', to: 'to-rose-200/60',     icon: 'text-indigo-400' },
  'Sling Bags':            { from: 'from-pink-100',   to: 'to-rose-200/70',     icon: 'text-pink-400' },
  'Wallets & Accessories': { from: 'from-teal-100',   to: 'to-rose-200/60',     icon: 'text-teal-400' },
};

const DEFAULT_STYLE = { from: 'from-stone-100', to: 'to-rose-200/50', icon: 'text-stone-400' };

export interface ProductImageProps {
  /** Image URL — when empty or falsy the placeholder is shown */
  src?: string | null;
  /** Alt text for the image (used as placeholder text too) */
  alt: string;
  /** Product category for colour-coded gradients */
  category?: string;
  /** Additional class names for the wrapper */
  className?: string;
}

/**
 * ProductImage — renders a product image with a premium gradient placeholder
 * fallback when no image URL is available or when the image fails to load.
 *
 * The placeholder shows a centred lucide ShoppingBag icon and the product
 * category name, styled with a category-specific gradient background that
 * matches the ORZU rose-accent brand aesthetic.
 */
export function ProductImage({ src, alt, category, className }: ProductImageProps) {
  const [imgError, setImgError] = useState(false);
  const style = CATEGORY_STYLES[category ?? ''] ?? DEFAULT_STYLE;

  // Show the real image when we have a src and it hasn't errored yet
  if (src && !imgError) {
    return (
      <div className={cn('relative h-full w-full overflow-hidden', className)}>
        {/* Optional subtle shimmer while loading — removed for simplicity,
            the native img loading="lazy" handles it gracefully */}
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          onError={() => setImgError(true)}
          loading="lazy"
        />
      </div>
    );
  }

  // ── Premium placeholder ──────────────────────────────────────────────
  return (
    <div
      className={cn(
        'flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br p-4',
        style.from,
        style.to,
        className,
      )}
      aria-label={alt}
      role="img"
    >
      <ShoppingBag
        className={cn('h-10 w-10 drop-shadow-sm', style.icon)}
        aria-hidden="true"
        strokeWidth={1.5}
      />
      {category && (
        <span className="max-w-[10ch] text-center text-[10px] font-semibold uppercase leading-tight tracking-widest text-stone-400">
          {category}
        </span>
      )}
    </div>
  );
}

ProductImage.displayName = 'ProductImage';

export default ProductImage;
