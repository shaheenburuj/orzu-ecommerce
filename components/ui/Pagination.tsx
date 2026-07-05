'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  /** Current page (1-indexed) */
  currentPage: number;
  /** Total number of pages */
  totalPages: number;
  /** Total number of items */
  totalItems: number;
  /** Items per page */
  perPage: number;
  /** Called when the user navigates to a different page */
  onPageChange: (page: number) => void;
  /** Additional class names */
  className?: string;
}

/**
 * Generate page numbers to display, with ellipsis for large page counts.
 * Shows first, last, and pages around the current page.
 */
function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [];

  // Always show first page
  pages.push(1);

  if (current > 3) {
    pages.push('ellipsis');
  }

  // Pages around current
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) {
    pages.push('ellipsis');
  }

  // Always show last page
  if (total > 1) {
    pages.push(total);
  }

  return pages;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  perPage,
  onPageChange,
  className,
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * perPage + 1;
  const endItem = Math.min(currentPage * perPage, totalItems);

  return (
    <nav
      className={cn('flex flex-col items-center gap-4 sm:flex-row sm:justify-between', className)}
      aria-label="Pagination"
    >
      {/* Info text */}
      <p className="text-sm text-neutral-500">
        Showing{' '}
        <span className="font-medium text-neutral-700">{startItem}</span>
        {' – '}
        <span className="font-medium text-neutral-700">{endItem}</span>
        {' of '}
        <span className="font-medium text-neutral-700">{totalItems}</span>
        {' results'}
      </p>

      {/* Page buttons */}
      <div className="flex items-center gap-1">
        {/* Previous */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className={cn(
            'focus-ring inline-flex items-center justify-center rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium',
            'transition-colors duration-150',
            currentPage <= 1
              ? 'cursor-not-allowed text-neutral-300'
              : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900',
          )}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="ml-1 hidden sm:inline">Previous</span>
        </button>

        {/* Page numbers */}
        <div className="hidden items-center gap-1 sm:flex">
          {getPageNumbers(currentPage, totalPages).map((page, i) => {
            if (page === 'ellipsis') {
              return (
                <span
                  key={`ellipsis-${i}`}
                  className="flex h-9 w-9 items-center justify-center text-sm text-neutral-400"
                  aria-hidden="true"
                >
                  …
                </span>
              );
            }

            const isActive = page === currentPage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                disabled={isActive}
                className={cn(
                  'focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium',
                  'transition-colors duration-150',
                  isActive
                    ? 'bg-accent-600 text-white'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900',
                )}
                aria-label={`Page ${page}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* Mobile: simple page counter */}
        <span className="text-sm text-neutral-500 sm:hidden">
          Page {currentPage} of {totalPages}
        </span>

        {/* Next */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className={cn(
            'focus-ring inline-flex items-center justify-center rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium',
            'transition-colors duration-150',
            currentPage >= totalPages
              ? 'cursor-not-allowed text-neutral-300'
              : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900',
          )}
          aria-label="Next page"
        >
          <span className="mr-1 hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};

Pagination.displayName = 'Pagination';

export default Pagination;
export { Pagination };
