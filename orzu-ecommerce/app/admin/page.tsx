'use client';

import React from 'react';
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
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/Card';

// ── Mock KPI Data ─────────────────────────────────────────────────────

interface KpiMetric {
  label: string;
  value: string;
  icon: React.FC<{ className?: string }>;
  trend: { direction: 'up' | 'down'; value: string };
  colorClass: string;
}

const KPI_METRICS: KpiMetric[] = [
  {
    label: 'Total Sales',
    value: 'PKR 4,280,000',
    icon: DollarSign,
    trend: { direction: 'up', value: '12.5%' },
    colorClass: 'bg-emerald-100 text-emerald-600',
  },
  {
    label: 'Total Orders',
    value: '1,284',
    icon: ShoppingCart,
    trend: { direction: 'up', value: '8.2%' },
    colorClass: 'bg-sky-100 text-sky-600',
  },
  {
    label: 'Active Products',
    value: '342',
    icon: Package,
    trend: { direction: 'up', value: '3.1%' },
    colorClass: 'bg-accent-100 text-accent-600',
  },
  {
    label: 'Total Customers',
    value: '892',
    icon: Users,
    trend: { direction: 'up', value: '15.3%' },
    colorClass: 'bg-violet-100 text-violet-600',
  },
  {
    label: 'Conversion Rate',
    value: '3.8%',
    icon: TrendingUp,
    trend: { direction: 'down', value: '0.4%' },
    colorClass: 'bg-amber-100 text-amber-600',
  },
  {
    label: 'Return Rate',
    value: '2.1%',
    icon: TrendingDown,
    trend: { direction: 'down', value: '0.3%' },
    colorClass: 'bg-rose-100 text-rose-600',
  },
];

// ── Placeholder Chart ──────────────────────────────────────────────────

function ChartPlaceholder({
  title,
  icon: Icon,
  height = 'h-64',
}: {
  title: string;
  icon: React.FC<{ className?: string }>;
  height?: string;
}) {
  return (
    <Card className={cn('flex flex-col', height)}>
      <div className="mb-4 flex items-center gap-2">
        <Icon className="h-5 w-5 text-neutral-400" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-neutral-700">{title}</h3>
      </div>
      <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-neutral-300" aria-hidden="true" />
          <p className="mt-2 text-sm text-neutral-400">Chart coming soon</p>
        </div>
      </div>
    </Card>
  );
}

// ── Page ───────────────────────────────────────────────────────────────

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Welcome back, Admin. Here&apos;s what&apos;s happening with your store.
        </p>
      </div>

      {/* KPI Cards grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {KPI_METRICS.map((metric) => {
          const Icon = metric.icon;
          const TrendIcon = metric.trend.direction === 'up' ? ArrowUpRight : ArrowDownRight;
          const trendColor = metric.trend.direction === 'up' ? 'text-emerald-600' : 'text-rose-600';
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
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartPlaceholder
          title="Sales Trend"
          icon={BarChart3}
        />
        <ChartPlaceholder
          title="Category Distribution"
          icon={PieChart}
        />
      </div>

      {/* Recent activity summary */}
      <Card>
        <h3 className="mb-4 text-sm font-semibold text-neutral-700">Quick Stats</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Pending Orders', value: '23', color: 'text-amber-600' },
            { label: 'Low Stock Items', value: '8', color: 'text-rose-600' },
            { label: 'New Today', value: '15', color: 'text-emerald-600' },
            { label: 'Return Requests', value: '4', color: 'text-sky-600' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg bg-neutral-50 p-3 text-center">
              <p className={cn('text-lg font-bold', stat.color)}>{stat.value}</p>
              <p className="text-xs text-neutral-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
