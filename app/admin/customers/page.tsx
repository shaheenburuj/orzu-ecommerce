'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/admin/DataTable';
import { getCustomers } from '@/lib/actions/admin-customer-actions';

// ── Types ──────────────────────────────────────────────────────────────

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  totalSpent: number;
  joinDate: string;
  status: 'active' | 'inactive';
}

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

// ── Page ───────────────────────────────────────────────────────────────

export default function AdminCustomersPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getCustomers({ q: search || undefined, page: 1, limit: 200 });
      if (result.success && result.data) {
        setCustomers(result.data.data);
        setTotalCount(result.data.total);
      } else {
        setError(result.error ?? 'Failed to load customers');
      }
    } catch {
      setError('Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const columns: Column<CustomerRow>[] = [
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
      render: (item) => (
        <span className="text-neutral-500 text-sm">{item.phone || '—'}</span>
      ),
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
        <span className="font-medium text-neutral-900">
          {item.totalSpent > 0 ? formatPrice(item.totalSpent) : '—'}
        </span>
      ),
    },
    {
      key: 'joinDate',
      label: 'Joined',
      hideOnMobile: true,
      render: (item) => (
        <span className="text-neutral-500 text-sm">{item.joinDate}</span>
      ),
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
            Manage your customer base — {loading ? '...' : `${totalCount} total customers`}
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
            {loading ? 'Loading...' : `${customers.length} customer${customers.length !== 1 ? 's' : ''} found`}
          </div>
        </div>
      </Card>

      {/* Error banner */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
          <button
            type="button"
            onClick={fetchCustomers}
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
            <p className="mt-2 text-sm text-neutral-400">Loading customers...</p>
          </div>
        </Card>
      ) : (
        <DataTable<CustomerRow>
          columns={columns}
          data={customers}
          rowKey={(c) => c.id}
          onRowClick={(item) => {
            router.push(`/admin/customers/${item.id}`);
          }}
          emptyHeadline="No customers found"
          emptyMessage={search ? 'Try a different search term.' : 'No customers have registered yet.'}
        />
      )}
    </div>
  );
}
