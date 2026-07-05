'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/admin/DataTable';

// ── Mock Data ──────────────────────────────────────────────────────────

type MockOrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';

interface MockOrder {
  id: string;
  orderNumber: string;
  customer: string;
  email: string;
  date: string;
  items: number;
  total: number;
  status: MockOrderStatus;
}

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
];

const STATUS_VARIANT: Record<MockOrderStatus, BadgeVariant> = {
  pending: 'warning',
  processing: 'info',
  shipped: 'default',
  delivered: 'success',
  cancelled: 'danger',
  returned: 'default',
};

const MOCK_ORDERS: MockOrder[] = [
  { id: '1', orderNumber: 'ORZU-A1B2C3', customer: 'Ayesha Khan', email: 'ayesha@example.com', date: '2025-01-15', items: 3, total: 24500, status: 'delivered' },
  { id: '2', orderNumber: 'ORZU-D4E5F6', customer: 'Fatima Ali', email: 'fatima@example.com', date: '2025-01-18', items: 1, total: 8500, status: 'shipped' },
  { id: '3', orderNumber: 'ORZU-G7H8I9', customer: 'Zara Ahmed', email: 'zara@example.com', date: '2025-01-20', items: 2, total: 12700, status: 'processing' },
  { id: '4', orderNumber: 'ORZU-J0K1L2', customer: 'Sana Malik', email: 'sana@example.com', date: '2025-01-22', items: 4, total: 32000, status: 'pending' },
  { id: '5', orderNumber: 'ORZU-M3N4O5', customer: 'Mahnoor Sheikh', email: 'mahnoor@example.com', date: '2025-01-23', items: 1, total: 5500, status: 'cancelled' },
  { id: '6', orderNumber: 'ORZU-P6Q7R8', customer: 'Hira Nawaz', email: 'hira@example.com', date: '2025-01-25', items: 2, total: 16900, status: 'delivered' },
  { id: '7', orderNumber: 'ORZU-S9T0U1', customer: 'Laiba Tariq', email: 'laiba@example.com', date: '2025-01-28', items: 3, total: 21000, status: 'returned' },
  { id: '8', orderNumber: 'ORZU-V2W3X4', customer: 'Eman Riaz', email: 'eman@example.com', date: '2025-02-01', items: 1, total: 6200, status: 'processing' },
];

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

const statusLabel: Record<MockOrderStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export default function AdminOrdersPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filtered = MOCK_ORDERS.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase()) ||
      order.email.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = !statusFilter || order.status === statusFilter;

    const matchesDateFrom = !dateFrom || order.date >= dateFrom;
    const matchesDateTo = !dateTo || order.date <= dateTo;

    return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
  });

  const columns: Column<MockOrder>[] = [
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
          <span className="font-medium text-neutral-900">{item.customer}</span>
          <span className="block text-xs text-neutral-400">{item.email}</span>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      hideOnTablet: true,
      render: (item) => <span className="text-neutral-600">{item.date}</span>,
    },
    {
      key: 'items',
      label: 'Items',
      hideOnMobile: true,
      render: (item) => <span className="text-neutral-600">{item.items} item{item.items !== 1 ? 's' : ''}</span>,
    },
    {
      key: 'total',
      label: 'Total',
      render: (item) => <span className="font-semibold text-neutral-900">{formatPrice(item.total)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <Badge variant={STATUS_VARIANT[item.status]}>{statusLabel[item.status]}</Badge>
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
            Track and manage customer orders — {MOCK_ORDERS.length} total
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1">
            <Input
              placeholder="Search by order ID, customer name or email..."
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
          {filtered.length} order{filtered.length !== 1 ? 's' : ''} found
        </div>
      </Card>

      {/* Table */}
      <DataTable<MockOrder>
        columns={columns}
        data={filtered}
        rowKey={(o) => o.id}
        onRowClick={(item) => {
          router.push(`/admin/orders/${item.id}`);
        }}
        emptyHeadline="No orders found"
        emptyMessage={search || statusFilter ? 'Try different filter criteria.' : 'No orders have been placed yet.'}
      />
    </div>
  );
}
