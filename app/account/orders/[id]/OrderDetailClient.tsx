'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Truck,
  CheckCircle,
  Circle,
  AlertCircle,
  Package,
  CreditCard,
} from 'lucide-react';
import { formatPrice, formatDate, formatDateTime } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { getOrderDetailAction } from '@/lib/actions';

interface OrderDetailClientProps {
  orderId: string;
}

interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  productImage: string | null;
  color: string | null;
  size: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface OrderAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  country: string;
}

interface OrderCourier {
  courierName: string;
  trackingId: string;
  status: string;
}

interface StatusHistoryEntry {
  status: string;
  note: string | null;
  createdAt: Date;
}

interface OrderDetailData {
  id: string;
  orderNumber: string;
  email: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  paymentMethod: string | null;
  paymentStatus: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  items: OrderItem[];
  address: OrderAddress | null;
  courier: OrderCourier | null;
  statusHistory: StatusHistoryEntry[];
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

const PAYMENT_STATUS_COLORS: Record<string, 'success' | 'warning' | 'info' | 'default' | 'danger'> = {
  paid: 'success',
  pending: 'warning',
  failed: 'danger',
  refunded: 'info',
};

const COURIER_STATUS_LABELS: Record<string, string> = {
  pending: 'Pending Pickup',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  failed: 'Delivery Failed',
};

/** The canonical status flow for the timeline. */
const STATUS_FLOW = ['pending', 'processing', 'shipped', 'delivered'];

/** Get the index of the current status in the flow (or -1). */
function getStatusIndex(status: string): number {
  return STATUS_FLOW.indexOf(status);
}

export default function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  const { data: session, status: sessionStatus } = useSession();
  const [order, setOrder] = useState<OrderDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrder = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getOrderDetailAction(orderId);

    if (result.success && result.data) {
      setOrder(result.data);
    } else {
      setError(result.error ?? 'Failed to load order details');
    }

    setLoading(false);
  }, [orderId]);

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      fetchOrder();
    }
  }, [sessionStatus, fetchOrder]);

  if (sessionStatus === 'loading' || loading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <div>
        <BackLink />
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-danger-50">
            <AlertCircle className="h-7 w-7 text-danger-500" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-800">Failed to load order</h3>
          <p className="mt-1.5 max-w-sm text-sm text-neutral-500">{error}</p>
          <div className="mt-6 flex gap-3">
            <Button variant="primary" onClick={fetchOrder}>
              Try Again
            </Button>
            <Link href="/account/orders">
              <Button variant="secondary">Back to Orders</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div>
        <BackLink />
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
            <Package className="h-7 w-7 text-neutral-500" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-800">Order not found</h3>
          <p className="mt-1.5 max-w-sm text-sm text-neutral-500">
            This order could not be found. It may have been removed or the link may be incorrect.
          </p>
          <Link href="/account/orders">
            <Button variant="primary" className="mt-6">Back to Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentIdx = getStatusIndex(order.status);
  const isTerminal = order.status === 'cancelled' || order.status === 'returned';
  const itemsTotal = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <BackLink />

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
            Order {order.orderNumber}
          </h1>
          <Badge variant={STATUS_COLORS[order.status] ?? 'default'}>
            {STATUS_LABELS[order.status] ?? order.status}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-neutral-500">
          Placed on {formatDateTime(order.createdAt)} &middot; {itemsTotal} item{itemsTotal !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Status timeline */}
      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-neutral-700 mb-4">Order Status</h2>

        {isTerminal ? (
          /* For cancelled/returned orders: show a single status node */
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-danger-100">
                <span className="text-xs font-bold text-danger-600">!</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-danger-600">
                {STATUS_LABELS[order.status] ?? order.status}
              </p>
              <p className="text-xs text-neutral-500 mt-0.5">
                {formatDateTime(order.updatedAt)}
              </p>
              {order.notes && (
                <p className="text-xs text-neutral-500 mt-1">{order.notes}</p>
              )}
            </div>
          </div>
        ) : (
          /* Standard timeline flow */
          <div className="space-y-0">
            {STATUS_FLOW.map((statusKey, i) => {
              const isCompleted = currentIdx >= i;
              const isCurrent = currentIdx === i;
              const historyEntry = order.statusHistory.find(
                (h) => h.status === statusKey,
              );

              return (
                <div key={statusKey} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5 text-success-500" />
                    ) : (
                      <Circle className="h-5 w-5 text-neutral-300" />
                    )}
                    {i < STATUS_FLOW.length - 1 && (
                      <div
                        className={`mt-1 h-6 w-px ${
                          currentIdx > i ? 'bg-success-300' : 'bg-neutral-200'
                        }`}
                      />
                    )}
                  </div>
                  <div className={`pb-6 ${i === STATUS_FLOW.length - 1 ? 'pb-0' : ''}`}>
                    <p
                      className={`text-sm font-medium ${
                        isCompleted ? 'text-neutral-900' : 'text-neutral-400'
                      } ${isCurrent ? 'font-semibold' : ''}`}
                    >
                      {STATUS_LABELS[statusKey] ?? statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
                      {isCurrent && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-medium text-accent-600">
                          Current
                        </span>
                      )}
                    </p>
                    {historyEntry?.createdAt && (
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {formatDateTime(historyEntry.createdAt)}
                        {historyEntry.note && ` — ${historyEntry.note}`}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Order items */}
      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-neutral-700 mb-4 flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-neutral-400" />
          Items ({order.items.length})
        </h2>

        {order.items.length > 0 ? (
          <div className="divide-y divide-neutral-100">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                {/* Product image placeholder */}
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-300">
                  <Package className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900">
                    {item.productName}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-neutral-500">
                    {item.color && <span>Color: {item.color}</span>}
                    {item.size && <span>Size: {item.size}</span>}
                    <span>Qty: {item.quantity}</span>
                    <span>{formatPrice(item.unitPrice)} each</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-neutral-900">
                    {formatPrice(item.totalPrice)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-400 py-4 text-center">No items found.</p>
        )}

        {/* Order summary */}
        <div className="mt-4 border-t border-neutral-100 pt-4 space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500">Subtotal</span>
            <span className="text-neutral-900">{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500">Shipping</span>
            <span className="text-neutral-900">
              {order.shippingCost > 0 ? formatPrice(order.shippingCost) : 'Free'}
            </span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-success-600">Discount</span>
              <span className="text-success-600">-{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-neutral-100 pt-1.5">
            <span className="text-sm font-semibold text-neutral-900">Total</span>
            <span className="text-sm font-bold text-accent-600">{formatPrice(order.total)}</span>
          </div>
        </div>
      </Card>

      {/* Payment info */}
      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-neutral-700 mb-4 flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-neutral-400" />
          Payment
        </h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-neutral-500">Method</span>
            <span className="text-neutral-900">
              {order.paymentMethod
                ? order.paymentMethod.charAt(0).toUpperCase() + order.paymentMethod.slice(1)
                : 'Not specified'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Status</span>
            <Badge variant={PAYMENT_STATUS_COLORS[order.paymentStatus] ?? 'default'}>
              {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Shipping address */}
      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-neutral-700 mb-4 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-neutral-400" />
          Shipping Address
        </h2>
        {order.address ? (
          <div className="text-sm text-neutral-700 space-y-0.5">
            <p className="font-medium">{order.address.fullName}</p>
            <p className="text-neutral-500">{order.address.phone}</p>
            <p className="text-neutral-500">{order.address.street}</p>
            <p className="text-neutral-500">
              {order.address.city}, {order.address.province}
            </p>
            <p className="text-neutral-500">{order.address.country}</p>
          </div>
        ) : (
          <p className="text-sm text-neutral-400 py-2">No address on file for this order.</p>
        )}
      </Card>

      {/* Tracking / Courier info */}
      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-neutral-700 mb-4 flex items-center gap-2">
          <Truck className="h-4 w-4 text-neutral-400" />
          Tracking
        </h2>
        {order.courier ? (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Courier</span>
              <span className="text-neutral-900 font-medium">{order.courier.courierName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Tracking ID</span>
              <span className="font-mono text-accent-600 font-medium">{order.courier.trackingId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Status</span>
              <Badge variant={order.courier.status === 'delivered' ? 'success' : order.courier.status === 'failed' ? 'danger' : 'info'}>
                {COURIER_STATUS_LABELS[order.courier.status] ?? order.courier.status}
              </Badge>
            </div>
          </div>
        ) : (
          <p className="text-sm text-neutral-400 py-2">
            {order.status === 'delivered'
              ? 'This order has been delivered.'
              : 'Tracking information will appear here when assigned.'}
          </p>
        )}
      </Card>

      {/* Order notes */}
      {order.notes && (
        <Card className="mb-6">
          <h2 className="text-sm font-semibold text-neutral-700 mb-2">Order Notes</h2>
          <p className="text-sm text-neutral-600">{order.notes}</p>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Link href="/products">
          <Button variant="primary">Continue Shopping</Button>
        </Link>
        <Link href="/account/orders">
          <Button variant="secondary">All Orders</Button>
        </Link>
      </div>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/account/orders"
      className="focus-ring mb-6 inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-accent-600 transition-colors"
    >
      <ArrowLeft className="h-4 w-4" />
      Back to Orders
    </Link>
  );
}

function LoadingSkeleton() {
  return (
    <div>
      <div className="mb-6 inline-flex items-center gap-1">
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="mb-6">
        <Skeleton className="h-9 w-64 mb-2" />
        <Skeleton className="h-4 w-72" />
      </div>

      {/* Timeline skeleton */}
      <Card className="mb-6">
        <Skeleton className="h-4 w-24 mb-4" />
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-5 w-5 rounded-full" />
              <div>
                <Skeleton className="h-4 w-28 mb-1" />
                <Skeleton className="h-3 w-36" />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Items skeleton */}
      <Card className="mb-6">
        <Skeleton className="h-4 w-20 mb-4" />
        {[...Array(2)].map((_, i) => (
          <div key={i} className="flex gap-4 py-4 border-b border-neutral-100 last:border-0">
            <Skeleton className="h-16 w-16 rounded-lg" />
            <div className="flex-1">
              <Skeleton className="h-4 w-48 mb-2" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
        <div className="mt-4 border-t border-neutral-100 pt-4 space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="flex justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="flex justify-between border-t border-neutral-100 pt-2">
            <Skeleton className="h-5 w-12" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>
      </Card>

      {/* Address / Tracking skeletons */}
      <Card className="mb-6">
        <Skeleton className="h-4 w-32 mb-4" />
        <div className="space-y-1">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
      </Card>

      <Card className="mb-6">
        <Skeleton className="h-4 w-20 mb-4" />
        <Skeleton className="h-4 w-52" />
      </Card>
    </div>
  );
}
