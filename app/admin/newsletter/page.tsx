'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Loader2, Mail, CheckCircle, XCircle } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/admin/DataTable';
import { getNewsletterSubscribers } from '@/lib/actions/admin-newsletter-actions';
import { formatDateTime } from '@/lib/utils';
import type { NewsletterSubscriber } from '@/lib/schema';

export default function AdminNewsletterPage() {
  const [search, setSearch] = useState('');
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const fetchSubscribers = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getNewsletterSubscribers();
      if (result.success && result.data) {
        setSubscribers(result.data);
        setTotalCount(result.data.length);
      }
    } catch (err) {
      console.error('Failed to load subscribers', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscribers();
  }, [fetchSubscribers]);

  const activeCount = subscribers.filter((s) => s.isActive).length;
  const inactiveCount = subscribers.filter((s) => !s.isActive).length;

  const filtered = search
    ? subscribers.filter((s) =>
        s.email.toLowerCase().includes(search.toLowerCase()),
      )
    : subscribers;

  const columns: Column<NewsletterSubscriber>[] = [
    {
      key: 'email',
      label: 'Email',
      render: (item) => (
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-neutral-400" aria-hidden="true" />
          <span className="font-medium text-neutral-900">{item.email}</span>
        </div>
      ),
    },
    {
      key: 'subscribedAt',
      label: 'Subscribed Date',
      render: (item) => (
        <span className="text-neutral-600 text-sm">
          {formatDateTime(item.subscribedAt)}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (item) =>
        item.isActive ? (
          <Badge variant="success" className="inline-flex items-center gap-1">
            <CheckCircle className="h-3 w-3" aria-hidden="true" />
            Active
          </Badge>
        ) : (
          <Badge variant="default" className="inline-flex items-center gap-1">
            <XCircle className="h-3 w-3" aria-hidden="true" />
            Inactive
          </Badge>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Newsletter</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage email subscribers — {loading ? '...' : `${totalCount} total subscribers`}
          </p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-50 text-accent-600">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">
                {loading ? '...' : totalCount}
              </p>
              <p className="text-xs text-neutral-500">Total Subscribers</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success-50 text-success-600">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">
                {loading ? '...' : activeCount}
              </p>
              <p className="text-xs text-neutral-500">Active</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100 text-neutral-400">
              <XCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">
                {loading ? '...' : inactiveCount}
              </p>
              <p className="text-xs text-neutral-500">Inactive</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <Input
              placeholder="Search by email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            {loading ? 'Loading...' : `${filtered.length} subscriber${filtered.length !== 1 ? 's' : ''} found`}
          </div>
        </div>
      </Card>

      {/* Table */}
      {loading ? (
        <Card className="flex items-center justify-center p-12">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-neutral-300" aria-hidden="true" />
            <p className="mt-2 text-sm text-neutral-400">Loading subscribers...</p>
          </div>
        </Card>
      ) : (
        <DataTable<NewsletterSubscriber>
          columns={columns}
          data={filtered}
          rowKey={(s) => s.id}
          emptyHeadline="No subscribers found"
          emptyMessage={search ? 'Try a different search term.' : 'No one has subscribed yet.'}
        />
      )}
    </div>
  );
}
