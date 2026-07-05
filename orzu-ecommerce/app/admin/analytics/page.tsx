'use client';

import React, { useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Users,
  Eye,
  BarChart3,
  PieChart,
  Activity,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

// ── Constants ──────────────────────────────────────────────────────────

type DateRange = '7d' | '30d' | '90d';

const DATE_RANGE_TABS: { key: DateRange; label: string }[] = [
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
  { key: '90d', label: '90 Days' },
];

// ── Mock Data ──────────────────────────────────────────────────────────

interface KpiCardData {
  label: string;
  value: string;
  change: string;
  changeDirection: 'up' | 'down';
  icon: React.FC<{ className?: string }>;
  colorClass: string;
}

const KPI_CARDS: KpiCardData[] = [
  { label: 'Total Revenue', value: 'PKR 1,280,000', change: '+12.5%', changeDirection: 'up', icon: DollarSign, colorClass: 'bg-emerald-100 text-emerald-600' },
  { label: 'Total Orders', value: '384', change: '+8.2%', changeDirection: 'up', icon: ShoppingCart, colorClass: 'bg-sky-100 text-sky-600' },
  { label: 'New Customers', value: '89', change: '+15.3%', changeDirection: 'up', icon: Users, colorClass: 'bg-violet-100 text-violet-600' },
  { label: 'Conversion Rate', value: '3.2%', change: '-0.4%', changeDirection: 'down', icon: TrendingUp, colorClass: 'bg-amber-100 text-amber-600' },
  { label: 'Page Views', value: '48,290', change: '+22.1%', changeDirection: 'up', icon: Eye, colorClass: 'bg-accent-100 text-accent-600' },
  { label: 'Avg. Order Value', value: 'PKR 3,333', change: '+4.1%', changeDirection: 'up', icon: Activity, colorClass: 'bg-indigo-100 text-indigo-600' },
];

interface PopularProduct {
  name: string;
  unitsSold: number;
  revenue: number;
}

const POPULAR_PRODUCTS: PopularProduct[] = [
  { name: 'Elegant Leather Tote', unitsSold: 45, revenue: 382500 },
  { name: 'Chic Crossbody Bag', unitsSold: 32, revenue: 198400 },
  { name: 'Canvas Shoulder Bag', unitsSold: 28, revenue: 154000 },
  { name: 'Classic Clutch Evening', unitsSold: 22, revenue: 105600 },
  { name: 'Mini Sling Bag', unitsSold: 18, revenue: 70200 },
];

const CONVERSION_FUNNEL = [
  { label: 'Visitors', count: 48290, percentage: 100 },
  { label: 'Product Views', count: 18350, percentage: 38 },
  { label: 'Add to Cart', count: 5420, percentage: 11.2 },
  { label: 'Checkout', count: 2310, percentage: 4.8 },
  { label: 'Purchase', count: 1545, percentage: 3.2 },
];

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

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

export default function AdminAnalyticsPage() {
  const [selectedRange, setSelectedRange] = useState<DateRange>('30d');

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

        {/* Date range tabs */}
        <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5">
          {DATE_RANGE_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedRange(tab.key)}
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
      </div>

      {/* KPI Cards grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {KPI_CARDS.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} className="relative overflow-hidden">
              <div className="flex items-start justify-between">
                <div className={cn('rounded-lg p-2.5', metric.colorClass)}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-xl font-bold text-neutral-900 truncate">{metric.value}</p>
                <p className="mt-0.5 text-xs text-neutral-500">{metric.label}</p>
              </div>
              <div className="mt-2">
                <span
                  className={cn(
                    'text-xs font-medium',
                    metric.changeDirection === 'up' ? 'text-emerald-600' : 'text-rose-600',
                  )}
                >
                  {metric.change}
                </span>
                <span className="text-xs text-neutral-400 ml-1">vs prev period</span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartPlaceholder title="Traffic Overview" icon={BarChart3} />
        <ChartPlaceholder title="Sales Trend" icon={TrendingUp} />
      </div>

      {/* Popular Products */}
      <Card>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          Popular Products
        </h3>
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
              {POPULAR_PRODUCTS.map((product, i) => (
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
                  <td className="py-3 pr-4 text-right font-medium text-neutral-900">{product.unitsSold}</td>
                  <td className="py-3 text-right font-medium text-neutral-900">{formatPrice(product.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Conversion Funnel */}
      <Card>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <PieChart className="h-4 w-4" aria-hidden="true" />
          Conversion Funnel
        </h3>

        {/* Desktop: table */}
        <div className="hidden sm:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200">
                <th className="pb-3 pr-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">Stage</th>
                <th className="pb-3 pr-4 text-xs font-semibold uppercase tracking-wider text-neutral-500 text-right">Count</th>
                <th className="pb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {CONVERSION_FUNNEL.map((stage, i) => (
                <tr key={stage.label} className="border-b border-neutral-100 last:border-b-0">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                          i === CONVERSION_FUNNEL.length - 1
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-neutral-100 text-neutral-600',
                        )}
                      >
                        {i + 1}
                      </span>
                      <span className="font-medium text-neutral-900">{stage.label}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-right font-medium text-neutral-900">
                    {stage.count.toLocaleString()}
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-2 flex-1 rounded-full bg-neutral-100 overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-500',
                            i === CONVERSION_FUNNEL.length - 1
                              ? 'bg-emerald-500'
                              : 'bg-accent-500',
                          )}
                          style={{ width: `${stage.percentage * 2}%` }}
                        />
                      </div>
                      <span className="w-12 text-right text-xs font-medium text-neutral-600">
                        {stage.percentage}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile: cards */}
        <div className="space-y-3 sm:hidden">
          {CONVERSION_FUNNEL.map((stage, i) => (
            <div key={stage.label} className="rounded-lg bg-neutral-50 p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold',
                      i === CONVERSION_FUNNEL.length - 1
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-neutral-100 text-neutral-600',
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-neutral-900">{stage.label}</span>
                </div>
                <span className="text-sm font-semibold text-neutral-900">
                  {stage.count.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 flex-1 rounded-full bg-neutral-200 overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      i === CONVERSION_FUNNEL.length - 1 ? 'bg-emerald-500' : 'bg-accent-500',
                    )}
                    style={{ width: `${stage.percentage * 2}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-neutral-500">{stage.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
