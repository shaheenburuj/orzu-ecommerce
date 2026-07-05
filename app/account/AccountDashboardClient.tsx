'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { ShoppingBag, Heart, MapPin, Package, ArrowRight, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { getMyOrderCountAction, getMyWishlistCountAction, getMyAddressCountAction, getMyProfileAction } from '@/lib/actions';

interface DashboardCounts {
  orders: number;
  wishlist: number;
  addresses: number;
}

export default function AccountDashboardClient() {
  const { data: session, status: sessionStatus } = useSession();
  const [counts, setCounts] = useState<DashboardCounts>({ orders: 0, wishlist: 0, addresses: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [memberSince, setMemberSince] = useState<string>('Today');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);

    const results = await Promise.allSettled([
      getMyOrderCountAction(),
      getMyWishlistCountAction(),
      getMyAddressCountAction(),
      getMyProfileAction(),
    ]);

    const newCounts: DashboardCounts = { orders: 0, wishlist: 0, addresses: 0 };
    let hasError = false;

    if (results[0].status === 'fulfilled' && results[0].value.success) {
      newCounts.orders = results[0].value.data!.count;
    } else {
      hasError = true;
    }

    if (results[1].status === 'fulfilled' && results[1].value.success) {
      newCounts.wishlist = results[1].value.data!.count;
    } else {
      hasError = true;
    }

    if (results[2].status === 'fulfilled' && results[2].value.success) {
      newCounts.addresses = results[2].value.data!.count;
    } else {
      hasError = true;
    }

    // Get member since date from profile
    if (results[3].status === 'fulfilled' && results[3].value.success) {
      const joinedAt = results[3].value.data!.createdAt;
      setMemberSince(
        new Date(joinedAt).toLocaleDateString('en-PK', {
          month: 'long',
          year: 'numeric',
        }),
      );
    }

    setCounts(newCounts);
    if (hasError) {
      setError('Some data could not be loaded');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      fetchDashboardData();
    }
  }, [sessionStatus, fetchDashboardData]);

  const user = session?.user;

  if (sessionStatus === 'loading') {
    return (
      <div>
        <div className="mb-8">
          <Skeleton className="h-9 w-64 mb-2" />
          <Skeleton className="h-5 w-80" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div>
                  <Skeleton className="h-8 w-16 mb-1" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Error banner */}
      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg bg-warning-50 border border-warning-200 px-4 py-3 text-sm text-warning-700">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Welcome header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
          Welcome, {user?.name || 'Valued Customer'}
        </h1>
        <p className="mt-1 text-neutral-500">
          {user?.email && <>{user.email} &middot; </>}
          Member since {memberSince}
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
              {loading ? (
                <>
                  <Skeleton className="h-8 w-16 mb-1" />
                  <Skeleton className="h-4 w-16" />
                </>
              ) : (
                <>
                  <p className="text-2xl font-bold text-neutral-900">{counts.orders}</p>
                  <p className="text-sm text-neutral-500">Orders</p>
                </>
              )}
            </div>
          </Link>
        </Card>

        <Card variant="interactive">
          <Link href="/account/wishlist" className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50">
              <Heart className="h-6 w-6 text-rose-500" />
            </div>
            <div>
              {loading ? (
                <>
                  <Skeleton className="h-8 w-16 mb-1" />
                  <Skeleton className="h-4 w-16" />
                </>
              ) : (
                <>
                  <p className="text-2xl font-bold text-neutral-900">{counts.wishlist}</p>
                  <p className="text-sm text-neutral-500">Wishlist</p>
                </>
              )}
            </div>
          </Link>
        </Card>

        <Card variant="interactive">
          <Link href="/account/addresses" className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-50">
              <MapPin className="h-6 w-6 text-sky-600" />
            </div>
            <div>
              {loading ? (
                <>
                  <Skeleton className="h-8 w-16 mb-1" />
                  <Skeleton className="h-4 w-16" />
                </>
              ) : (
                <>
                  <p className="text-2xl font-bold text-neutral-900">{counts.addresses}</p>
                  <p className="text-sm text-neutral-500">Addresses</p>
                </>
              )}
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
