'use client';

import React, { useState, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';

// ── Types ────────────────────────────────────────────────────────────

export interface LineChartDataPoint {
  /** X-axis label (date, category, etc.) */
  x: string;
  /** Y-axis value */
  y: number;
  /** Optional secondary series value */
  y2?: number;
}

export interface LineChartSeries {
  /** Data key to plot */
  dataKey: 'y' | 'y2';
  /** Display label for the legend/tooltip */
  label: string;
  /** Stroke color (CSS color string) */
  color: string;
  /** Whether to show area fill under this line */
  showArea?: boolean;
  /** Dash array for the stroke */
  strokeDasharray?: string;
}

export interface LineChartProps {
  /** Array of data points */
  data: LineChartDataPoint[];
  /** Series definitions (defaults to a single 'y' series with accent color) */
  series?: LineChartSeries[];
  /** Chart title */
  title?: string;
  /** SVG viewport height in px */
  height?: number;
  /** Format Y-axis tick values (e.g. for currency) */
  formatY?: (value: number) => string;
  /** Format tooltip value */
  formatTooltip?: (value: number, label: string) => string;
  /** CSS class */
  className?: string;
  /** Accessible label */
  ariaLabel?: string;
}

// ── Defaults ─────────────────────────────────────────────────────────

const DEFAULT_SERIES: LineChartSeries[] = [
  { dataKey: 'y', label: 'Value', color: '#e11d48', showArea: true },
];

const GRID_COLOR = '#e7e5e4';
const TEXT_COLOR = '#a8a29e';
const TOOLTIP_BG = '#ffffff';

// ── Component ─────────────────────────────────────────────────────────

export default function LineChart({
  data,
  series = DEFAULT_SERIES,
  title,
  height = 260,
  formatY,
  formatTooltip,
  className,
  ariaLabel,
}: LineChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  if (!data || data.length === 0) {
    return (
      <div className={cn('flex flex-col', className)}>
        {title && (
          <h3 className="mb-4 text-sm font-semibold text-neutral-700">{title}</h3>
        )}
        <div
          className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50"
          style={{ minHeight: height }}
        >
          <p className="text-sm text-neutral-400">No data available</p>
        </div>
      </div>
    );
  }

  // Compute max across all visible series
  const activeKeys = series.map((s) => s.dataKey);
  const maxVal = Math.max(
    ...data.map((d) =>
      Math.max(
        ...activeKeys.map((k) => (k === 'y' ? d.y : d.y2 ?? 0)),
      ),
    ),
    1,
  );

  // SVG layout
  const svgWidth = 640;
  const padding = { top: 16, right: 16, bottom: 36, left: 52 };
  const chartW = svgWidth - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const scaleX = (i: number) =>
    padding.left + (data.length > 1 ? (i / (data.length - 1)) * chartW : chartW / 2);
  const scaleY = (v: number) => padding.top + chartH - (v / maxVal) * chartH;

  // Y-axis ticks
  const yTicks = Array.from({ length: 5 }, (_, i) =>
    Math.round((maxVal * (4 - i)) / 4),
  );

  // X-axis label step
  const labelStep = Math.max(1, Math.floor(data.length / 6));

  // ── Build polylines & area paths per series ──
  function buildLine(serie: LineChartSeries): string {
    return data
      .map((d, i) => {
        const v = serie.dataKey === 'y' ? d.y : d.y2 ?? 0;
        return `${i === 0 ? 'M' : 'L'}${scaleX(i)},${scaleY(v)}`;
      })
      .join(' ');
  }

  function buildArea(serie: LineChartSeries): string {
    const baseY = padding.top + chartH;
    const firstX = scaleX(0);
    const lastX = scaleX(data.length - 1);
    const line = buildLine(serie);
    return `${line} L${lastX},${baseY} L${firstX},${baseY} Z`;
  }

  // ── Hover ──
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const scaleFactor = rect.width / svgWidth;
      const chartMouseX = mouseX / scaleFactor - padding.left;
      const idx = Math.round((chartMouseX / chartW) * (data.length - 1));
      setHoveredIndex(Math.max(0, Math.min(data.length - 1, idx)));
    },
    [data.length, chartW],
  );

  const handleMouseLeave = useCallback(() => setHoveredIndex(null), []);

  // Active data point for tooltip
  const hoveredPoint = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <div className={cn('relative', className)}>
      {title && (
        <h3 className="mb-4 text-sm font-semibold text-neutral-700">{title}</h3>
      )}

      {/* Tooltip */}
      {hoveredPoint && (
        <div
          className="pointer-events-none absolute z-10 rounded-lg border border-neutral-200 px-3 py-2 shadow-lg"
          style={{
            background: TOOLTIP_BG,
            left: `${(scaleX(hoveredIndex!) / svgWidth) * 100}%`,
            top: `${Math.min(
              scaleY(Math.max(...activeKeys.map((k) => (k === 'y' ? hoveredPoint.y : hoveredPoint.y2 ?? 0)))),
              height - 80,
            )}px`,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <p className="text-xs font-medium text-neutral-500">{hoveredPoint.x}</p>
          {series.map((s) => {
            const v = s.dataKey === 'y' ? hoveredPoint.y : hoveredPoint.y2 ?? 0;
            const formatted = formatTooltip
              ? formatTooltip(v, s.label)
              : formatY
                ? `${s.label}: ${formatY(v)}`
                : `${s.label}: ${v.toLocaleString()}`;
            return (
              <p
                key={s.dataKey}
                className="text-sm font-bold"
                style={{ color: s.color }}
              >
                {formatted}
              </p>
            );
          })}
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox={`0 0 ${svgWidth} ${height}`}
        className="w-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        role="img"
        aria-label={ariaLabel || title || 'Line chart'}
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
              {formatY ? formatY(tick) : tick >= 1000 ? `${(tick / 1000).toFixed(0)}k` : tick}
            </text>
          </g>
        ))}

        {/* X-axis labels */}
        {data.map(
          (d, i) =>
            i % labelStep === 0 && (
              <text
                key={`x-${i}`}
                x={scaleX(i)}
                y={height - 6}
                textAnchor="middle"
                className="text-[10px]"
                fill={TEXT_COLOR}
              >
                {d.x.length > 10 ? d.x.slice(0, 10) : d.x}
              </text>
            ),
        )}

        {/* Defs for area gradients */}
        <defs>
          {series.map(
            (s) =>
              s.showArea && (
                <linearGradient
                  key={s.dataKey}
                  id={`area-${s.dataKey}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.2} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ),
          )}
        </defs>

        {/* Area fills */}
        {series.map(
          (s) =>
            s.showArea && (
              <path
                key={`area-${s.dataKey}`}
                d={buildArea(s)}
                fill={`url(#area-${s.dataKey})`}
              />
            ),
        )}

        {/* Lines */}
        {series.map((s) => {
          const points = data
            .map((d, i) => {
              const v = s.dataKey === 'y' ? d.y : d.y2 ?? 0;
              return `${scaleX(i)},${scaleY(v)}`;
            })
            .join(' ');
          return (
            <polyline
              key={s.dataKey}
              points={points}
              fill="none"
              stroke={s.color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.strokeDasharray}
              className="transition-all duration-200"
            />
          );
        })}

        {/* Hover indicators */}
        {hoveredIndex !== null &&
          series.map((s) => {
            const v = s.dataKey === 'y' ? data[hoveredIndex!].y : data[hoveredIndex!].y2 ?? 0;
            return (
              <g key={`hover-${s.dataKey}`}>
                <circle
                  cx={scaleX(hoveredIndex!)}
                  cy={scaleY(v)}
                  r="4"
                  fill={s.color}
                  stroke="white"
                  strokeWidth="2"
                  className="transition-all duration-150"
                />
                <line
                  x1={scaleX(hoveredIndex!)}
                  y1={padding.top}
                  x2={scaleX(hoveredIndex!)}
                  y2={padding.top + chartH}
                  stroke={s.color}
                  strokeWidth="1"
                  strokeDasharray="3 2"
                  opacity="0.35"
                />
              </g>
            );
          })}
      </svg>
    </div>
  );
}
