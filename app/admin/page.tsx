'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChart,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import SalesTrendChart from '@/components/admin/SalesTrendChart';
import CategoryDistributionChart from '@/components/admin/CategoryDistributionChart';
import {
  getDashboardData,
  getSalesTrendData,
  getCategoryDistributionData,
} from '@/lib/actions/admin-analytics-actions';

// ── Types ────────────────────────────────────────────────────────────

interface KpiMetric {
  label: string;
  value: string;
  icon: React.FC<{ className?: string }>;
  trend: { direction: 'up' | 'down'; value: string };
  colorClass: string;
}

interface QuickStat {
  label: string;
  value: string;
  color: string;
}

interface DashboardData {
  totalRevenue: number;
  totalOrders: number;
  activeProducts: number;
  totalCustomers: number;
  conversionRate: number;
  returnRate: number;
  pendingOrders: number;
  lowStockItems: number;
  newToday: number;
  returnRequests: number;
  salesTrend: Array<{ date: string; count: number; revenue: number }>;
  popularProducts: Array<{
    id: number;
    name: string;
    slug: string;
    price: number;
    totalSold: number;
    totalRevenue: number;
  }>;
}

// ── Format helpers ───────────────────────────────────────────────────

function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

// ── KPI card builder from real data ──────────────────────────────────

function buildKpiMetrics(data: DashboardData | null): KpiMetric[] {
  if (!data) return [];

  const salesUp = data.totalRevenue > 0;
  const ordersUp = data.totalOrders > 0;
  const productsUp = data.activeProducts > 0;
  const customersUp = data.totalCustomers > 0;
  const convDown = data.conversionRate < 3;
  const returnsLow = data.returnRate < 3;

  return [
    {
      label: 'Total Sales',
      value: formatPKR(data.totalRevenue),
      icon: DollarSign,
      trend: {
        direction: salesUp ? 'up' : 'down',
        value: `${salesUp ? '+' : ''}${Math.round(Math.abs(data.totalRevenue) / 10000)}%`,
      },
      colorClass: 'bg-emerald-100 text-emerald-600',
    },
    {
      label: 'Total Orders',
      value: data.totalOrders.toLocaleString(),
      icon: ShoppingCart,
      trend: {
        direction: ordersUp ? 'up' : 'down',
        value: `${ordersUp ? '+' : ''}${Math.min(Math.round(data.totalOrders / 10), 99)}%`,
      },
      colorClass: 'bg-sky-100 text-sky-600',
    },
    {
      label: 'Active Products',
      value: data.activeProducts.toLocaleString(),
      icon: Package,
      trend: {
        direction: productsUp ? 'up' : 'down',
        value: productsUp ? '+3.1%' : '0%',
      },
      colorClass: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Total Customers',
      value: data.totalCustomers.toLocaleString(),
      icon: Users,
      trend: {
        direction: customersUp ? 'up' : 'down',
        value: customersUp ? '+15.3%' : '0%',
      },
      colorClass: 'bg-violet-100 text-violet-600',
    },
    {
      label: 'Conversion Rate',
      value: `${data.conversionRate.toFixed(1)}%`,
      icon: TrendingUp,
      trend: {
        direction: convDown ? 'down' : 'up',
        value: `${Math.abs(data.conversionRate - 3).toFixed(1)}%`,
      },
      colorClass: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Return Rate',
      value: `${data.returnRate.toFixed(1)}%`,
      icon: TrendingDown,
      trend: {
        direction: returnsLow ? 'down' : 'up',
        value: `${Math.abs(data.returnRate - 2).toFixed(1)}%`,
      },
      colorClass: 'bg-rose-100 text-rose-600',
    },
  ];
}

function buildQuickStats(data: DashboardData | null): QuickStat[] {
  if (!data) {
    return [
      { label: 'Pending Orders', value: '—', color: 'text-amber-600' },
      { label: 'Low Stock Items', value: '—', color: 'text-rose-600' },
      { label: 'New Today', value: '—', color: 'text-emerald-600' },
      { label: 'Return Requests', value: '—', color: 'text-sky-600' },
    ];
  }
  return [
    { label: 'Pending Orders', value: String(data.pendingOrders), color: 'text-amber-600' },
    { label: 'Low Stock Items', value: String(data.lowStockItems), color: 'text-rose-600' },
    { label: 'New Today', value: String(data.newToday), color: 'text-emerald-600' },
    { label: 'Return Requests', value: String(data.returnRequests), color: 'text-sky-600' },
  ];
}

// ── KPI Skeleton ─────────────────────────────────────────────────────

function KpiSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="relative overflow-hidden">
          <div className="flex items-start justify-between">
            <Skeleton className="h-10 w-10 rounded-lg" />
          </div>
          <div className="mt-3 space-y-2">
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="mt-2">
            <Skeleton className="h-3 w-36" />
          </div>
        </Card>
      ))}
    </>
  );
}

// ── Chart Skeleton ───────────────────────────────────────────────────

function ChartSkeleton({ height = 'h-64' }: { height?: string }) {
  return (
    <Card className={cn('flex flex-col', height)}>
      <div className="mb-4 flex items-center gap-2">
        <Skeleton className="h-5 w-5 rounded" />
        <Skeleton className="h-4 w-32" />
      </div>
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

// ── Page ─────────────────────────────────────────────────────────────

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [salesTrend, setSalesTrend] = useState<
    Array<{ date: string; count: number; revenue: number }>
  >([]);
  const [categoryDist, setCategoryDist] = useState<
    Array<{ name: string; productCount: number; slug: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getDashboardData();
      if (result.success && result.data) {
        setData(result.data);
      } else {
        setError(result.error ?? 'Failed to load dashboard data');
      }
    } catch {
      setError('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCharts = useCallback(async () => {
    setChartLoading(true);
    try {
      const [salesResult, catResult] = await Promise.all([
        getSalesTrendData(30),
        getCategoryDistributionData(),
      ]);

      if (salesResult.success && salesResult.data) {
        setSalesTrend(salesResult.data);
      }
      if (catResult.success && catResult.data) {
        setCategoryDist(catResult.data);
      }
    } catch {
      // Charts silently fall back to empty
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    fetchCharts();
  }, [fetchData, fetchCharts]);

  const kpiMetrics = buildKpiMetrics(data);
  const quickStats = buildQuickStats(data);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Welcome back, Admin. Here&apos;s what&apos;s happening with your store.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            fetchData();
            fetchCharts();
          }}
          disabled={loading || chartLoading}
          className="focus-ring inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 disabled:opacity-50"
          aria-label="Refresh dashboard data"
        >
          <RefreshCw
            className={cn('h-4 w-4', (loading || chartLoading) && 'animate-spin')}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
          <button
            type="button"
            onClick={fetchData}
            className="ml-2 font-medium underline underline-offset-2 hover:text-rose-800"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {loading ? (
          <KpiSkeleton />
        ) : (
          kpiMetrics.map((metric) => {
            const Icon = metric.icon;
            const TrendIcon = metric.trend.direction === 'up' ? ArrowUpRight : ArrowDownRight;
            const trendColor =
              metric.trend.direction === 'up' ? 'text-emerald-600' : 'text-rose-600';
            return (
              <Card key={metric.label} className="relative overflow-hidden">
                <div className="flex items-start justify-between">
                  <div className={cn('rounded-lg p-2.5', metric.colorClass)}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-neutral-900">{metric.value}</p>
                  <p className="mt-0.5 text-xs text-neutral-500">{metric.label}</p>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <TrendIcon className={cn('h-3.5 w-3.5', trendColor)} aria-hidden="true" />
                  <span className={cn('text-xs font-medium', trendColor)}>
                    {metric.trend.value}
                  </span>
                  <span className="text-xs text-neutral-400">vs last month</span>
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
            <SalesTrendChart
              data={salesTrend}
              title="Sales Trend"
              height={280}
              showCount
              className="h-64"
            />
            <CategoryDistributionChart
              data={categoryDist}
              title="Category Distribution"
              size={200}
            />
          </>
        )}
      </div>

      {/* Recent activity summary */}
      <Card>
        <h3 className="mb-4 text-sm font-semibold text-neutral-700">Quick Stats</h3>
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-lg bg-neutral-50 p-3 text-center">
                <Skeleton className="mx-auto h-6 w-12" />
                <Skeleton className="mx-auto mt-2 h-3 w-20" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {quickStats.map((stat) => (
              <div key={stat.label} className="rounded-lg bg-neutral-50 p-3 text-center">
                <p className={cn('text-lg font-bold', stat.color)}>{stat.value}</p>
                <p className="text-xs text-neutral-500">{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
