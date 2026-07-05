'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Heart, ShoppingBag, Trash2, AlertCircle, Package } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import {
  getMyWishlistAction,
  removeFromWishlistAction,
  clearWishlistAction,
} from '@/lib/actions';
import type { WishlistItemClient } from '@/lib/actions/wishlist-actions';

export default function WishlistClient() {
  const { data: session, status: sessionStatus } = useSession();
  const { success, error: showError } = useToast();

  const [items, setItems] = useState<WishlistItemClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set());
  const [clearing, setClearing] = useState(false);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getMyWishlistAction();

    if (result.success && result.data) {
      setItems(result.data.items);
      // Dispatch event so the nav bar wishlist badge updates
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('wishlist-updated', { detail: { count: result.data.count } }),
        );
      }
    } else {
      setError(result.error ?? 'Failed to load wishlist');
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      fetchWishlist();
    }
  }, [sessionStatus, fetchWishlist]);

  const handleRemove = useCallback(
    async (productId: number) => {
      // Optimistic removal
      setRemovingIds((prev) => new Set(prev).add(productId));
      const previousItems = items;

      setItems((prev) => prev.filter((item) => item.productId !== productId));

      const result = await removeFromWishlistAction(productId);

      if (result.success && result.data) {
        success('Removed from wishlist');
        // Update the nav badge
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('wishlist-updated', { detail: { count: result.data.count } }),
          );
        }
      } else {
        showError(result.error ?? 'Failed to remove from wishlist');
        // Revert on failure
        setItems(previousItems);
      }

      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    },
    [items, success, showError],
  );

  const handleClearAll = useCallback(async () => {
    setClearing(true);

    const result = await clearWishlistAction();

    if (result.success) {
      setItems([]);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('wishlist-updated', { detail: { count: 0 } }),
        );
      }
      success('Wishlist cleared');
    } else {
      showError(result.error ?? 'Failed to clear wishlist');
    }

    setClearing(false);
  }, [success, showError]);

  const handleAddToCart = useCallback(
    (product: WishlistItemClient) => {
      // Navigate to the product page — users can add from there
      window.location.href = `/products/${product.productSlug}`;
    },
    [],
  );

  // Loading state (session loading or data loading)
  if (sessionStatus === 'loading' || (sessionStatus === 'authenticated' && loading)) {
    return (
      <div>
        <div className="mb-6">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-32 mt-1" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-0 overflow-hidden">
              <Skeleton className="aspect-[3/4] w-full" />
              <div className="p-3 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-9 w-full rounded-lg" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900 mb-8">
          My Wishlist
        </h1>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-danger-50">
            <AlertCircle className="h-7 w-7 text-danger-500" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-800">Failed to load wishlist</h3>
          <p className="mt-1.5 max-w-sm text-sm text-neutral-500">{error}</p>
          <Button variant="primary" className="mt-6" onClick={fetchWishlist}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {items.length} saved item{items.length !== 1 ? 's' : ''}
          </p>
        </div>
        {items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            isLoading={clearing}
          >
            Clear All
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7" />}
          headline="Your wishlist is empty"
          description="Save items you love by tapping the heart icon on any product."
          actionLabel="Browse Products"
          onAction={() => (window.location.href = '/products')}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((product) => {
            const hasDiscount =
              product.productDiscountPrice &&
              product.productDiscountPrice > 0 &&
              product.productDiscountPrice < product.productPrice;
            const isRemoving = removingIds.has(product.productId);

            return (
              <Card key={product.id} className="group relative overflow-hidden p-0">
                {/* Image */}
                <Link
                  href={`/products/${product.productSlug}`}
                  className="focus-ring block aspect-[3/4] overflow-hidden bg-neutral-100"
                >
                  {product.productImage ? (
                    <img
                      src={product.productImage}
                      alt={product.productName}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-neutral-300">
                      <ShoppingBag className="h-10 w-10" />
                    </div>
                  )}
                </Link>

                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => handleRemove(product.productId)}
                  disabled={isRemoving}
                  className="focus-ring absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm text-neutral-400 hover:text-danger-600 transition-colors disabled:opacity-50"
                  aria-label={`Remove ${product.productName} from wishlist`}
                >
                  {isRemoving ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-400 border-t-transparent" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>

                {/* Info */}
                <div className="p-3">
                  <Link
                    href={`/products/${product.productSlug}`}
                    className="focus-ring text-sm font-semibold text-neutral-900 hover:text-accent-600 transition-colors line-clamp-1"
                  >
                    {product.productName}
                  </Link>

                  <p className="mt-1 text-sm font-bold text-accent-600">
                    {hasDiscount
                      ? formatPrice(product.productDiscountPrice!)
                      : formatPrice(product.productPrice)}
                    {hasDiscount && (
                      <span className="ml-1.5 text-xs text-neutral-400 line-through">
                        {formatPrice(product.productPrice)}
                      </span>
                    )}
                  </p>

                  {product.productStock <= 0 && (
                    <p className="mt-1 text-xs text-danger-500">Out of stock</p>
                  )}

                  <Button
                    variant="primary"
                    size="sm"
                    className="mt-3 w-full"
                    onClick={() => handleAddToCart(product)}
                    disabled={product.productStock <= 0}
                  >
                    {product.productStock > 0 ? 'View Product' : 'Out of Stock'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
