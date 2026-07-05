'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Filter } from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────

export interface FunnelStage {
  label: string;
  count: number;
  percentage: number;
}

export interface ConversionFunnelProps {
  stages: FunnelStage[];
  title?: string;
  className?: string;
}

// ── Stage colors ─────────────────────────────────────────────────────

const STAGE_COLORS = [
  { bar: 'bg-accent-600', bg: 'bg-accent-50', text: 'text-accent-700' },
  { bar: 'bg-accent-500', bg: 'bg-accent-50', text: 'text-accent-700' },
  { bar: 'bg-accent-400', bg: 'bg-accent-50', text: 'text-accent-700' },
  { bar: 'bg-accent-300', bg: 'bg-accent-50', text: 'text-accent-700' },
  { bar: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700' },
];

// ── Icons per funnel stage (matched by index) ────────────────────────

const STAGE_ICONS = ['👁️', '🛍️', '🛒', '💳', '✅'];

// ── Component ─────────────────────────────────────────────────────────

export default function ConversionFunnel({
  stages,
  title = 'Conversion Funnel',
  className,
}: ConversionFunnelProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!stages || stages.length === 0) {
    return (
      <div className={cn('flex flex-col', className)}>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <Filter className="h-4 w-4 text-neutral-400" aria-hidden="true" />
          {title}
        </h3>
        <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 py-8">
          <p className="text-sm text-neutral-400">No funnel data available yet</p>
        </div>
      </div>
    );
  }

  const maxCount = Math.max(...stages.map((s) => s.count), 1);
  // The first stage is always 100% — all others are relative to it
  const firstStageCount = stages[0]?.count || 1;

  return (
    <div className={cn('flex flex-col', className)}>
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
        <Filter className="h-4 w-4 text-neutral-400" aria-hidden="true" />
        {title}
      </h3>

      <div className="space-y-3">
        {stages.map((stage, i) => {
          const isHovered = hoveredIndex === i;
          const colors = STAGE_COLORS[i % STAGE_COLORS.length];
          const icon = STAGE_ICONS[i] || '•';

          // Funnel width: each stage is a percentage of the first stage width.
          // Start with 100% (first), each subsequent stage narrows proportionally.
          const widthPct =
            firstStageCount > 0
              ? Math.max((stage.count / firstStageCount) * 100, 5)
              : 100;

          // Drop-off from previous stage
          const prevCount = i > 0 ? stages[i - 1].count : stage.count;
          const dropOff =
            i > 0 && prevCount > 0
              ? Math.round(((prevCount - stage.count) / prevCount) * 100)
              : 0;

          return (
            <div
              key={stage.label}
              className={cn(
                'relative rounded-lg border border-neutral-100 bg-white p-3 transition-all duration-200',
                isHovered && 'shadow-elevated border-neutral-200',
              )}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="flex items-center justify-between">
                {/* Stage label + icon */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {/* Step number */}
                  <span
                    className={cn(
                      'flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
                      colors.bg,
                      colors.text,
                    )}
                  >
                    {i + 1}
                  </span>

                  {/* Icon */}
                  <span className="flex-shrink-0 text-sm" aria-hidden="true">
                    {icon}
                  </span>

                  {/* Label + count */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-neutral-900">
                      {stage.label}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {stage.count.toLocaleString()} users
                    </p>
                  </div>
                </div>

                {/* Percentage & drop-off */}
                <div className="flex flex-col items-end gap-0.5 ml-4">
                  <span className="text-sm font-bold text-neutral-900">
                    {stage.percentage}%
                  </span>
                  {i > 0 && dropOff > 0 && (
                    <span className="text-[11px] font-medium text-rose-500">
                      -{dropOff}%
                    </span>
                  )}
                </div>
              </div>

              {/* Funnel bar */}
              <div className="mt-2 flex justify-center">
                <div className="h-3 rounded-full bg-neutral-100 transition-all duration-300 overflow-hidden"
                  style={{ width: '100%' }}>
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500 ease-out',
                      colors.bar,
                    )}
                    style={{
                      width: `${widthPct}%`,
                      opacity: isHovered ? 1 : 0.85,
                    }}
                  />
                </div>
              </div>

              {/* Comparison micro-badge */}
              {i > 0 && (
                <div className="mt-1 flex justify-end">
                  <span className="text-[10px] text-neutral-400">
                    {widthPct.toFixed(0)}% of top-of-funnel
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* Overall conversion summary */}
        {stages.length >= 4 && (
          <div className="mt-4 rounded-lg bg-accent-50/50 p-3 text-center">
            <p className="text-xs font-medium text-neutral-500">
              Overall Conversion
            </p>
            <p className="text-lg font-bold text-accent-600">
              {stages[stages.length - 1].percentage}%
            </p>
            <p className="text-xs text-neutral-400">
              of visitors completed purchase
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
