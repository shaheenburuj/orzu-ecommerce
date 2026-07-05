'use client';

import React from 'react';
import Link from 'next/link';
import { Package, ArrowRight } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

// Mock orders (empty for now — will be populated from real data)
const MOCK_ORDERS: {
  id: string;
  orderNumber: string;
  date: string;
  items: number;
  total: number;
  status: string;
}[] = [];

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'info' | 'default' | 'danger'> = {
  delivered: 'success',
  pending: 'warning',
  processing: 'info',
  shipped: 'info',
  cancelled: 'danger',
  returned: 'default',
};

export default function OrdersClient() {
  if (MOCK_ORDERS.length === 0) {
    return (
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900 mb-8">
          My Orders
        </h1>
        <EmptyState
          icon={<Package className="h-7 w-7" />}
          headline="No orders yet"
          description="When you place an order, it will appear here."
          actionLabel="Start Shopping"
          onAction={() => (window.location.href = '/products')}
        />
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900 mb-6">
        My Orders
      </h1>

      <div className="space-y-4">
        {MOCK_ORDERS.map((order) => (
          <Link
            key={order.id}
            href={`/account/orders/${order.id}`}
            className="focus-ring block"
          >
            <Card variant="interactive" className="flex items-center justify-between p-4 sm:p-6">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-semibold text-neutral-900">
                    {order.orderNumber}
                  </span>
                  <Badge variant={STATUS_COLORS[order.status] ?? 'default'}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-neutral-500">
                  {order.date} &middot; {order.items} item{order.items !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex items-center gap-4 flex-shrink-0">
                <span className="text-sm font-bold text-neutral-900">
                  Rs. {order.total.toLocaleString()}
                </span>
                <ArrowRight className="h-4 w-4 text-neutral-400" />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
