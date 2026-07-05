'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { BarChart3 } from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────

export interface TrafficDataPoint {
  date: string;
  visits: number;
  uniqueSessions?: number;
}

export interface TrafficChartProps {
  data: TrafficDataPoint[];
  /** Optional title */
  title?: string;
  /** Height of SVG viewport */
  height?: number;
  /** Date range tabs to show (default none - handled by parent) */
  showRangeTabs?: boolean;
  /** Current active range (just for display) */
  currentRange?: string;
  /** Callback when range changes */
  onRangeChange?: (range: string) => void;
  className?: string;
}

// ── Color helpers ─────────────────────────────────────────────────────

const BAR_COLOR = '#fb7185'; // accent-400
const BAR_HOVER = '#e11d48'; // accent-600
const SESSION_COLOR = '#a8a29e'; // neutral-400
const GRID_COLOR = '#e7e5e4'; // neutral-200
const TEXT_COLOR = '#a8a29e'; // neutral-400

// ── Component ─────────────────────────────────────────────────────────

export default function TrafficChart({
  data,
  title = 'Traffic Overview',
  height = 280,
  showRangeTabs = false,
  currentRange = '30d',
  onRangeChange,
  className,
}: TrafficChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className={cn('flex flex-col', className)}>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <BarChart3 className="h-4 w-4 text-neutral-400" aria-hidden="true" />
          {title}
        </h3>
        <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50">
          <p className="text-sm text-neutral-400">No traffic data available</p>
        </div>
      </div>
    );
  }

  const width = 640;
  const padding = { top: 20, right: 20, bottom: 40, left: 55 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxVisits = Math.max(...data.map((d) => d.visits), 1);
  const maxSessions = data.some((d) => d.uniqueSessions !== undefined)
    ? Math.max(...data.map((d) => d.uniqueSessions || 0), 1)
    : 0;

  const barCount = data.length;
  const barGap = barCount > 1 ? Math.min(chartW * 0.15, 6) : 0;
  const totalBarSpace = chartW - barGap * (barCount - 1);
  const barWidth = Math.min(totalBarSpace / barCount, 18);

  const scaleX = (i: number) =>
    padding.left + i * (barWidth + barGap) + barWidth / 2;
  const scaleY = (val: number) =>
    padding.top + chartH - (val / maxVisits) * chartH;

  // Y-axis ticks
  const yTicks = Array.from({ length: 5 }, (_, i) =>
    Math.round((maxVisits * (4 - i)) / 4),
  );

  const labelStep = Math.max(1, Math.floor(barCount / 6));

  // ── Hover handlers ─────────────────────────────────────────────────
  const handleBarHover = useCallback((index: number | null) => {
    setHoveredIndex(index);
  }, []);

  return (
    <div className={cn('relative', className)}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <BarChart3 className="h-4 w-4 text-neutral-400" aria-hidden="true" />
          {title}
        </h3>

        {showRangeTabs && onRangeChange && (
          <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5">
            {[
              { key: '7d', label: '7D' },
              { key: '30d', label: '30D' },
              { key: '90d', label: '90D' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => onRangeChange(tab.key)}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-medium transition-colors',
                  currentRange === tab.key
                    ? 'bg-accent-600 text-white'
                    : 'text-neutral-500 hover:text-neutral-700',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tooltip */}
      {hoveredIndex !== null && (
        <div
          className="pointer-events-none absolute z-10 rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-elevated"
          style={{
            left: `${(scaleX(hoveredIndex) / width) * 100}%`,
            top: `${scaleY(data[hoveredIndex].visits) - 10}px`,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <p className="text-xs font-medium text-neutral-500">
            {formatDateLabel(data[hoveredIndex].date)}
          </p>
          <p className="text-sm font-bold text-accent-600">
            {data[hoveredIndex].visits.toLocaleString()} visits
          </p>
          {data[hoveredIndex].uniqueSessions !== undefined && (
            <p className="text-xs text-neutral-500">
              {data[hoveredIndex].uniqueSessions} unique
            </p>
          )}
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${title} bar chart`}
      >
        {/* Grid lines */}
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              y1={scaleY(tick)}
              x2={padding.left + chartW}
              y2={scaleY(tick)}
              stroke={GRID_COLOR}
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            <text
              x={padding.left - 8}
              y={scaleY(tick) + 4}
              textAnchor="end"
              className="text-[11px]"
              fill={TEXT_COLOR}
            >
              {tick >= 1000 ? `${(tick / 1000).toFixed(0)}k` : tick}
            </text>
          </g>
        ))}

        {/* X-axis labels */}
        {data.map(
          (d, i) =>
            i % labelStep === 0 && (
              <text
                key={d.date}
                x={scaleX(i)}
                y={height - 8}
                textAnchor="middle"
                className="text-[10px]"
                fill={TEXT_COLOR}
              >
                {formatDateLabel(d.date)}
              </text>
            ),
        )}

        {/* Bars */}
        {data.map((d, i) => {
          const barHeight = (d.visits / maxVisits) * chartH;
          const x = padding.left + i * (barWidth + barGap);
          const y = padding.top + chartH - barHeight;
          const isHovered = hoveredIndex === i;

          return (
            <g key={d.date}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={Math.min(barWidth / 2, 4)}
                fill={isHovered ? BAR_HOVER : BAR_COLOR}
                opacity={isHovered ? 1 : 0.75}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => handleBarHover(i)}
                onMouseLeave={() => handleBarHover(null)}
                role="graphics-symbol"
                aria-label={`${formatDateLabel(d.date)}: ${d.visits} visits`}
              />

              {/* Unique sessions dot (optional) */}
              {d.uniqueSessions !== undefined && barCount < 90 && (
                <circle
                  cx={x + barWidth / 2}
                  cy={scaleY(d.uniqueSessions || 0)}
                  r="2.5"
                  fill={SESSION_COLOR}
                  opacity="0.6"
                />
              )}
            </g>
          );
        })}

        {/* Bottom axis line */}
        <line
          x1={padding.left}
          y1={padding.top + chartH}
          x2={padding.left + chartW}
          y2={padding.top + chartH}
          stroke={GRID_COLOR}
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────

function formatDateLabel(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return dateStr.slice(5, 10);
  }
}
