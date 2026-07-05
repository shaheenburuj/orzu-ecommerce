'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Heart, MapPin, Package, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

// Mock user data — TODO: replace with real user session data
const MOCK_USER = {
  name: 'Ayesha Khan',
  email: 'ayesha@orzu.com',
  memberSince: 'March 2025',
};

export default function AccountDashboardClient() {
  return (
    <div>
      {/* Welcome header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
          Welcome, {MOCK_USER.name}
        </h1>
        <p className="mt-1 text-neutral-500">
          {MOCK_USER.email} &middot; Member since {MOCK_USER.memberSince}
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card variant="interactive">
          <Link href="/account/orders" className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-50">
              <Package className="h-6 w-6 text-accent-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">0</p>
              <p className="text-sm text-neutral-500">Orders</p>
            </div>
          </Link>
        </Card>

        <Card variant="interactive">
          <Link href="/account/wishlist" className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50">
              <Heart className="h-6 w-6 text-rose-500" />
            </div>
            <div>
              {/* TODO: read actual count from localStorage/wishlist service */}
              <p className="text-2xl font-bold text-neutral-900" id="wishlist-count-dashboard">
                0
              </p>
              <p className="text-sm text-neutral-500">Wishlist</p>
            </div>
          </Link>
        </Card>

        <Card variant="interactive">
          <Link href="/account/addresses" className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-50">
              <MapPin className="h-6 w-6 text-sky-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">0</p>
              <p className="text-sm text-neutral-500">Addresses</p>
            </div>
          </Link>
        </Card>
      </div>

      {/* Quick links */}
      <div className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-neutral-900">Quick Links</h2>

        <QuickLink
          href="/account/orders"
          icon={ShoppingBag}
          label="My Orders"
          description="View and track your orders"
        />
        <QuickLink
          href="/account/wishlist"
          icon={Heart}
          label="Wishlist"
          description="View your saved items"
        />
        <QuickLink
          href="/account/addresses"
          icon={MapPin}
          label="Addresses"
          description="Manage shipping addresses"
        />
      </div>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
  description,
}: {
  href: string;
  icon: React.FC<{ className?: string }>;
  label: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="focus-ring flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-4 transition-colors hover:bg-neutral-50"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100">
        <Icon className="h-5 w-5 text-neutral-500" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-neutral-900">{label}</p>
        <p className="text-xs text-neutral-500">{description}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-neutral-400" />
    </Link>
  );
}
