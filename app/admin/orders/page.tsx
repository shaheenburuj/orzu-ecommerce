'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/admin/DataTable';
import { getOrders } from '@/lib/actions/admin-order-actions';
import type { Order } from '@/lib/schema';
import { OrderStatus } from '@/lib/types';

// ── Status helpers ─────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
];

const STATUS_VARIANT: Record<string, BadgeVariant> = {
  pending: 'warning',
  processing: 'info',
  shipped: 'default',
  delivered: 'success',
  cancelled: 'danger',
  returned: 'default',
};

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

// ── Page ───────────────────────────────────────────────────────────────

export default function AdminOrdersPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [orders, setOrders] = useState<Order[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getOrders({
        q: search || undefined,
        status: (statusFilter as unknown as OrderStatus) || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        page: 1,
        limit: 200,
      });
      if (result.success && result.data) {
        setOrders(result.data.data);
        setTotalCount(result.data.total);
      } else {
        setError(result.error ?? 'Failed to load orders');
      }
    } catch {
      setError('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, dateFrom, dateTo]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filtered = orders; // server-side filtering already applied
  const displayData = search || statusFilter || dateFrom || dateTo
    ? filtered
    : orders;

  const columns: Column<Order>[] = [
    {
      key: 'orderNumber',
      label: 'Order ID',
      render: (item) => (
        <span className="font-mono text-xs font-medium text-accent-600">{item.orderNumber}</span>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (item) => (
        <div>
          <span className="font-medium text-neutral-900">{item.email}</span>
          <span className="block text-xs text-neutral-400">{item.email}</span>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      hideOnTablet: true,
      render: (item) => (
        <span className="text-neutral-600">{formatDate(item.createdAt)}</span>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      render: (item) => (
        <span className="font-semibold text-neutral-900">{formatPrice(item.total)}</span>
      ),
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      hideOnMobile: true,
      render: (item) => (
        <Badge variant={item.paymentStatus === 'paid' ? 'success' : item.paymentStatus === 'failed' ? 'danger' : 'warning'}>
          {item.paymentStatus}
        </Badge>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <Badge variant={STATUS_VARIANT[item.status] ?? 'default'}>
          {STATUS_LABEL[item.status] ?? item.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Orders</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Track and manage customer orders — {loading ? '...' : `${totalCount} total`}
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1">
            <Input
              placeholder="Search by order ID or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Select
              placeholder="All Statuses"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-40"
            />
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full sm:w-36"
                aria-label="From date"
              />
              <span className="text-neutral-400 text-sm">to</span>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full sm:w-36"
                aria-label="To date"
              />
            </div>
          </div>
        </div>
        <div className="mt-3 text-sm text-neutral-500">
          {loading ? 'Loading...' : `${displayData.length} order${displayData.length !== 1 ? 's' : ''} found`}
        </div>
      </Card>

      {/* Error banner */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
          <button
            type="button"
            onClick={fetchOrders}
            className="ml-2 font-medium underline underline-offset-2 hover:text-rose-800"
          >
            Retry
          </button>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <Card className="flex items-center justify-center p-12">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-neutral-300" aria-hidden="true" />
            <p className="mt-2 text-sm text-neutral-400">Loading orders...</p>
          </div>
        </Card>
      ) : (
        <DataTable<Order>
          columns={columns}
          data={displayData}
          rowKey={(o) => o.id}
          onRowClick={(item) => {
            router.push(`/admin/orders/${item.id}`);
          }}
          emptyHeadline="No orders found"
          emptyMessage={search || statusFilter || dateFrom || dateTo ? 'Try different filter criteria.' : 'No orders have been placed yet.'}
        />
      )}
    </div>
  );
}
