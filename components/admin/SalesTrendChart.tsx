'use client';

import React, { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp } from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────

export interface SalesTrendDataPoint {
  date: string;
  revenue: number;
  count?: number;
}

export interface SalesTrendChartProps {
  data: SalesTrendDataPoint[];
  /** Optional title above the chart */
  title?: string;
  /** Height of the SVG viewport in px (default 280) */
  height?: number;
  /** Show count line as well (if data has count) */
  showCount?: boolean;
  className?: string;
}

// ── Color helpers (match tailwind config: accent = rose, neutral = stone) ──

const REVENUE_COLOR = '#e11d48'; // accent-600
const REVENUE_GRADIENT_TOP = 'rgba(225, 29, 72, 0.25)';
const REVENUE_GRADIENT_BOTTOM = 'rgba(225, 29, 72, 0)';
const COUNT_COLOR = '#a8a29e'; // neutral-400
const GRID_COLOR = '#e7e5e4'; // neutral-200
const TEXT_COLOR = '#a8a29e'; // neutral-400
const HOVER_COLOR = '#f43f5e'; // accent-500

// ── Component ─────────────────────────────────────────────────────────

export default function SalesTrendChart({
  data,
  title = 'Sales Trend',
  height = 280,
  showCount = false,
  className,
}: SalesTrendChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  if (!data || data.length === 0) {
    return (
      <div className={cn('flex flex-col', className)}>
        {title && (
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
            <TrendingUp className="h-4 w-4 text-neutral-400" aria-hidden="true" />
            {title}
          </h3>
        )}
        <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50">
          <p className="text-sm text-neutral-400">No sales data available</p>
        </div>
      </div>
    );
  }

  const width = 640; // internal SVG coordinate width
  const padding = { top: 20, right: 20, bottom: 40, left: 60 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const maxCount = data.some((d) => d.count !== undefined)
    ? Math.max(...data.map((d) => d.count || 0), 1)
    : 0;

  // Scale functions
  const scaleX = (_: number, len: number) =>
    padding.left + (len > 1 ? (_ / (len - 1)) * chartW : chartW / 2);
  const scaleY = (val: number, max: number) =>
    padding.top + chartH - (val / max) * chartH;

  // Build polyline points
  const revenuePoints = data
    .map((d, i) => `${scaleX(i, data.length)},${scaleY(d.revenue, maxRevenue)}`)
    .join(' ');

  const countPoints = showCount
    ? data
        .map(
          (d, i) =>
            `${scaleX(i, data.length)},${scaleY(d.count || 0, maxCount)}`,
        )
        .join(' ')
    : '';

  // Build area fill path
  const areaBase = chartH + padding.top;
  const areaPath = data
    .map((d, i) => {
      const x = scaleX(i, data.length);
      const y = scaleY(d.revenue, maxRevenue);
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');
  const areaFillPath = `${areaPath} L${scaleX(data.length - 1, data.length)},${areaBase} L${scaleX(0, data.length)},${areaBase} Z`;

  // Y-axis ticks (5 ticks)
  const yTicks = Array.from({ length: 5 }, (_, i) =>
    Math.round((maxRevenue * (4 - i)) / 4),
  );

  // Format date for axis labels (show every ~5th label)
  const labelStep = Math.max(1, Math.floor(data.length / 6));

  // ── handlers for mouse interaction ─────────────────────────────────
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const svg = e.currentTarget;
      const rect = svg.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const svgWidth = rect.width;
      const scaleFactor = svgWidth / width;
      const chartMouseX = mouseX / scaleFactor - padding.left;
      const index = Math.round(
        (chartMouseX / chartW) * (data.length - 1),
      );
      const clamped = Math.max(0, Math.min(data.length - 1, index));
      setHoveredIndex(clamped);
    },
    [data.length, chartW, padding.left, width],
  );

  const handleMouseLeave = useCallback(() => setHoveredIndex(null), []);

  return (
    <div className={cn('relative', className)}>
      {title && (
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <TrendingUp className="h-4 w-4 text-neutral-400" aria-hidden="true" />
          {title}
        </h3>
      )}

      {/* Tooltip */}
      {hoveredIndex !== null && tooltipRef.current && (
        <div
          ref={tooltipRef}
          className="pointer-events-none absolute z-10 rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-elevated"
          style={{
            left: `${(scaleX(hoveredIndex, data.length) / width) * 100}%`,
            top: `${scaleY(data[hoveredIndex].revenue, maxRevenue) - 10}px`,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <p className="text-xs font-medium text-neutral-500">
            {data[hoveredIndex].date}
          </p>
          <p className="text-sm font-bold text-accent-600">
            PKR {data[hoveredIndex].revenue.toLocaleString('en-PK')}
          </p>
          {showCount && data[hoveredIndex].count !== undefined && (
            <p className="text-xs text-neutral-500">
              {data[hoveredIndex].count} orders
            </p>
          )}
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        role="img"
        aria-label={`${title} chart`}
      >
        {/* Grid lines (horizontal) */}
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              y1={scaleY(tick, maxRevenue)}
              x2={padding.left + chartW}
              y2={scaleY(tick, maxRevenue)}
              stroke={GRID_COLOR}
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            <text
              x={padding.left - 8}
              y={scaleY(tick, maxRevenue) + 4}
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
                x={scaleX(i, data.length)}
                y={height - 8}
                textAnchor="middle"
                className="text-[10px]"
                fill={TEXT_COLOR}
              >
                {formatDateLabel(d.date)}
              </text>
            ),
        )}

        {/* Area fill gradient */}
        <defs>
          <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={REVENUE_GRADIENT_TOP} />
            <stop offset="100%" stopColor={REVENUE_GRADIENT_BOTTOM} />
          </linearGradient>
        </defs>

        {/* Area fill */}
        <path
          d={areaFillPath}
          fill="url(#revenueGradient)"
          className="transition-opacity"
        />

        {/* Revenue line */}
        <polyline
          points={revenuePoints}
          fill="none"
          stroke={REVENUE_COLOR}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-200"
        />

        {/* Count line (optional) */}
        {showCount && countPoints && (
          <polyline
            points={countPoints}
            fill="none"
            stroke={COUNT_COLOR}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="5 3"
            className="transition-all duration-200"
          />
        )}

        {/* Hover indicators */}
        {hoveredIndex !== null && (
          <>
            <circle
              cx={scaleX(hoveredIndex, data.length)}
              cy={scaleY(data[hoveredIndex].revenue, maxRevenue)}
              r="5"
              fill={HOVER_COLOR}
              stroke="white"
              strokeWidth="2"
              className="transition-all duration-150"
            />
            <line
              x1={scaleX(hoveredIndex, data.length)}
              y1={padding.top}
              x2={scaleX(hoveredIndex, data.length)}
              y2={padding.top + chartH}
              stroke={HOVER_COLOR}
              strokeWidth="1"
              strokeDasharray="3 2"
              opacity="0.4"
            />
          </>
        )}


      </svg>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────

function formatDateLabel(dateStr: string): string {
  // "2025-01-15" → "Jan 15" or "01/15"
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return dateStr.slice(5, 10); // fallback to MM-DD
  }
}
