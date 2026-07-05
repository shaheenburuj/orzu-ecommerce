'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Gift, ShoppingBag, Clock, Zap, Percent, Tag, Package } from 'lucide-react';
import { cn, formatPrice, formatDate, getTimeRemaining } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { CountdownTimer } from '@/components/ui/CountdownTimer';

// ── Mock Deals ─────────────────────────────────────────────────────

interface MockDeal {
  id: number;
  title: string;
  description: string;
  type: 'percentage' | 'fixed' | 'bundle' | 'flash_sale';
  discountValue: number;
  minPurchase: number | null;
  startDate: string;
  endDate: string;
  image: string;
}

function getFutureDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString();
}

const MOCK_DEALS: MockDeal[] = [
  {
    id: 1,
    title: 'Flash Sale — 48 Hours Only!',
    description: 'Get 25% off on all crossbody bags. Limited time offer — grab your favorite before it ends!',
    type: 'flash_sale',
    discountValue: 25,
    minPurchase: null,
    startDate: new Date(Date.now() - 86400000).toISOString(),
    endDate: getFutureDate(2),
    image: '',
  },
  {
    id: 2,
    title: 'Summer Collection Discount',
    description: 'Enjoy 15% off on all handbags and totes from our summer collection.',
    type: 'percentage',
    discountValue: 15,
    minPurchase: 5000,
    startDate: new Date(Date.now() - 86400000 * 2).toISOString(),
    endDate: getFutureDate(12),
    image: '',
  },
  {
    id: 3,
    title: 'Bargain Bundle: 2 for Rs. 4,500',
    description: 'Pick any two sling bags or clutches for just Rs. 4,500. Mix and match your favorites!',
    type: 'bundle',
    discountValue: 900,
    minPurchase: null,
    startDate: new Date(Date.now() - 86400000 * 5).toISOString(),
    endDate: getFutureDate(20),
    image: '',
  },
  {
    id: 4,
    title: 'Fixed Discount on Leather Collection',
    description: 'Rs. 1,000 off on all genuine leather bags. Use code LEATHER1000 at checkout.',
    type: 'fixed',
    discountValue: 1000,
    minPurchase: 3000,
    startDate: new Date(Date.now() - 86400000 * 3).toISOString(),
    endDate: getFutureDate(25),
    image: '',
  },
  {
    id: 5,
    title: 'Weekend Flash Sale',
    description: 'Extra 20% off on all clutches and evening bags. Perfect for your weekend plans!',
    type: 'flash_sale',
    discountValue: 20,
    minPurchase: null,
    startDate: new Date(Date.now() - 86400000 * 1).toISOString(),
    endDate: getFutureDate(3),
    image: '',
  },
  {
    id: 6,
    title: 'Loyalty Discount',
    description: '10% off on orders above Rs. 7,000. Thank you for being a valued customer!',
    type: 'percentage',
    discountValue: 10,
    minPurchase: 7000,
    startDate: new Date(Date.now() - 86400000 * 10).toISOString(),
    endDate: getFutureDate(30),
    image: '',
  },
];

// ── Deal Card Component ───────────────────────────────────────────

function DealTypeIcon({ type }: { type: MockDeal['type'] }) {
  switch (type) {
    case 'flash_sale':
      return <Zap className="h-5 w-5" />;
    case 'percentage':
      return <Percent className="h-5 w-5" />;
    case 'fixed':
      return <Tag className="h-5 w-5" />;
    case 'bundle':
      return <Package className="h-5 w-5" />;
  }
}

function DealCard({ deal }: { deal: MockDeal }) {
  const endDate = new Date(deal.endDate);
  const timeRemaining = getTimeRemaining(endDate);
  const isFlash = deal.type === 'flash_sale';
  const isExpiringSoon = timeRemaining.days < 1;

  return (
    <Card
      className={cn(
        'relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated',
        isFlash && 'border-warning-300',
      )}
    >
      {/* Urgency gradient for flash sales */}
      {isFlash && (
        <div className="absolute inset-0 bg-gradient-to-br from-warning-500/5 to-transparent pointer-events-none" />
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Badge
              variant={isFlash ? 'warning' : 'info'}
              className="flex items-center gap-1"
            >
              <DealTypeIcon type={deal.type} />
              <span className="ml-0.5 capitalize">{deal.type.replace('_', ' ')}</span>
            </Badge>
            {isExpiringSoon && !isFlash && (
              <Badge variant="warning">Ending soon</Badge>
            )}
          </div>

          <h3 className="mt-3 text-lg font-semibold text-neutral-900">{deal.title}</h3>

          {deal.type === 'flash_sale' && (
            <div className="mt-3">
              <div className="flex items-center gap-1.5 text-sm text-neutral-600 mb-1">
                <Clock className="h-4 w-4" />
                <span>Ends in:</span>
              </div>
              <CountdownTimer targetDate={endDate} size="sm" />
            </div>
          )}

          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            {deal.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {/* Discount badge */}
            {deal.type === 'percentage' && (
              <span className="text-2xl font-bold text-accent-600">
                {deal.discountValue}% OFF
              </span>
            )}
            {deal.type === 'fixed' && (
              <span className="text-2xl font-bold text-accent-600">
                {formatPrice(deal.discountValue)} OFF
              </span>
            )}
            {deal.type === 'bundle' && (
              <span className="text-2xl font-bold text-accent-600">
                Save {formatPrice(deal.discountValue)}
              </span>
            )}
            {deal.type === 'flash_sale' && (
              <span className="text-2xl font-bold text-warning-600">
                {deal.discountValue}% OFF
              </span>
            )}

            {deal.minPurchase && (
              <span className="text-xs text-neutral-500">
                Min. purchase: {formatPrice(deal.minPurchase)}
              </span>
            )}
          </div>
        </div>

        {/* Image placeholder */}
        <div className="hidden sm:flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-xl bg-neutral-100">
          <Gift className="h-8 w-8 text-neutral-300" />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-4">
        <span className="text-xs text-neutral-400">
          Valid until {formatDate(deal.endDate)}
        </span>
        <Link href={`/products?deal=${deal.id}`}>
          <Button variant="primary" size="sm" rightIcon={<ShoppingBag className="h-4 w-4" />}>
            Shop Deal
          </Button>
        </Link>
      </div>
    </Card>
  );
}

// ── Page Component ─────────────────────────────────────────────────

export default function DealsPageClient() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter for active deals (not expired)
  const now = new Date();
  const activeDeals = MOCK_DEALS.filter((deal) => {
    const end = new Date(deal.endDate);
    const start = new Date(deal.startDate);
    return end > now && start <= now;
  });

  if (!mounted) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="skeleton h-10 w-64 rounded-lg mb-2" />
        <div className="skeleton h-5 w-96 rounded-lg mb-8" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="skeleton h-48 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  // Separate flash sales from other deals
  const flashSales = activeDeals.filter((d) => d.type === 'flash_sale');
  const otherDeals = activeDeals.filter((d) => d.type !== 'flash_sale');

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold tracking-tight text-neutral-900">
          Deals &amp; Offers
        </h1>
        <p className="mt-2 text-neutral-600">
          Don&apos;t miss out on exclusive discounts, flash sales, and bundle offers.
        </p>
      </div>

      {activeDeals.length === 0 ? (
        <EmptyState
          icon={<Gift className="h-7 w-7" />}
          headline="No Active Deals"
          description="Check back soon for exciting offers and discounts."
          actionLabel="Browse Products"
          onAction={() => (window.location.href = '/products')}
        />
      ) : (
        <div className="space-y-8">
          {/* Flash Sales Section */}
          {flashSales.length > 0 && (
            <div>
              <div className="mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5 text-warning-500" />
                <h2 className="text-xl font-semibold text-neutral-900">Flash Sales</h2>
                <Badge variant="warning">{flashSales.length} active</Badge>
              </div>
              <div className="space-y-4">
                {flashSales.map((deal) => (
                  <DealCard key={deal.id} deal={deal} />
                ))}
              </div>
            </div>
          )}

          {/* Other Deals Section */}
          {otherDeals.length > 0 && (
            <div>
              <h2 className="mb-4 text-xl font-semibold text-neutral-900">
                Seasonal Offers &amp; Discounts
              </h2>
              <div className="space-y-4">
                {otherDeals.map((deal) => (
                  <DealCard key={deal.id} deal={deal} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
