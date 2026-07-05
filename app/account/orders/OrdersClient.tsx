'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Package, ArrowRight, AlertCircle } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { getMyOrdersAction } from '@/lib/actions';
import { formatDate, formatPrice } from '@/lib/utils';

interface OrderRow {
  id: string;
  orderNumber: string;
  createdAt: Date;
  status: string;
  total: number;
  itemCount: number;
}

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'info' | 'default' | 'danger'> = {
  delivered: 'success',
  pending: 'warning',
  processing: 'info',
  shipped: 'info',
  cancelled: 'danger',
  returned: 'default',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export default function OrdersClient() {
  const { data: session, status: sessionStatus } = useSession();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getMyOrdersAction();

    if (result.success && result.data) {
      setOrders(result.data);
    } else {
      setError(result.error ?? 'Failed to load orders');
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      fetchOrders();
    }
  }, [sessionStatus, fetchOrders]);

  if (sessionStatus === 'loading' || loading) {
    return (
      <div>
        <Skeleton className="h-9 w-48 mb-6" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Skeleton className="h-5 w-40 mb-2" />
                  <Skeleton className="h-4 w-56" />
                </div>
                <Skeleton className="h-5 w-24" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900 mb-8">
          My Orders
        </h1>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-danger-50">
            <AlertCircle className="h-7 w-7 text-danger-500" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-800">Failed to load orders</h3>
          <p className="mt-1.5 max-w-sm text-sm text-neutral-500">{error}</p>
          <Button variant="primary" className="mt-6" onClick={fetchOrders}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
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
        {orders.map((order) => (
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
                    {STATUS_LABELS[order.status] ?? order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-neutral-500">
                  {formatDate(order.createdAt)} &middot; {order.itemCount} item{order.itemCount !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex items-center gap-4 flex-shrink-0">
                <span className="text-sm font-bold text-neutral-900">
                  {formatPrice(order.total)}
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
