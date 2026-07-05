'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/admin/DataTable';

// ── Mock Data ──────────────────────────────────────────────────────────

interface MockCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  totalSpent: number;
  joinDate: string;
  status: 'active' | 'inactive';
}

const MOCK_CUSTOMERS: MockCustomer[] = [
  { id: '1', name: 'Ayesha Khan', email: 'ayesha@example.com', phone: '+92 300 111 1111', orders: 12, totalSpent: 245000, joinDate: '2024-03-15', status: 'active' },
  { id: '2', name: 'Fatima Ali', email: 'fatima@example.com', phone: '+92 321 222 2222', orders: 8, totalSpent: 112000, joinDate: '2024-05-20', status: 'active' },
  { id: '3', name: 'Zara Ahmed', email: 'zara@example.com', phone: '+92 333 333 3333', orders: 5, totalSpent: 68500, joinDate: '2024-07-10', status: 'active' },
  { id: '4', name: 'Sana Malik', email: 'sana@example.com', phone: '+92 345 444 4444', orders: 15, totalSpent: 320000, joinDate: '2024-01-05', status: 'active' },
  { id: '5', name: 'Mahnoor Sheikh', email: 'mahnoor@example.com', phone: '+92 367 555 5555', orders: 3, totalSpent: 22500, joinDate: '2025-01-22', status: 'active' },
  { id: '6', name: 'Hira Nawaz', email: 'hira@example.com', phone: '+92 312 666 6666', orders: 20, totalSpent: 410000, joinDate: '2024-02-14', status: 'active' },
  { id: '7', name: 'Laiba Tariq', email: 'laiba@example.com', phone: '+92 398 777 7777', orders: 0, totalSpent: 0, joinDate: '2025-02-01', status: 'inactive' },
  { id: '8', name: 'Eman Riaz', email: 'eman@example.com', phone: '+92 301 888 8888', orders: 6, totalSpent: 89000, joinDate: '2024-09-18', status: 'active' },
];

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export default function AdminCustomersPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const filtered = MOCK_CUSTOMERS.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search),
  );

  const columns: Column<MockCustomer>[] = [
    {
      key: 'name',
      label: 'Customer',
      render: (item) => (
        <div>
          <span className="font-medium text-neutral-900">{item.name}</span>
          <span className="block text-xs text-neutral-400">{item.email}</span>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      hideOnTablet: true,
      render: (item) => <span className="text-neutral-500 text-sm">{item.phone}</span>,
    },
    {
      key: 'orders',
      label: 'Orders',
      hideOnMobile: true,
      render: (item) => (
        <span className="font-medium text-neutral-900">{item.orders}</span>
      ),
    },
    {
      key: 'totalSpent',
      label: 'Total Spent',
      render: (item) => (
        <span className="font-medium text-neutral-900">{item.totalSpent > 0 ? formatPrice(item.totalSpent) : '—'}</span>
      ),
    },
    {
      key: 'joinDate',
      label: 'Joined',
      hideOnMobile: true,
      render: (item) => <span className="text-neutral-500 text-sm">{item.joinDate}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <Badge variant={item.status === 'active' ? 'success' : 'default'}>
          {item.status === 'active' ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Customers</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage your customer base — {MOCK_CUSTOMERS.length} total customers
          </p>
        </div>
      </div>

      {/* Search */}
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <Input
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            {filtered.length} customer{filtered.length !== 1 ? 's' : ''} found
          </div>
        </div>
      </Card>

      {/* Table */}
      <DataTable<MockCustomer>
        columns={columns}
        data={filtered}
        rowKey={(c) => c.id}
        onRowClick={(item) => {
          router.push(`/admin/customers/${item.id}`);
        }}
        emptyHeadline="No customers found"
        emptyMessage={search ? 'Try a different search term.' : 'No customers have registered yet.'}
      />
    </div>
  );
}
