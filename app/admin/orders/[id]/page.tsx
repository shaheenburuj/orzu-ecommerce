'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Package,
  Truck,
  CreditCard,
  MapPin,
  User,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { getOrderDetail } from '@/lib/actions/admin-order-actions';
import { assignCourierAction } from '@/lib/actions/admin-courier-actions';
import { updateOrderStatusAction } from '@/lib/actions/order-actions';
import type { OrderStatus } from '@/lib/types';

// ── Types ──────────────────────────────────────────────────────────────

type MockStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';

interface StatusHistoryEntry {
  status: string;
  note: string;
  date: string;
  by: string;
}

interface OrderDetailData {
  id: string;
  orderNumber: string;
  email: string;
  date: string;
  status: MockStatus;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  notes: string | null;
  items: {
    productName: string;
    productImage: string | null;
    color: string | null;
    size: string | null;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
  shippingAddress: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    province: string;
  } | null;
  courier: {
    courierName: string;
    trackingId: string;
    status: string;
  } | null;
  statusHistory: StatusHistoryEntry[];
  customerName?: string;
  phone?: string;
}

// ── Constants ──────────────────────────────────────────────────────────

const ORDER_STATUS_OPTIONS = [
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

const PAYMENT_VARIANT: Record<string, BadgeVariant> = {
  pending: 'warning',
  paid: 'success',
  failed: 'danger',
  refunded: 'info',
};

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-PK');
}

function formatDateOnly(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

const statusIcon = (status: string) => {
  switch (status) {
    case 'pending': return Clock;
    case 'processing': return Package;
    case 'shipped': return Truck;
    case 'delivered': return CheckCircle;
    case 'cancelled': return XCircle;
    default: return Clock;
  }
};

// ── Helpers to map DB shape ────────────────────────────────────────────

function mapDBOrder(order: any): OrderDetailData {
  const items = (order.items ?? []).map((i: any) => ({
    productName: i.productName ?? 'Unknown Item',
    productImage: i.productImage ?? null,
    color: i.color ?? null,
    size: i.size ?? null,
    quantity: i.quantity ?? 1,
    unitPrice: i.unitPrice ?? 0,
    totalPrice: i.totalPrice ?? 0,
  }));

  const address = order.address
    ? {
        fullName: order.address.fullName ?? order.address.full_name ?? '',
        phone: order.address.phone ?? '',
        street: order.address.street ?? '',
        city: order.address.city ?? '',
        province: order.address.province ?? '',
      }
    : null;

  const courier = order.courier
    ? {
        courierName: order.courier.courierName ?? order.courier.courier_name ?? '',
        trackingId: order.courier.trackingId ?? order.courier.tracking_id ?? '',
        status: order.courier.status ?? 'pending',
      }
    : null;

  const rawHistory = order.statusHistory ?? [];
  const statusHistory: StatusHistoryEntry[] = rawHistory.map((h: any) => ({
    status: h.status ?? '',
    note: h.note ?? '',
    date: formatDateTime(h.createdAt),
    by: h.createdBy ?? 'System',
  }));
  // Reverse so oldest comes first (timeline order)
  statusHistory.reverse();

  return {
    id: order.id,
    orderNumber: order.orderNumber ?? order.order_number ?? '',
    email: order.email ?? '',
    date: formatDateOnly(order.createdAt),
    status: order.status ?? 'pending',
    paymentStatus: order.paymentStatus ?? order.payment_status ?? 'pending',
    paymentMethod: order.paymentMethod ?? order.payment_method ?? '—',
    subtotal: order.subtotal ?? 0,
    shippingCost: order.shippingCost ?? order.shipping_cost ?? 0,
    discount: order.discount ?? 0,
    total: order.total ?? 0,
    notes: order.notes ?? order.note ?? null,
    items,
    shippingAddress: address,
    courier,
    statusHistory,
  };
}

// ── Page ───────────────────────────────────────────────────────────────

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<OrderDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [newStatus, setNewStatus] = useState<string>('');
  const [statusNote, setStatusNote] = useState('');
  const [courierName, setCourierName] = useState('');
  const [trackingId, setTrackingId] = useState('');

  // Action feedback
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [courierUpdating, setCourierUpdating] = useState(false);
  const [courierError, setCourierError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      const result = await getOrderDetail(orderId);
      if (result.success && result.data) {
        const mapped = mapDBOrder(result.data);
        setOrder(mapped);
        setNewStatus(mapped.status);
        setCourierName(mapped.courier?.courierName ?? '');
        setTrackingId(mapped.courier?.trackingId ?? '');
      } else {
        setError(result.error ?? 'Order not found');
      }
    } catch {
      setError('Failed to load order');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleStatusUpdate = async () => {
    if (!order || !newStatus || newStatus === order.status) return;
    setStatusUpdating(true);
    setStatusError(null);
    setActionSuccess(null);
    try {
      const result = await updateOrderStatusAction(
        orderId,
        newStatus as OrderStatus,
        statusNote || null,
      );
      if (result.success) {
        setActionSuccess(`Status updated to "${newStatus}"`);
        setStatusNote('');
        await fetchOrder();
      } else {
        setStatusError(result.error ?? 'Failed to update status');
      }
    } catch {
      setStatusError('Failed to update order status');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleCourierSave = async () => {
    if (!order || !courierName || !trackingId) return;
    setCourierUpdating(true);
    setCourierError(null);
    setActionSuccess(null);
    try {
      const result = await assignCourierAction(orderId, {
        courierName,
        trackingId,
        status: 'pending',
      });
      if (result.success) {
        setActionSuccess('Courier assignment saved');
        await fetchOrder();
      } else {
        setCourierError(result.error ?? 'Failed to assign courier');
      }
    } catch {
      setCourierError('Failed to assign courier');
    } finally {
      setCourierUpdating(false);
    }
  };

  // ── Loading state ──────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="focus-ring -ml-1 rounded-lg p-1.5 text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Back to orders"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="h-7 w-48 rounded bg-neutral-200 animate-pulse" />
            <div className="mt-1 h-4 w-64 rounded bg-neutral-100 animate-pulse" />
          </div>
        </div>
        <Card className="flex items-center justify-center p-12">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-neutral-300" aria-hidden="true" />
            <p className="mt-2 text-sm text-neutral-400">Loading order details...</p>
          </div>
        </Card>
      </div>
    );
  }

  // ── Error / not found state ────────────────────────────────────────
  if (error || !order) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="focus-ring -ml-1 rounded-lg p-1.5 text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Back to orders"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold text-neutral-900">Order</h1>
        </div>
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <XCircle className="mb-3 h-10 w-10 text-rose-300" aria-hidden="true" />
          <p className="text-lg font-medium text-neutral-900">{error ?? 'Order not found'}</p>
          <p className="mt-1 text-sm text-neutral-500">The order you are looking for does not exist or has been removed.</p>
          <div className="mt-4 flex gap-3">
            <Link href="/admin/orders">
              <Button variant="secondary" size="sm">Back to Orders</Button>
            </Link>
            <Button variant="primary" size="sm" onClick={fetchOrder}>
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ── Render order detail ────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="focus-ring -ml-1 rounded-lg p-1.5 text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Back to orders"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">{order.orderNumber}</h1>
            <p className="text-sm text-neutral-500">
              Placed on {order.date} &middot; {order.email}
            </p>
          </div>
        </div>
        <Badge variant={STATUS_VARIANT[order.status] ?? 'default'} className="capitalize">
          {order.status}
        </Badge>
      </div>

      {/* Action feedback */}
      {actionSuccess && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {actionSuccess}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main column — 2/3 */}
        <div className="space-y-6 lg:col-span-2">
          {/* Order Items */}
          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <Package className="h-4 w-4" aria-hidden="true" />
              Items ({order.items.length})
            </h2>
            <div className="divide-y divide-neutral-100">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xs text-neutral-400">
                    📦
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral-900 truncate">{item.productName}</p>
                    <p className="text-xs text-neutral-500">
                      {[item.color, item.size].filter(Boolean).join(' · ') || 'Standard'}
                      {' · '}Qty: {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-neutral-900">{formatPrice(item.totalPrice)}</p>
                    <p className="text-xs text-neutral-400">{formatPrice(item.unitPrice)} each</p>
                  </div>
                </div>
              ))}
            </div>
            {/* Totals */}
            <div className="mt-4 border-t border-neutral-100 pt-4 space-y-1">
              <div className="flex justify-between text-sm text-neutral-500">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-neutral-500">
                <span>Shipping</span>
                <span>{formatPrice(order.shippingCost)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-sm text-emerald-600">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-neutral-900 pt-1 border-t border-neutral-200">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </Card>

          {/* Status History Timeline */}
          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <Clock className="h-4 w-4" aria-hidden="true" />
              Status History
            </h2>
            {order.statusHistory.length === 0 ? (
              <p className="py-4 text-center text-sm text-neutral-400">No history recorded yet.</p>
            ) : (
              <div className="relative">
                {order.statusHistory.map((entry, i) => {
                  const Icon = statusIcon(entry.status);
                  const isLast = i === order.statusHistory.length - 1;
                  return (
                    <div key={i} className="flex gap-4 pb-6 last:pb-0">
                      {/* Timeline line & icon */}
                      <div className="flex flex-col items-center">
                        <div
                          className={cn(
                            'flex h-7 w-7 items-center justify-center rounded-full',
                            isLast ? 'bg-accent-600 text-white' : 'bg-neutral-100 text-neutral-400',
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        {!isLast && <div className="mt-1 w-0.5 flex-1 bg-neutral-200" />}
                      </div>
                      {/* Content */}
                      <div className="flex-1 pb-2">
                        <p className="text-sm font-medium text-neutral-900 capitalize">{entry.status}</p>
                        {entry.note && <p className="text-xs text-neutral-500">{entry.note}</p>}
                        <p className="text-xs text-neutral-400 mt-0.5">
                          {entry.date} &middot; {entry.by}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar — 1/3 */}
        <div className="space-y-6">
          {/* Customer Info */}
          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <User className="h-4 w-4" aria-hidden="true" />
              Customer
            </h2>
            <div className="space-y-2 text-sm">
              <p className="font-medium text-neutral-900">{order.email}</p>
              <p className="text-neutral-500">{order.email}</p>
            </div>
          </Card>

          {/* Payment Info */}
          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Payment
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500">Status</span>
                <Badge variant={PAYMENT_VARIANT[order.paymentStatus] ?? 'default'} className="capitalize">
                  {order.paymentStatus}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Method</span>
                <span className="text-neutral-900">{order.paymentMethod || '—'}</span>
              </div>
            </div>
          </Card>

          {/* Shipping Address */}
          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Shipping Address
            </h2>
            {order.shippingAddress ? (
              <div className="space-y-1 text-sm text-neutral-700">
                <p className="font-medium">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.street}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.province}
                </p>
                <p className="text-neutral-500">{order.shippingAddress.phone}</p>
              </div>
            ) : (
              <p className="text-sm text-neutral-400 italic">No address on file</p>
            )}
          </Card>

          {/* Courier Assignment */}
          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <Truck className="h-4 w-4" aria-hidden="true" />
              Courier
            </h2>
            <div className="space-y-3">
              <Input
                label="Courier Name"
                placeholder="e.g. TCS, Leopards"
                value={courierName}
                onChange={(e) => setCourierName(e.target.value)}
              />
              <Input
                label="Tracking ID"
                placeholder="e.g. TCS-98765432"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
              />
              {order.courier && (
                <div className="rounded-lg bg-neutral-50 p-2 text-xs text-neutral-500">
                  Current: {order.courier.courierName} ({order.courier.trackingId}) —{' '}
                  {order.courier.status}
                </div>
              )}
              {courierError && (
                <p className="text-xs text-rose-600">{courierError}</p>
              )}
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={handleCourierSave}
                disabled={courierUpdating || !courierName || !trackingId}
              >
                {courierUpdating ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-3 w-3 animate-spin" /> Saving...
                  </span>
                ) : order.courier ? (
                  'Update Courier'
                ) : (
                  'Assign Courier'
                )}
              </Button>
            </div>
          </Card>

          {/* Status Update */}
          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              Update Status
            </h2>
            <div className="space-y-3">
              <Select
                label="New Status"
                options={ORDER_STATUS_OPTIONS}
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              />
              <Textarea
                label="Note (optional)"
                placeholder="Add a note about this status change..."
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                rows={2}
              />
              {statusError && (
                <p className="text-xs text-rose-600">{statusError}</p>
              )}
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={handleStatusUpdate}
                disabled={statusUpdating || !newStatus || newStatus === order.status}
              >
                {statusUpdating ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-3 w-3 animate-spin" /> Updating...
                  </span>
                ) : (
                  'Update Status'
                )}
              </Button>
            </div>
          </Card>

          {/* Order Note */}
          {order.notes && (
            <Card>
              <h2 className="mb-2 text-sm font-semibold text-neutral-700">Order Note</h2>
              <p className="text-sm text-neutral-600 italic">&ldquo;{order.notes}&rdquo;</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
