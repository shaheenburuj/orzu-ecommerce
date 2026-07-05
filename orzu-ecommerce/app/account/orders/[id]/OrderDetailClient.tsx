'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShoppingBag, MapPin, Truck, CheckCircle, Circle, Clock } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface OrderDetailClientProps {
  orderId: string;
}

// Mock status timeline for demo
const MOCK_TIMELINE = [
  { status: 'Pending', date: '2025-01-15', completed: true },
  { status: 'Processing', date: '2025-01-16', completed: true },
  { status: 'Shipped', date: '2025-01-18', completed: false },
  { status: 'Delivered', date: null, completed: false },
];

export default function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  // TODO: fetch real order data from service
  return (
    <div>
      {/* Back link */}
      <Link
        href="/account/orders"
        className="focus-ring mb-6 inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-accent-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
          Order #{orderId}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Placed on January 15, 2025
        </p>
      </div>

      {/* Status timeline */}
      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-neutral-700 mb-4">Order Status</h2>
        <div className="space-y-4">
          {MOCK_TIMELINE.map((step, i) => (
            <div key={step.status} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                {step.completed ? (
                  <CheckCircle className="h-5 w-5 text-success-500" />
                ) : (
                  <Circle className="h-5 w-5 text-neutral-300" />
                )}
                {i < MOCK_TIMELINE.length - 1 && (
                  <div className="mt-1 h-6 w-px bg-neutral-200" />
                )}
              </div>
              <div className="pb-4">
                <p className={cn('text-sm font-medium', step.completed ? 'text-neutral-900' : 'text-neutral-400')}>
                  {step.status}
                </p>
                {step.date && (
                  <p className="text-xs text-neutral-500">{step.date}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Order items placeholder */}
      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-neutral-700 mb-4">Items</h2>
        <div className="flex flex-col items-center py-8 text-neutral-400">
          <ShoppingBag className="h-8 w-8 mb-2" />
          <p className="text-sm">Order details will appear once connected to the data layer.</p>
        </div>
      </Card>

      {/* Shipping info placeholder */}
      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-neutral-700 mb-4 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-neutral-400" />
          Shipping Address
        </h2>
        <p className="text-sm text-neutral-500 py-4">Address details will appear here.</p>
      </Card>

      {/* Tracking info placeholder */}
      <Card>
        <h2 className="text-sm font-semibold text-neutral-700 mb-4 flex items-center gap-2">
          <Truck className="h-4 w-4 text-neutral-400" />
          Tracking
        </h2>
        <p className="text-sm text-neutral-500 py-4">Tracking information will appear here when assigned.</p>
      </Card>

      <div className="mt-6">
        <Link href="/products">
          <Button variant="primary">Continue Shopping</Button>
        </Link>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
