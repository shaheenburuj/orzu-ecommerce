'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

// ── Types ────────────────────────────────────────────────────────────

export interface PieChartDataPoint {
  /** Segment label */
  name: string;
  /** Numeric value (determines segment proportion) */
  value: number;
  /** Optional explicit color override */
  color?: string;
}

export interface PieChartProps {
  /** Array of data segments */
  data: PieChartDataPoint[];
  /** Chart title */
  title?: string;
  /** SVG diameter in px (default 200) */
  size?: number;
  /** Inner radius ratio (0 = pie, 0.4–0.6 = donut). Default 0.55 */
  innerRadiusRatio?: number;
  /** Show legend below the chart */
  showLegend?: boolean;
  /** Format value in tooltip/legend */
  formatValue?: (value: number) => string;
  /** CSS class */
  className?: string;
  /** Accessible label */
  ariaLabel?: string;
  /** Center label (defaults to total) */
  centerLabel?: string;
  /** Center sub-label */
  centerSubLabel?: string;
}

// ── Default color palette ────────────────────────────────────────────

const DEFAULT_COLORS = [
  '#e11d48', // accent-600
  '#f43f5e', // accent-500
  '#fb7185', // accent-400
  '#fda4af', // accent-300
  '#a21caf', // fuchsia-700
  '#d946ef', // fuchsia-500
  '#c2410c', // orange-700
  '#ea580c', // orange-500
  '#0d9488', // teal-600
  '#14b8a6', // teal-500
  '#1d4ed8', // blue-700
  '#3b82f6', // blue-500
  '#9333ea', // purple-600
  '#a855f7', // purple-500
  '#65a30d', // lime-600
  '#f59e0b', // amber-500
];

// ── SVG arc helpers ──────────────────────────────────────────────────

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeDonutArc(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, outerR, endAngle);
  const end = polarToCartesian(cx, cy, outerR, startAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle > 180 ? '1' : '0';

  return [
    `M ${start.x},${start.y}`,
    `A ${outerR},${outerR} 0 ${largeArc} 0 ${end.x},${end.y}`,
    `L ${innerEnd.x},${innerEnd.y}`,
    `A ${innerR},${innerR} 0 ${largeArc} 1 ${innerStart.x},${innerStart.y}`,
    'Z',
  ].join(' ');
}

// ── Component ─────────────────────────────────────────────────────────

export default function PieChart({
  data,
  title,
  size = 200,
  innerRadiusRatio = 0.55,
  showLegend = true,
  formatValue,
  className,
  ariaLabel,
  centerLabel,
  centerSubLabel = 'Total',
}: PieChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className={cn('flex flex-col', className)}>
        {title && (
          <h3 className="mb-4 text-sm font-semibold text-neutral-700">{title}</h3>
        )}
        <div
          className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50"
          style={{ minHeight: size }}
        >
          <p className="text-sm text-neutral-400">No data available</p>
        </div>
      </div>
    );
  }

  const total = data.reduce((sum, d) => sum + d.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.44;
  const innerR = outerR * innerRadiusRatio;

  // Build segments
  let currentAngle = 0;
  const segments = data.map((d) => {
    const angle = total > 0 ? (d.value / total) * 360 : 0;
    const startAngle = currentAngle;
    currentAngle += angle;
    return { ...d, startAngle, endAngle: currentAngle, angle };
  });

  const displayCenterLabel =
    centerLabel ?? (total > 0 ? total.toLocaleString() : '0');

  return (
    <div className={cn('flex flex-col', className)}>
      {title && (
        <h3 className="mb-4 text-sm font-semibold text-neutral-700">{title}</h3>
      )}

      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        {/* Donut SVG */}
        <div className="relative flex-shrink-0">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            width={size}
            height={size}
            className="overflow-visible"
            role="img"
            aria-label={ariaLabel || title || 'Pie chart'}
          >
            {/* Empty ring when total is 0 */}
            {total === 0 && (
              <circle
                cx={cx}
                cy={cy}
                r={outerR}
                fill="none"
                stroke="#e7e5e4"
                strokeWidth={outerR - innerR}
              />
            )}

            {/* Segments */}
            {segments.map((seg, i) => {
              if (seg.angle <= 0) return null;
              const isHovered = hoveredIndex === i;
              const color = seg.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length];
              const d = describeDonutArc(
                cx,
                cy,
                outerR,
                innerR,
                seg.startAngle,
                seg.endAngle,
              );

              // Expand on hover
              const midAngle = seg.startAngle + seg.angle / 2;
              const offset = isHovered ? 4 : 0;
              const offsetX = offset * Math.cos(((midAngle - 90) * Math.PI) / 180);
              const offsetY = offset * Math.sin(((midAngle - 90) * Math.PI) / 180);

              const pct = total > 0 ? (seg.value / total) * 100 : 0;

              return (
                <g
                  key={seg.name}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer transition-transform duration-150"
                  transform={`translate(${offsetX}, ${offsetY})`}
                  role="graphics-symbol"
                  aria-label={`${seg.name}: ${seg.value} (${Math.round(pct)}%)`}
                >
                  <path
                    d={d}
                    fill={color}
                    opacity={isHovered ? 1 : 0.85}
                    stroke="white"
                    strokeWidth="1.5"
                    className="transition-all duration-200"
                  />
                </g>
              );
            })}

            {/* Center hole label */}
            <circle cx={cx} cy={cy} r={innerR - 2} fill="white" />
            <text
              x={cx}
              y={cy - 5}
              textAnchor="middle"
              className="text-base font-bold"
              fill="#1c1917"
            >
              {displayCenterLabel}
            </text>
            <text
              x={cx}
              y={cy + 10}
              textAnchor="middle"
              className="text-[10px]"
              fill="#a8a29e"
            >
              {centerSubLabel}
            </text>
          </svg>
        </div>

        {/* Legend */}
        {showLegend && (
          <div className="flex w-full flex-col gap-1 sm:min-w-[160px]">
            {segments.map((seg, i) => {
              const isHovered = hoveredIndex === i;
              const color = seg.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length];
              const pct = total > 0 ? (seg.value / total) * 100 : 0;
              const formattedValue = formatValue
                ? formatValue(seg.value)
                : seg.value.toLocaleString();

              return (
                <button
                  key={seg.name}
                  type="button"
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                    isHovered ? 'bg-neutral-100' : 'hover:bg-neutral-50',
                  )}
                >
                  <span
                    className="h-3 w-3 flex-shrink-0 rounded-sm"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate text-neutral-700">
                    {seg.name}
                  </span>
                  <span className="text-xs font-medium text-neutral-500">
                    {formattedValue}
                  </span>
                  <span className="text-xs text-neutral-400">
                    ({Math.round(pct)}%)
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
