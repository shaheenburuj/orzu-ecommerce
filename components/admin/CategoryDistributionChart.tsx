'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { PieChart } from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────

export interface CategoryDataPoint {
  name: string;
  productCount: number;
  slug?: string;
}

export interface CategoryDistributionChartProps {
  data: CategoryDataPoint[];
  title?: string;
  /** Size of the donut in SVG units (default 200) */
  size?: number;
  className?: string;
}

// ── Color palette (rose family + complementary hues) ────────────────

const SEGMENT_COLORS = [
  '#e11d48', // accent-600
  '#f43f5e', // accent-500
  '#fb7185', // accent-400
  '#fda4af', // accent-300
  '#fecdd3', // accent-200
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
];

// ── SVG arc path calculation ─────────────────────────────────────────

interface ArcParams {
  cx: number;
  cy: number;
  r: number;
  startAngle: number;
  endAngle: number;
}

function describeArc({
  cx,
  cy,
  r,
  startAngle,
  endAngle,
}: ArcParams): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? '1' : '0';
  return `M ${cx},${cy} L ${start.x},${start.y} A ${r},${r} 0 ${largeArc} 0 ${end.x},${end.y} Z`;
}

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeDonutArc({
  cx,
  cy,
  r,
  startAngle,
  endAngle,
}: ArcParams): string {
  const innerR = r * 0.6;
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle > 180 ? '1' : '0';

  return [
    `M ${start.x},${start.y}`,
    `A ${r},${r} 0 ${largeArc} 0 ${end.x},${end.y}`,
    `L ${innerEnd.x},${innerEnd.y}`,
    `A ${innerR},${innerR} 0 ${largeArc} 1 ${innerStart.x},${innerStart.y}`,
    'Z',
  ].join(' ');
}

// ── Component ─────────────────────────────────────────────────────────

export default function CategoryDistributionChart({
  data,
  title = 'Category Distribution',
  size = 200,
  className,
}: CategoryDistributionChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className={cn('flex flex-col', className)}>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <PieChart className="h-4 w-4 text-neutral-400" aria-hidden="true" />
          {title}
        </h3>
        <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50">
          <p className="text-sm text-neutral-400">No category data available</p>
        </div>
      </div>
    );
  }

  const total = data.reduce((sum, d) => sum + d.productCount, 0);
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.44;
  const innerR = outerR * 0.62;

  // Build segments
  let currentAngle = 0;
  const segments = data.map((d) => {
    const angle = total > 0 ? (d.productCount / total) * 360 : 0;
    const startAngle = currentAngle;
    currentAngle += angle;
    return { ...d, startAngle, endAngle: currentAngle, angle };
  });

  const centerLabel = total > 0 ? `${total}` : '0';

  return (
    <div className={cn('flex flex-col', className)}>
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
        <PieChart className="h-4 w-4 text-neutral-400" aria-hidden="true" />
        {title}
      </h3>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        {/* Donut SVG */}
        <div className="relative flex-shrink-0">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            width={size}
            height={size}
            className="overflow-visible"
            role="img"
            aria-label="Category distribution donut chart"
          >
            {/* Dark background ring (empty state) */}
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
              const color = SEGMENT_COLORS[i % SEGMENT_COLORS.length];
              const d = describeDonutArc({
                cx,
                cy,
                r: outerR,
                startAngle: seg.startAngle,
                endAngle: seg.endAngle,
              });

              // For hover: expand slightly
              const midAngle = seg.startAngle + seg.angle / 2;
              const offset = isHovered ? 5 : 0;
              const offsetX = offset * Math.cos(((midAngle - 90) * Math.PI) / 180);
              const offsetY = offset * Math.sin(((midAngle - 90) * Math.PI) / 180);

              return (
                <g
                  key={seg.name}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer transition-transform duration-150"
                  transform={`translate(${offsetX}, ${offsetY})`}
                  role="graphics-symbol"
                  aria-label={`${seg.name}: ${seg.productCount} products (${Math.round(seg.angle)}%)`}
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

            {/* Center label */}
            <circle cx={cx} cy={cy} r={innerR - 2} fill="white" />
            <text
              x={cx}
              y={cy - 6}
              textAnchor="middle"
              className="text-lg font-bold"
              fill="#1c1917"
            >
              {centerLabel}
            </text>
            <text
              x={cx}
              y={cy + 10}
              textAnchor="middle"
              className="text-[10px]"
              fill="#a8a29e"
            >
              Products
            </text>
          </svg>
        </div>

        {/* Legend */}
        <div className="flex w-full flex-col gap-1.5 sm:min-w-[180px]">
          {segments.map((seg, i) => {
            const isHovered = hoveredIndex === i;
            const color = SEGMENT_COLORS[i % SEGMENT_COLORS.length];
            const pct = total > 0 ? (seg.productCount / total) * 100 : 0;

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
                  {seg.productCount}
                </span>
                <span className="text-xs text-neutral-400">
                  ({Math.round(pct)}%)
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
