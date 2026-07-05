'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Mail,
  Phone,
  ShoppingBag,
  MapPin,
  Calendar,
  Loader2,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { getCustomerDetail } from '@/lib/actions/admin-customer-actions';

// ── Types ──────────────────────────────────────────────────────────────

interface Address {
  id: number;
  label: string | null;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  isDefault: boolean;
}

interface OrderBrief {
  id: string;
  orderNumber: string;
  date: string;
  total: number;
  status: string;
}

interface CustomerDetail {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive';
  ordersCount: number;
  totalSpent: number;
  joinDate: string;
  addresses: Address[];
  recentOrders: OrderBrief[];
}

// ── Constants ──────────────────────────────────────────────────────────

const ORDER_STATUS_VARIANT: Record<string, BadgeVariant> = {
  pending: 'warning',
  processing: 'info',
  shipped: 'default',
  delivered: 'success',
  cancelled: 'danger',
  returned: 'default',
};

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

// ── Page ───────────────────────────────────────────────────────────────

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = params.id as string;

  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomer = useCallback(async () => {
    if (!customerId) return;
    setLoading(true);
    setError(null);
    try {
      const result = await getCustomerDetail(customerId);
      if (result.success && result.data) {
        setCustomer(result.data);
      } else {
        setError(result.error ?? 'Customer not found');
      }
    } catch {
      setError('Failed to load customer');
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    fetchCustomer();
  }, [fetchCustomer]);

  // ── Loading state ──────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="focus-ring -ml-1 rounded-lg p-1.5 text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Back to customers"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="h-7 w-48 rounded bg-neutral-200 animate-pulse" />
            <div className="mt-1 h-4 w-36 rounded bg-neutral-100 animate-pulse" />
          </div>
        </div>
        <Card className="flex items-center justify-center p-12">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-neutral-300" aria-hidden="true" />
            <p className="mt-2 text-sm text-neutral-400">Loading customer details...</p>
          </div>
        </Card>
      </div>
    );
  }

  // ── Error / not found state ────────────────────────────────────────
  if (error || !customer) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="focus-ring -ml-1 rounded-lg p-1.5 text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Back to customers"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold text-neutral-900">Customer</h1>
        </div>
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <XCircle className="mb-3 h-10 w-10 text-rose-300" aria-hidden="true" />
          <p className="text-lg font-medium text-neutral-900">{error ?? 'Customer not found'}</p>
          <p className="mt-1 text-sm text-neutral-500">
            The customer you are looking for does not exist or has been removed.
          </p>
          <div className="mt-4 flex gap-3">
            <Link href="/admin/customers">
              <Button variant="secondary" size="sm">Back to Customers</Button>
            </Link>
            <Button variant="primary" size="sm" onClick={fetchCustomer}>
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ── Render customer detail ─────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/customers"
          className="focus-ring -ml-1 rounded-lg p-1.5 text-neutral-400 hover:text-neutral-600 transition-colors"
          aria-label="Back to customers"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">{customer.name}</h1>
          <p className="text-sm text-neutral-500">Customer since {customer.joinDate}</p>
        </div>
        <Badge variant={customer.status === 'active' ? 'success' : 'default'}>
          {customer.status === 'active' ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main column — 2/3 */}
        <div className="space-y-6 lg:col-span-2">
          {/* Order History */}
          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Order History
            </h2>
            {customer.recentOrders.length === 0 ? (
              <p className="text-sm text-neutral-400 py-4 text-center">No orders yet.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {customer.recentOrders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/admin/orders/${order.id}`}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0 hover:bg-neutral-50 -mx-4 px-4 rounded transition-colors"
                  >
                    <div>
                      <p className="text-sm font-mono text-accent-600 font-medium">{order.orderNumber}</p>
                      <p className="text-xs text-neutral-400">{order.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-neutral-900">{formatPrice(order.total)}</p>
                      <Badge variant={ORDER_STATUS_VARIANT[order.status] || 'default'} className="capitalize">
                        {order.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {/* Addresses */}
          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Saved Addresses ({customer.addresses.length})
            </h2>
            {customer.addresses.length === 0 ? (
              <p className="text-sm text-neutral-400 py-4 text-center">No saved addresses.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {customer.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={cn(
                      'rounded-lg border p-4',
                      addr.isDefault ? 'border-accent-200 bg-accent-50/50' : 'border-neutral-200',
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium text-neutral-700">
                        {addr.label || 'Address'}
                      </span>
                      {addr.isDefault && (
                        <Badge variant="info">Default</Badge>
                      )}
                    </div>
                    <p className="text-sm text-neutral-600">{addr.street}</p>
                    <p className="text-sm text-neutral-600">
                      {addr.city}, {addr.province}
                    </p>
                    <p className="text-sm text-neutral-500 mt-1">{addr.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar — 1/3 */}
        <div className="space-y-6">
          {/* Info Card */}
          <Card>
            <h2 className="mb-4 text-sm font-semibold text-neutral-700">Customer Info</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                <a href={`mailto:${customer.email}`} className="text-accent-600 hover:underline">
                  {customer.email}
                </a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                <span className="text-neutral-700">{customer.phone || '—'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                <span className="text-neutral-700">Joined {customer.joinDate}</span>
              </div>
            </div>
          </Card>

          {/* Stats Card */}
          <Card>
            <h2 className="mb-4 text-sm font-semibold text-neutral-700">Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-neutral-50 p-3 text-center">
                <p className="text-2xl font-bold text-neutral-900">{customer.ordersCount}</p>
                <p className="text-xs text-neutral-500">Orders</p>
              </div>
              <div className="rounded-lg bg-neutral-50 p-3 text-center">
                <p className="text-lg font-bold text-neutral-900">
                  {customer.totalSpent > 0 ? formatPrice(customer.totalSpent) : '—'}
                </p>
                <p className="text-xs text-neutral-500">Total Spent</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
