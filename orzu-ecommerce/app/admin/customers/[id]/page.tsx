'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Phone, ShoppingBag, MapPin, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

// ── Mock Data ──────────────────────────────────────────────────────────

interface MockAddress {
  label: string;
  street: string;
  city: string;
  province: string;
  phone: string;
  isDefault: boolean;
}

interface MockOrder {
  id: string;
  orderNumber: string;
  date: string;
  total: number;
  status: string;
}

interface MockCustomerDetail {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive';
  ordersCount: number;
  totalSpent: number;
  joinDate: string;
  addresses: MockAddress[];
  recentOrders: MockOrder[];
}

const MOCK_CUSTOMER: MockCustomerDetail = {
  id: '1',
  name: 'Ayesha Khan',
  email: 'ayesha@example.com',
  phone: '+92 300 111 1111',
  status: 'active',
  ordersCount: 12,
  totalSpent: 245000,
  joinDate: '2024-03-15',
  addresses: [
    {
      label: 'Home',
      street: '123, Main Boulevard, Gulberg',
      city: 'Lahore',
      province: 'Punjab',
      phone: '+92 300 111 1111',
      isDefault: true,
    },
    {
      label: 'Office',
      street: '456, Business Avenue, Saddar',
      city: 'Karachi',
      province: 'Sindh',
      phone: '+92 300 111 2222',
      isDefault: false,
    },
  ],
  recentOrders: [
    { id: '1', orderNumber: 'ORZU-A1B2C3', date: '2025-01-15', total: 24500, status: 'delivered' },
    { id: '4', orderNumber: 'ORZU-J0K1L2', date: '2024-12-22', total: 32000, status: 'delivered' },
    { id: '7', orderNumber: 'ORZU-S9T0U1', date: '2024-11-28', total: 21000, status: 'returned' },
  ],
};

const STATUS_VARIANT: Record<string, BadgeVariant> = {
  active: 'success',
  inactive: 'default',
};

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

export default function CustomerDetailPage() {
  const customer = MOCK_CUSTOMER;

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
        <Badge variant={STATUS_VARIANT[customer.status]}>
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {customer.addresses.map((addr, i) => (
                <div
                  key={i}
                  className={cn(
                    'rounded-lg border p-4',
                    addr.isDefault ? 'border-accent-200 bg-accent-50/50' : 'border-neutral-200',
                  )}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-neutral-700">{addr.label}</span>
                    {addr.isDefault && (
                      <Badge variant="info">Default</Badge>
                    )}
                  </div>
                  <p className="text-sm text-neutral-600">{addr.street}</p>
                  <p className="text-sm text-neutral-600">{addr.city}, {addr.province}</p>
                  <p className="text-sm text-neutral-500 mt-1">{addr.phone}</p>
                </div>
              ))}
            </div>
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
                <span className="text-neutral-700">{customer.phone}</span>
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
                <p className="text-lg font-bold text-neutral-900">{formatPrice(customer.totalSpent)}</p>
                <p className="text-xs text-neutral-500">Total Spent</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
