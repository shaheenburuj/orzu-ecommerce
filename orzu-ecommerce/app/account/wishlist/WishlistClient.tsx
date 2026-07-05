'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { MOCK_PRODUCTS } from '@/components/storefront/mock-data';
import type { MockProduct } from '@/components/storefront/mock-data';

function getWishlistIds(): number[] {
  try {
    const stored = localStorage.getItem('orzu-wishlist');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export default function WishlistClient() {
  const { success, error: showError } = useToast();
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setWishlistIds(getWishlistIds());
    setMounted(true);
  }, []);

  const handleRemove = useCallback(
    (productId: number) => {
      try {
        const updated = wishlistIds.filter((id) => id !== productId);
        localStorage.setItem('orzu-wishlist', JSON.stringify(updated));
        setWishlistIds(updated);
        window.dispatchEvent(
          new CustomEvent('wishlist-updated', { detail: { count: updated.length } }),
        );
        success('Removed from wishlist');
      } catch {
        showError('Failed to update wishlist');
      }
    },
    [wishlistIds, success, showError],
  );

  const handleClearAll = useCallback(() => {
    localStorage.setItem('orzu-wishlist', JSON.stringify([]));
    setWishlistIds([]);
    window.dispatchEvent(new CustomEvent('wishlist-updated', { detail: { count: 0 } }));
    success('Wishlist cleared');
  }, [success]);

  const handleAddToCart = useCallback(
    (product: MockProduct) => {
      try {
        const storedCart = localStorage.getItem('orzu-cart');
        const cartItems = storedCart ? JSON.parse(storedCart) : [];

        cartItems.push({
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.discountPrice ?? product.price,
          image: product.image,
          color: product.colors[0]?.hexCode ?? '',
          size: product.sizes[0] ?? '',
          quantity: 1,
        });

        localStorage.setItem('orzu-cart', JSON.stringify(cartItems));
        const count = cartItems.reduce((sum: number, item: { quantity: number }) => sum + item.quantity, 0);
        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count } }));
        success('Added to cart!', product.name);
      } catch {
        showError('Failed to add to cart');
      }
    },
    [success, showError],
  );

  const wishlistProducts = MOCK_PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  if (!mounted) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton aspect-[3/4] w-full rounded-xl" />
        ))}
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
            {wishlistIds.length} saved item{wishlistIds.length !== 1 ? 's' : ''}
          </p>
        </div>
        {wishlistProducts.length > 0 && (
          <Button variant="ghost" size="sm" onClick={handleClearAll}>
            Clear All
          </Button>
        )}
      </div>

      {wishlistProducts.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7" />}
          headline="Your wishlist is empty"
          description="Save items you love by tapping the heart icon on any product."
          actionLabel="Browse Products"
          onAction={() => (window.location.href = '/products')}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {wishlistProducts.map((product) => {
            const hasDiscount =
              product.discountPrice &&
              product.discountPrice > 0 &&
              product.discountPrice < product.price;
            return (
              <Card key={product.id} className="group relative overflow-hidden p-0">
                {/* Image */}
                <Link
                  href={`/products/${product.slug}`}
                  className="focus-ring block aspect-[3/4] overflow-hidden bg-neutral-100"
                >
                  <div className="flex h-full w-full items-center justify-center text-neutral-300">
                    <ShoppingBag className="h-10 w-10" />
                  </div>
                </Link>

                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => handleRemove(product.id)}
                  className="focus-ring absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm text-neutral-400 hover:text-danger-600 transition-colors"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                {/* Info */}
                <div className="p-3">
                  <Link
                    href={`/products/${product.slug}`}
                    className="focus-ring text-sm font-semibold text-neutral-900 hover:text-accent-600 transition-colors line-clamp-1"
                  >
                    {product.name}
                  </Link>

                  <p className="mt-1 text-sm font-bold text-accent-600">
                    {hasDiscount
                      ? formatPrice(product.discountPrice!)
                      : formatPrice(product.price)}
                    {hasDiscount && (
                      <span className="ml-1.5 text-xs text-neutral-400 line-through">
                        {formatPrice(product.price)}
                      </span>
                    )}
                  </p>

                  <Button
                    variant="primary"
                    size="sm"
                    className="mt-3 w-full"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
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
