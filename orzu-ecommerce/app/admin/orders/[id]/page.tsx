'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package, Truck, CreditCard, MapPin, User, Clock, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

// ── Mock Data ──────────────────────────────────────────────────────────

type MockStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
type MockPaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

interface StatusHistoryEntry {
  status: string;
  note: string;
  date: string;
  by: string;
}

interface MockOrderDetail {
  id: string;
  orderNumber: string;
  customer: string;
  email: string;
  phone: string;
  date: string;
  status: MockStatus;
  paymentStatus: MockPaymentStatus;
  paymentMethod: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  note: string;
  items: { name: string; image: string; color: string; size: string; qty: number; unitPrice: number; totalPrice: number }[];
  shippingAddress: { fullName: string; phone: string; street: string; city: string; province: string };
  courier: { name: string; trackingId: string; status: string } | null;
  statusHistory: StatusHistoryEntry[];
}

const MOCK_ORDER: MockOrderDetail = {
  id: '1',
  orderNumber: 'ORZU-A1B2C3',
  customer: 'Ayesha Khan',
  email: 'ayesha@example.com',
  phone: '+92 300 1234567',
  date: '2025-01-15',
  status: 'delivered',
  paymentStatus: 'paid',
  paymentMethod: 'Credit Card',
  subtotal: 22000,
  shippingCost: 500,
  discount: 0,
  total: 22500,
  note: 'Please leave at the door if no one is home.',
  items: [
    { name: 'Elegant Leather Tote', image: '/placeholder.png', color: 'Tan Brown', size: 'Medium', qty: 1, unitPrice: 8500, totalPrice: 8500 },
    { name: 'Classic Clutch Evening', image: '/placeholder.png', color: 'Black', size: 'One Size', qty: 2, unitPrice: 4800, totalPrice: 9600 },
    { name: 'Chic Crossbody Bag', image: '/placeholder.png', color: 'Rose Gold', size: 'Small', qty: 1, unitPrice: 6200, totalPrice: 6200 },
  ],
  shippingAddress: {
    fullName: 'Ayesha Khan',
    phone: '+92 300 1234567',
    street: '123, Main Boulevard, Gulberg',
    city: 'Lahore',
    province: 'Punjab',
  },
  courier: { name: 'TCS', trackingId: 'TCS-98765432', status: 'delivered' },
  statusHistory: [
    { status: 'pending', note: 'Order placed', date: '2025-01-15 10:30 AM', by: 'Customer' },
    { status: 'processing', note: 'Payment confirmed, preparing order', date: '2025-01-15 02:15 PM', by: 'System' },
    { status: 'shipped', note: 'Handed to courier', date: '2025-01-16 11:00 AM', by: 'Admin' },
    { status: 'delivered', note: 'Delivered successfully', date: '2025-01-18 04:30 PM', by: 'TCS' },
  ],
};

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

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState(MOCK_ORDER);
  const [newStatus, setNewStatus] = useState<string>(order.status);
  const [statusNote, setStatusNote] = useState('');
  const [courierName, setCourierName] = useState(order.courier?.name || '');
  const [trackingId, setTrackingId] = useState(order.courier?.trackingId || '');

  const handleStatusUpdate = () => {
    if (!newStatus || newStatus === order.status) return;
    const entry: StatusHistoryEntry = {
      status: newStatus,
      note: statusNote || `Status changed to ${newStatus}`,
      date: new Date().toLocaleString('en-PK'),
      by: 'Admin',
    };
    setOrder((prev) => ({
      ...prev,
      status: newStatus as MockStatus,
      statusHistory: [...prev.statusHistory, entry],
    }));
    setStatusNote('');
  };

  const handleCourierSave = () => {
    setOrder((prev) => ({
      ...prev,
      courier: courierName && trackingId ? { name: courierName, trackingId, status: 'pending' } : null,
    }));
  };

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
              Placed on {order.date} by {order.customer}
            </p>
          </div>
        </div>
        <Badge variant={STATUS_VARIANT[order.status]} className="capitalize">
          {order.status}
        </Badge>
      </div>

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
                    <p className="text-sm font-medium text-neutral-900 truncate">{item.name}</p>
                    <p className="text-xs text-neutral-500">
                      {item.color} &middot; {item.size} &middot; Qty: {item.qty}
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
              <p className="font-medium text-neutral-900">{order.customer}</p>
              <p className="text-neutral-500">{order.email}</p>
              <p className="text-neutral-500">{order.phone}</p>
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
                <Badge variant={PAYMENT_VARIANT[order.paymentStatus]} className="capitalize">
                  {order.paymentStatus}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Method</span>
                <span className="text-neutral-900">{order.paymentMethod}</span>
              </div>
            </div>
          </Card>

          {/* Shipping Address */}
          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Shipping Address
            </h2>
            <div className="space-y-1 text-sm text-neutral-700">
              <p className="font-medium">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.province}</p>
              <p className="text-neutral-500">{order.shippingAddress.phone}</p>
            </div>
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
                  Current: {order.courier.name} ({order.courier.trackingId})
                </div>
              )}
              <Button variant="primary" size="sm" className="w-full" onClick={handleCourierSave}>
                {order.courier ? 'Update Courier' : 'Assign Courier'}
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
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={handleStatusUpdate}
                disabled={!newStatus || newStatus === order.status}
              >
                Update Status
              </Button>
            </div>
          </Card>

          {/* Order Note */}
          {order.note && (
            <Card>
              <h2 className="mb-2 text-sm font-semibold text-neutral-700">Order Note</h2>
              <p className="text-sm text-neutral-600 italic">&ldquo;{order.note}&rdquo;</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
