'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Edit3, ToggleLeft, ToggleRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/admin/DataTable';

// ── Mock Data ──────────────────────────────────────────────────────────

interface MockDeal {
  id: string;
  title: string;
  type: 'percentage' | 'fixed' | 'bundle' | 'flash_sale';
  discountValue: number;
  minPurchase: number;
  startDate: string;
  endDate: string;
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

const MOCK_DEALS: MockDeal[] = [
  { id: '1', title: 'Summer Sale 2025', type: 'percentage', discountValue: 25, minPurchase: 0, startDate: '2025-06-01', endDate: '2025-08-31', isActive: true },
  { id: '2', title: 'Buy 2 Get 1 Free', type: 'bundle', discountValue: 100, minPurchase: 2, startDate: '2025-01-01', endDate: '2025-12-31', isActive: true },
  { id: '3', title: 'Flash Friday', type: 'flash_sale', discountValue: 40, minPurchase: 0, startDate: '2025-02-07', endDate: '2025-02-07', isActive: false },
  { id: '4', title: 'New User Discount', type: 'fixed', discountValue: 1000, minPurchase: 10000, startDate: '2025-01-01', endDate: '2025-06-30', isActive: true },
  { id: '5', title: 'Winter Clearance', type: 'percentage', discountValue: 50, minPurchase: 0, startDate: '2025-01-01', endDate: '2025-02-28', isActive: false },
];

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export default function AdminDealsPage() {
  const [deals, setDeals] = useState(MOCK_DEALS);

  const toggleActive = (id: string) => {
    setDeals((prev) =>
      prev.map((d) => (d.id === id ? { ...d, isActive: !d.isActive } : d)),
    );
  };

  const columns: Column<MockDeal>[] = [
    {
      key: 'title',
      label: 'Deal',
      render: (item) => <span className="font-medium text-neutral-900">{item.title}</span>,
    },
    {
      key: 'type',
      label: 'Type',
      render: (item) => (
        <Badge variant={DEAL_TYPE_VARIANT[item.type]}>{DEAL_TYPE_LABEL[item.type]}</Badge>
      ),
    },
    {
      key: 'discountValue',
      label: 'Discount',
      render: (item) => (
        <span className="font-semibold text-neutral-900">
          {item.type === 'percentage' ? `${item.discountValue}%` : formatPrice(item.discountValue)}
        </span>
      ),
    },
    {
      key: 'minPurchase',
      label: 'Min. Purchase',
      hideOnTablet: true,
      render: (item) => (
        <span className="text-neutral-500 text-sm">
          {item.minPurchase > 0 ? formatPrice(item.minPurchase) : '—'}
        </span>
      ),
    },
    {
      key: 'startDate',
      label: 'Start',
      hideOnMobile: true,
      render: (item) => <span className="text-neutral-500 text-sm">{item.startDate}</span>,
    },
    {
      key: 'endDate',
      label: 'End',
      hideOnMobile: true,
      render: (item) => <span className="text-neutral-500 text-sm">{item.endDate}</span>,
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
              toggleActive(item.id);
            }}
            className={cn(
              'focus-ring inline-flex items-center justify-center rounded-lg p-1.5 transition-colors',
              item.isActive
                ? 'text-emerald-500 hover:bg-emerald-50'
                : 'text-neutral-400 hover:bg-neutral-100',
            )}
            aria-label={item.isActive ? 'Deactivate deal' : 'Activate deal'}
            title={item.isActive ? 'Deactivate' : 'Activate'}
          >
            {item.isActive ? (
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
          <h1 className="text-2xl font-bold text-neutral-900">Deals &amp; Promotions</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage discounts, bundles, and flash sales — {deals.filter((d) => d.isActive).length} active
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
          { label: 'Active Deals', value: deals.filter((d) => d.isActive).length, color: 'text-emerald-600' },
          { label: 'Inactive', value: deals.filter((d) => !d.isActive).length, color: 'text-neutral-500' },
          { label: 'Percentage', value: deals.filter((d) => d.type === 'percentage').length, color: 'text-sky-600' },
          { label: 'Flash Sales', value: deals.filter((d) => d.type === 'flash_sale').length, color: 'text-rose-600' },
        ].map((stat) => (
          <Card key={stat.label}>
            <p className={cn('text-2xl font-bold', stat.color)}>{stat.value}</p>
            <p className="text-xs text-neutral-500">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Table */}
      <DataTable<MockDeal>
        columns={columns}
        data={deals}
        rowKey={(d) => d.id}
        emptyHeadline="No deals created"
        emptyMessage="Create your first promotional deal to get started."
      />
    </div>
  );
}
