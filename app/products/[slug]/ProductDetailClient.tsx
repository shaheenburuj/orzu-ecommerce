'use client';

import React, { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Heart,
  ChevronLeft,
  ChevronRight,
  Check,
  Truck,
  Shield,
  RotateCcw,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { QuantitySelector } from '@/components/ui/QuantitySelector';
import { useToast } from '@/components/ui/Toast';
import Breadcrumbs, { type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import ProductCard from '@/components/storefront/ProductCard';
import type { MockProduct } from '@/components/storefront/mock-data';
import { addToCartAction, ensureSessionAction, getMyCartAction } from '@/lib/actions/cart-actions';

interface ProductDetailClientProps {
  product: MockProduct;
  relatedProducts: MockProduct[];
  initialCartId: string;
}

export default function ProductDetailClient({
  product,
  relatedProducts,
  initialCartId,
}: ProductDetailClientProps) {
  const { success, error } = useToast();

  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.hexCode ?? '');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? '');
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [cartId, setCartId] = useState(initialCartId);

  // Ensure a session exists and get a real cart ID
  useEffect(() => {
    if (!cartId) {
      (async () => {
        await ensureSessionAction();
        const cartRes = await getMyCartAction();
        if (cartRes.success && cartRes.data) {
          setCartId(cartRes.data.cartId);
        }
      })();
    }
  }, [cartId]);

  const isOutOfStock = product.stock <= 0;
  const hasDiscount =
    product.discountPrice &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - (product.discountPrice ?? 0)) / product.price) * 100,
      )
    : 0;

  // Build images array with placeholder fallback
  const allImages = product.images.length > 0 ? product.images : [''];

  const breadcrumbs: BreadcrumbItem[] = [
    { label: product.category, href: `/products?category=${product.categorySlug}` },
    { label: product.name },
  ];

  const handleAddToCart = useCallback(async () => {
    if (isOutOfStock || !cartId) return;

    setIsAddingToCart(true);

    try {
      const res = await addToCartAction(
        cartId,
        product.id,
        selectedColor,
        selectedSize,
        quantity,
      );

      if (!res.success) {
        error('Failed to add to cart', res.error ?? 'Please try again');
        setIsAddingToCart(false);
        return;
      }

      success('Added to cart!', `${product.name} — Qty: ${quantity}`);

      // Dispatch event for header badge to update
      const cartRes = await getMyCartAction();
      if (cartRes.success && cartRes.data) {
        window.dispatchEvent(
          new CustomEvent('cart-updated', { detail: { count: cartRes.data.itemCount } }),
        );
      }
    } catch {
      error('Failed to add to cart', 'Please try again');
    }

    setIsAddingToCart(false);
  }, [product, selectedColor, selectedSize, quantity, isOutOfStock, cartId, success, error]);

  const handleToggleWishlist = useCallback(() => {
    try {
      const stored = localStorage.getItem('orzu-wishlist');
      const items: number[] = stored ? JSON.parse(stored) : [];
      const index = items.indexOf(product.id);

      if (index >= 0) {
        items.splice(index, 1);
        setIsWishlisted(false);
        success('Removed from wishlist');
      } else {
        items.push(product.id);
        setIsWishlisted(true);
        success('Added to wishlist');
      }

      localStorage.setItem('orzu-wishlist', JSON.stringify(items));
      window.dispatchEvent(new CustomEvent('wishlist-updated', { detail: { count: items.length } }));
    } catch {
      error('Failed to update wishlist');
    }
  }, [product.id, success, error]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      <Breadcrumbs items={breadcrumbs} />

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Left — Image Gallery */}
        <div>
          {/* Main image */}
          <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100">
            {allImages[activeImageIndex] ? (
              <img
                src={allImages[activeImageIndex]}
                alt={`${product.name} — Image ${activeImageIndex + 1}`}
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-150 cursor-zoom-in"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center text-neutral-300">
                <ShoppingBag className="h-20 w-20" aria-hidden="true" />
                <p className="mt-2 text-sm">{product.name}</p>
              </div>
            )}

            {/* Badges on image */}
            <div className="absolute left-3 top-3 flex flex-col gap-1">
              {product.isNew && <Badge variant="new">New</Badge>}
              {hasDiscount && <Badge variant="sale">-{discountPercent}%</Badge>}
            </div>

            {/* Image nav arrows */}
            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIndex((prev) =>
                      prev > 0 ? prev - 1 : allImages.length - 1,
                    )
                  }
                  className="focus-ring absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm shadow-soft transition-colors hover:bg-white"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5 text-neutral-700" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIndex((prev) =>
                      prev < allImages.length - 1 ? prev + 1 : 0,
                    )
                  }
                  className="focus-ring absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm shadow-soft transition-colors hover:bg-white"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5 text-neutral-700" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail strip */}
          {allImages.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {allImages.map((img, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setActiveImageIndex(index)}
                  className={cn(
                    'focus-ring flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-150',
                    index === activeImageIndex
                      ? 'border-accent-500'
                      : 'border-transparent opacity-60 hover:opacity-100',
                  )}
                >
                  <div className="h-16 w-16 bg-neutral-100">
                    {img ? (
                      <img
                        src={img}
                        alt={`${product.name} thumbnail ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-neutral-300">
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right — Product Info */}
        <div className="flex flex-col lg:sticky lg:top-24 lg:self-start">
          {/* Category */}
          <Link
            href={`/products?category=${product.categorySlug}`}
            className="focus-ring mb-2 text-xs font-semibold uppercase tracking-widest text-accent-600 hover:text-accent-700"
          >
            {product.category}
          </Link>

          {/* Name */}
          <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
            {product.name}
          </h1>

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-3">
            {hasDiscount ? (
              <>
                <span className="text-2xl font-bold text-accent-600">
                  {formatPrice(product.discountPrice!)}
                </span>
                <span className="text-lg text-neutral-400 line-through">
                  {formatPrice(product.price)}
                </span>
                <Badge variant="sale">-{discountPercent}%</Badge>
              </>
            ) : (
              <span className="text-2xl font-bold text-neutral-900">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Stock indicator */}
          <p
            className={cn(
              'mt-2 text-sm',
              isOutOfStock ? 'text-danger-600' : 'text-success-600',
            )}
          >
            {isOutOfStock
              ? 'Out of Stock'
              : `In Stock (${product.stock} available)`}
          </p>

          {/* SKU & Material */}
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-neutral-500">
            <span>
              SKU:{' '}
              <span className="font-mono text-neutral-700">{product.sku}</span>
            </span>
            {product.material && (
              <span>
                Material:{' '}
                <span className="text-neutral-700">{product.material}</span>
              </span>
            )}
          </div>

          <hr className="my-6 border-neutral-200" />

          {/* Color selector */}
          {product.colors.length > 0 && (
            <div className="mb-5">
              <h3 className="mb-2 text-sm font-semibold text-neutral-700">
                Color:{' '}
                <span className="font-normal text-neutral-500">
                  {product.colors.find((c) => c.hexCode === selectedColor)?.name ?? ''}
                </span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => {
                  const isActive = color.hexCode === selectedColor;
                  return (
                    <button
                      key={color.hexCode}
                      type="button"
                      onClick={() => setSelectedColor(color.hexCode)}
                      className={cn(
                        'focus-ring inline-flex h-9 w-9 items-center justify-center rounded-full transition-all duration-150',
                        isActive && 'ring-2 ring-accent-500 ring-offset-2',
                      )}
                      style={{ backgroundColor: color.hexCode }}
                      title={color.name}
                      aria-label={`Select ${color.name}`}
                      aria-pressed={isActive}
                    >
                      {isActive && (
                        <Check className="h-4 w-4 text-white drop-shadow" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size selector */}
          {product.sizes.length > 0 && (
            <div className="mb-5">
              <h3 className="mb-2 text-sm font-semibold text-neutral-700">
                Size
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const isActive = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        'focus-ring rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-150',
                        isActive
                          ? 'border-accent-500 bg-accent-50 text-accent-600'
                          : 'border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50',
                      )}
                      aria-pressed={isActive}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart */}
          <div className="flex items-center gap-4">
            <QuantitySelector
              value={quantity}
              onChange={setQuantity}
              min={1}
              max={product.stock}
              disabled={isOutOfStock}
            />

            <Button
              variant="primary"
              size="lg"
              className="flex-1"
              disabled={isOutOfStock || !cartId}
              isLoading={isAddingToCart}
              onClick={handleAddToCart}
              leftIcon={<ShoppingBag className="h-5 w-5" />}
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </Button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              className={cn(
                'focus-ring inline-flex h-12 w-12 items-center justify-center rounded-lg border transition-colors',
                isWishlisted
                  ? 'border-accent-200 bg-accent-50 text-accent-600'
                  : 'border-neutral-200 text-neutral-400 hover:border-neutral-300 hover:text-neutral-600',
              )}
              aria-label={
                isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
              }
            >
              <Heart className={cn('h-5 w-5', isWishlisted && 'fill-current')} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
            <div className="flex flex-col items-center text-center">
              <Truck className="mb-1 h-5 w-5 text-neutral-500" />
              <span className="text-xs text-neutral-600">
                Free shipping over Rs. 3,000
              </span>
            </div>
            <div className="flex flex-col items-center text-center">
              <Shield className="mb-1 h-5 w-5 text-neutral-500" />
              <span className="text-xs text-neutral-600">
                Authentic guaranteed
              </span>
            </div>
            <div className="flex flex-col items-center text-center">
              <RotateCcw className="mb-1 h-5 w-5 text-neutral-500" />
              <span className="text-xs text-neutral-600">7-day returns</span>
            </div>
          </div>

          {/* Description */}
          <div className="mt-8">
            <h2 className="text-lg font-semibold text-neutral-900">
              Description
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900">
            You May Also Like
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
