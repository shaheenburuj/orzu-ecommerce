'use client';

import React, { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import Card from '@/components/ui/Card';

export interface Column<T> {
  /** Unique key for the column */
  key: string;
  /** Column header label */
  label: string;
  /** Optional render function — receives the row item */
  render?: (item: T) => ReactNode;
  /** Optional CSS class for the header cell */
  headerClassName?: string;
  /** Optional CSS class for the data cells */
  cellClassName?: string;
  /** Hide on mobile (show only on sm+) */
  hideOnMobile?: boolean;
  /** Hide until md+ */
  hideOnTablet?: boolean;
  /** Make the column sortable */
  sortable?: boolean;
}

export interface DataTableProps<T> {
  /** Column definitions */
  columns: Column<T>[];
  /** Row data */
  data: T[];
  /** Loading state — shows skeleton rows */
  loading?: boolean;
  /** Message shown when data is empty */
  emptyMessage?: string;
  /** Optional empty-state headline override */
  emptyHeadline?: string;
  /** Unique key extractor function */
  rowKey: (item: T) => string | number;
  /** Click handler for rows */
  onRowClick?: (item: T) => void;
  /** Additional class names for the wrapper */
  className?: string;
  /** Additional class names for the table */
  tableClassName?: string;
}

function SkeletonRow({ columns }: { columns: Column<any>[] }) {
  return (
    <tr className="animate-pulse border-b border-neutral-100 last:border-b-0">
      {columns.map((col) => (
        <td
          key={col.key}
          className={cn(
            'px-4 py-3',
            col.hideOnMobile && 'hidden sm:table-cell',
            col.hideOnTablet && 'hidden md:table-cell',
          )}
        >
          <div className="skeleton h-4 w-24 rounded" />
        </td>
      ))}
    </tr>
  );
}

function MobileCard<T>({
  item,
  columns,
  onRowClick,
}: {
  item: T;
  columns: Column<T>[];
  onRowClick?: (item: T) => void;
}) {
  const firstCol = columns[0];
  const restCols = columns.slice(1);

  return (
    <div
      className={cn(
        'border-b border-neutral-100 px-4 py-3 last:border-b-0',
        onRowClick && 'cursor-pointer hover:bg-neutral-50',
      )}
      onClick={() => onRowClick?.(item)}
      role={onRowClick ? 'button' : undefined}
      tabIndex={onRowClick ? 0 : undefined}
      onKeyDown={
        onRowClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onRowClick(item);
              }
            }
          : undefined
      }
    >
      {/* First column — prominent */}
      {firstCol && (
        <div className="mb-1 font-medium text-neutral-900">
          {firstCol.render ? firstCol.render(item) : String((item as any)[firstCol.key] ?? '')}
        </div>
      )}

      {/* Remaining columns as key-value pairs */}
      <div className="space-y-1">
        {restCols.map((col) => {
          if (col.hideOnMobile) return null;
          const value = col.render
            ? col.render(item)
            : String((item as any)[col.key] ?? '');
          return (
            <div key={col.key} className="flex items-center justify-between text-sm">
              <span className="text-neutral-500">{col.label}</span>
              <span className="text-neutral-700">{value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DataTable<T>({
  columns,
  data,
  loading = false,
  emptyMessage,
  emptyHeadline,
  rowKey,
  onRowClick,
  className,
  tableClassName,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <Card noPadding className={className}>
        <div className="flex items-center justify-center py-12">
          <Spinner size="md" label="Loading data..." />
        </div>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className={className}>
        <EmptyState
          headline={emptyHeadline || 'No data found'}
          description={emptyMessage || 'There are no items to display.'}
        />
      </Card>
    );
  }

  return (
    <>
      {/* Desktop table — hidden on small screens */}
      <Card noPadding className={cn('hidden sm:block', className)}>
        <div className="overflow-x-auto">
          <table className={cn('w-full text-left text-sm', tableClassName)}>
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-500',
                      col.headerClassName,
                      col.hideOnMobile && 'hidden sm:table-cell',
                      col.hideOnTablet && 'hidden md:table-cell',
                    )}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr
                  key={rowKey(item)}
                  className={cn(
                    'border-b border-neutral-100 transition-colors last:border-b-0',
                    onRowClick && 'cursor-pointer hover:bg-neutral-50',
                  )}
                  onClick={() => onRowClick?.(item)}
                  role={onRowClick ? 'button' : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onRowClick(item);
                          }
                        }
                      : undefined
                  }
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 py-3 text-neutral-700',
                        col.cellClassName,
                        col.hideOnMobile && 'hidden sm:table-cell',
                        col.hideOnTablet && 'hidden md:table-cell',
                      )}
                    >
                      {col.render
                        ? col.render(item)
                        : String((item as any)[col.key] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile cards — shown only on small screens */}
      <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white sm:hidden">
        {data.map((item) => (
          <MobileCard
            key={rowKey(item)}
            item={item}
            columns={columns}
            onRowClick={onRowClick}
          />
        ))}
      </div>
    </>
  );
}

DataTable.displayName = 'DataTable';

export default DataTable;
export { DataTable };
