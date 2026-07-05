'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Users,
  Eye,
  BarChart3,
  PieChart,
  Activity,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import SalesTrendChart from '@/components/admin/SalesTrendChart';
import TrafficChart from '@/components/admin/TrafficChart';
import ConversionFunnel from '@/components/admin/ConversionFunnel';
import {
  getAnalyticsData,
  getSalesTrendData,
  getVisitorStatsData,
} from '@/lib/actions/admin-analytics-actions';

// ── Types ──────────────────────────────────────────────────────────

type DateRange = '7d' | '30d' | '90d';

const DATE_RANGE_TABS: { key: DateRange; label: string; days: number }[] = [
  { key: '7d', label: '7 Days', days: 7 },
  { key: '30d', label: '30 Days', days: 30 },
  { key: '90d', label: '90 Days', days: 90 },
];

interface KpiCardRaw {
  label: string;
  value: string;
  change: string;
  changeDirection: 'up' | 'down';
}

interface KpiCardData extends KpiCardRaw {
  icon: React.FC<{ className?: string }>;
  colorClass: string;
}

interface AnalyticsData {
  kpiCards: KpiCardRaw[];
  popularProducts: Array<{ name: string; unitsSold: number; revenue: number }>;
  conversionFunnel: Array<{ label: string; count: number; percentage: number }>;
}

// ── Format helpers ─────────────────────────────────────────────────

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

// ── Skeleton Components ───────────────────────────────────────────

function KpiCardsSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="relative overflow-hidden">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <div className="mt-3 space-y-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-3 w-14" />
          </div>
          <div className="mt-2">
            <Skeleton className="h-3 w-28" />
          </div>
        </Card>
      ))}
    </>
  );
}

function ChartSkeleton({ height = 'h-64' }: { height?: string }) {
  return (
    <Card className={cn('flex flex-col', height)}>
      <Skeleton className="mb-4 h-4 w-32" />
      <div className="flex flex-1 items-center justify-center rounded-lg bg-neutral-50">
        <div className="w-full space-y-3 px-8">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-4/6" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-full" />
        </div>
      </div>
    </Card>
  );
}

function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-8 w-full" />
      ))}
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────

export default function AdminAnalyticsPage() {
  const [selectedRange, setSelectedRange] = useState<DateRange>('30d');
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Data state
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [salesTrend, setSalesTrend] = useState<
    Array<{ date: string; count: number; revenue: number }>
  >([]);
  const [visitorStats, setVisitorStats] = useState<
    Array<{ date: string; visits: number; uniqueSessions: number }>
  >([]);

  const days = DATE_RANGE_TABS.find((t) => t.key === selectedRange)?.days ?? 30;

  const fetchAnalytics = useCallback(async (rangeDays: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAnalyticsData(rangeDays);
      if (result.success && result.data) {
        setAnalyticsData(result.data);
      } else {
        setError(result.error ?? 'Failed to load analytics');
      }
    } catch {
      setError('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCharts = useCallback(async (rangeDays: number) => {
    setChartLoading(true);
    try {
      const [salesResult, visitorResult] = await Promise.all([
        getSalesTrendData(rangeDays),
        getVisitorStatsData(rangeDays),
      ]);

      if (salesResult.success && salesResult.data) {
        setSalesTrend(salesResult.data);
      }
      if (visitorResult.success && visitorResult.data) {
        setVisitorStats(visitorResult.data);
      }
    } catch {
      // Charts silently fall back to empty
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics(days);
    fetchCharts(days);
  }, [days, fetchAnalytics, fetchCharts]);

  const handleRangeChange = useCallback(
    (range: DateRange) => {
      setSelectedRange(range);
    },
    [],
  );

  const handleRefresh = useCallback(() => {
    fetchAnalytics(days);
    fetchCharts(days);
  }, [days, fetchAnalytics, fetchCharts]);

  const kpiCards = analyticsData?.kpiCards ?? [];
  const popularProducts = analyticsData?.popularProducts ?? [];
  const conversionFunnel = analyticsData?.conversionFunnel ?? [];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Analytics</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Track performance, trends, and customer behavior
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Date range tabs */}
          <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5">
            {DATE_RANGE_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleRangeChange(tab.key)}
                className={cn(
                  'focus-ring rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
                  selectedRange === tab.key
                    ? 'bg-accent-600 text-white'
                    : 'text-neutral-600 hover:text-neutral-900',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Refresh button */}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || chartLoading}
            className="focus-ring inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 disabled:opacity-50"
            aria-label="Refresh analytics data"
          >
            <RefreshCw
              className={cn('h-4 w-4', (loading || chartLoading) && 'animate-spin')}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
          <button
            type="button"
            onClick={() => fetchAnalytics(days)}
            className="ml-2 font-medium underline underline-offset-2 hover:text-rose-800"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {loading ? (
          <KpiCardsSkeleton />
        ) : (
          kpiCards.length > 0
            ? (() => {
                const KPI_ICONS: Record<string, { icon: React.FC<{ className?: string }>; colorClass: string }> = {
                  'Total Revenue': { icon: DollarSign, colorClass: 'bg-emerald-100 text-emerald-600' },
                  'Total Orders': { icon: ShoppingCart, colorClass: 'bg-sky-100 text-sky-600' },
                  'New Customers': { icon: Users, colorClass: 'bg-violet-100 text-violet-600' },
                  'Conversion Rate': { icon: TrendingUp, colorClass: 'bg-amber-100 text-amber-600' },
                  'Page Views': { icon: Eye, colorClass: 'bg-amber-100 text-amber-600' },
                  'Avg. Order Value': { icon: Activity, colorClass: 'bg-indigo-100 text-indigo-600' },
                };
                return kpiCards.map((metric) => {
                  const meta = KPI_ICONS[metric.label] ?? { icon: DollarSign, colorClass: 'bg-neutral-100 text-neutral-600' };
                  const Icon = meta.icon;
                  return (
                    <Card key={metric.label} className="relative overflow-hidden">
                      <div className="flex items-start justify-between">
                        <div className={cn('rounded-lg p-2.5', meta.colorClass)}>
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="text-xl font-bold text-neutral-900 truncate">
                          {metric.value}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500">{metric.label}</p>
                      </div>
                      <div className="mt-2">
                        <span
                          className={cn(
                            'text-xs font-medium',
                            metric.changeDirection === 'up'
                              ? 'text-emerald-600'
                              : 'text-rose-600',
                          )}
                        >
                          {metric.change}
                        </span>
                        <span className="text-xs text-neutral-400 ml-1">
                          vs prev period
                        </span>
                      </div>
                    </Card>
                  );
                });
              })()
            : // Fallback cards if service returns empty
              [
                { label: 'Total Revenue', value: 'PKR 0', icon: DollarSign, colorClass: 'bg-emerald-100 text-emerald-600' },
                { label: 'Total Orders', value: '0', icon: ShoppingCart, colorClass: 'bg-sky-100 text-sky-600' },
                { label: 'New Customers', value: '0', icon: Users, colorClass: 'bg-violet-100 text-violet-600' },
                { label: 'Conversion Rate', value: '0%', icon: TrendingUp, colorClass: 'bg-amber-100 text-amber-600' },
                { label: 'Page Views', value: '0', icon: Eye, colorClass: 'bg-amber-100 text-amber-600' },
                { label: 'Avg. Order Value', value: 'PKR 0', icon: Activity, colorClass: 'bg-indigo-100 text-indigo-600' },
              ].map((metric) => {
                const Icon = metric.icon;
                return (
                  <Card key={metric.label} className="relative overflow-hidden">
                    <div className={cn('rounded-lg p-2.5', metric.colorClass)}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="mt-3">
                      <p className="text-xl font-bold text-neutral-900 truncate">
                        {metric.value}
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500">{metric.label}</p>
                    </div>
                  </Card>
                );
              })
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {chartLoading ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <>
            <TrafficChart
              data={visitorStats}
              title="Traffic Overview"
              height={280}
            />
            <SalesTrendChart
              data={salesTrend}
              title="Sales Trend"
              height={280}
              showCount
            />
          </>
        )}
      </div>

      {/* Popular Products */}
      <Card>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          Popular Products
        </h3>
        {loading ? (
          <TableSkeleton rows={5} />
        ) : popularProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200">
                  <th className="pb-3 pr-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">#</th>
                  <th className="pb-3 pr-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">Product</th>
                  <th className="pb-3 pr-4 text-xs font-semibold uppercase tracking-wider text-neutral-500 text-right">Units Sold</th>
                  <th className="pb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {popularProducts.map((product, i) => (
                  <tr key={product.name} className="border-b border-neutral-100 last:border-b-0">
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                          i === 0
                            ? 'bg-amber-100 text-amber-700'
                            : i === 1
                              ? 'bg-neutral-100 text-neutral-600'
                              : i === 2
                                ? 'bg-orange-100 text-orange-700'
                                : 'text-neutral-400',
                        )}
                      >
                        {i + 1}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-medium text-neutral-900">{product.name}</td>
                    <td className="py-3 pr-4 text-right font-medium text-neutral-900">
                      {product.unitsSold}
                    </td>
                    <td className="py-3 text-right font-medium text-neutral-900">
                      {formatPrice(product.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <BarChart3 className="mb-2 h-8 w-8 text-neutral-300" aria-hidden="true" />
            <p className="text-sm text-neutral-400">No product data available yet</p>
          </div>
        )}
      </Card>

      {/* Conversion Funnel */}
      <ConversionFunnel
        stages={conversionFunnel}
        title="Conversion Funnel"
      />
    </div>
  );
}
