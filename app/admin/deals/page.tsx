'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Plus, Edit3, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/admin/DataTable';
import {
  getDeals,
  toggleDealAction,
} from '@/lib/actions/admin-deal-actions';

// ── Row type for the admin table ───────────────────────────────────────

interface DealRow {
  id: number;
  title: string;
  type: 'percentage' | 'fixed' | 'bundle' | 'flash_sale';
  discountValue: number;
  minPurchase: number | null;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
}

const DEAL_TYPE_LABEL: Record<string, string> = {
  percentage: '% Off',
  fixed: 'Fixed Amount',
  bundle: 'Bundle',
  flash_sale: 'Flash Sale',
};

const DEAL_TYPE_VARIANT: Record<string, BadgeVariant> = {
  percentage: 'info',
  fixed: 'default',
  bundle: 'warning',
  flash_sale: 'danger',
};

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function AdminDealsPage() {
  const [deals, setDeals] = useState<DealRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const fetchDeals = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getDeals();
      if (result.success && result.data) {
        setDeals(
          result.data.map((d) => ({
            id: d.id,
            title: d.title,
            type: d.type as DealRow['type'],
            discountValue: d.discountValue,
            minPurchase: d.minPurchase,
            startDate: new Date(d.startDate),
            endDate: new Date(d.endDate),
            isActive: d.isActive,
          })),
        );
      }
    } catch (err) {
      console.error('Failed to fetch deals:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  const toggleActive = async (id: number, currentActive: boolean) => {
    setTogglingId(id);
    try {
      const result = await toggleDealAction(id, !currentActive);
      if (result.success) {
        setDeals((prev) =>
          prev.map((d) =>
            d.id === id ? { ...d, isActive: !currentActive } : d,
          ),
        );
      } else {
        console.error('Toggle failed:', result.error);
      }
    } catch (err) {
      console.error('Toggle error:', err);
    } finally {
      setTogglingId(null);
    }
  };

  const activeCount = deals.filter((d) => d.isActive).length;
  const inactiveCount = deals.filter((d) => !d.isActive).length;
  const percentageCount = deals.filter((d) => d.type === 'percentage').length;
  const flashSaleCount = deals.filter((d) => d.type === 'flash_sale').length;

  const columns: Column<DealRow>[] = [
    {
      key: 'title',
      label: 'Deal',
      render: (item) => (
        <span className="font-medium text-neutral-900">{item.title}</span>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (item) => (
        <Badge variant={DEAL_TYPE_VARIANT[item.type]}>
          {DEAL_TYPE_LABEL[item.type]}
        </Badge>
      ),
    },
    {
      key: 'discountValue',
      label: 'Discount',
      render: (item) => (
        <span className="font-semibold text-neutral-900">
          {item.type === 'percentage'
            ? `${item.discountValue}%`
            : formatPrice(item.discountValue)}
        </span>
      ),
    },
    {
      key: 'minPurchase',
      label: 'Min. Purchase',
      hideOnTablet: true,
      render: (item) => (
        <span className="text-neutral-500 text-sm">
          {item.minPurchase && item.minPurchase > 0
            ? formatPrice(item.minPurchase)
            : '—'}
        </span>
      ),
    },
    {
      key: 'startDate',
      label: 'Start',
      hideOnMobile: true,
      render: (item) => (
        <span className="text-neutral-500 text-sm">
          {formatDate(item.startDate)}
        </span>
      ),
    },
    {
      key: 'endDate',
      label: 'End',
      hideOnMobile: true,
      render: (item) => (
        <span className="text-neutral-500 text-sm">
          {formatDate(item.endDate)}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (item) => (
        <Badge variant={item.isActive ? 'success' : 'default'}>
          {item.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (item) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleActive(item.id, item.isActive);
            }}
            disabled={togglingId === item.id}
            className={cn(
              'focus-ring inline-flex items-center justify-center rounded-lg p-1.5 transition-colors',
              item.isActive
                ? 'text-emerald-500 hover:bg-emerald-50'
                : 'text-neutral-400 hover:bg-neutral-100',
              togglingId === item.id && 'opacity-50 cursor-not-allowed',
            )}
            aria-label={
              item.isActive ? 'Deactivate deal' : 'Activate deal'
            }
            title={item.isActive ? 'Deactivate' : 'Activate'}
          >
            {togglingId === item.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : item.isActive ? (
              <ToggleRight className="h-5 w-5" />
            ) : (
              <ToggleLeft className="h-5 w-5" />
            )}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">
            Deals &amp; Promotions
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage discounts, bundles, and flash sales — {activeCount} active
          </p>
        </div>
        <Link href="/admin/deals/new">
          <Button variant="primary" size="md" leftIcon={<Plus className="h-4 w-4" />}>
            New Deal
          </Button>
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Active Deals', value: activeCount, color: 'text-emerald-600' },
          { label: 'Inactive', value: inactiveCount, color: 'text-neutral-500' },
          { label: 'Percentage', value: percentageCount, color: 'text-sky-600' },
          { label: 'Flash Sales', value: flashSaleCount, color: 'text-rose-600' },
        ].map((stat) => (
          <Card key={stat.label}>
            <p className={cn('text-2xl font-bold', stat.color)}>{stat.value}</p>
            <p className="text-xs text-neutral-500">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Table */}
      <DataTable<DealRow>
        columns={columns}
        data={deals}
        loading={loading}
        rowKey={(d) => d.id}
        emptyHeadline="No deals created"
        emptyMessage="Create your first promotional deal to get started."
      />
    </div>
  );
}
