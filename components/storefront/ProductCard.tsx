'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

export interface ProductCardProduct {
  id: number;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number | null;
  image?: string;
  isNew?: boolean;
  isTrending?: boolean;
  material?: string;
  stock?: number;
  colors?: { name: string; hexCode: string }[];
}

export interface ProductCardProps {
  product: ProductCardProduct;
  /** Additional class names */
  className?: string;
}

function getWishlist(): number[] {
  try {
    const stored = localStorage.getItem('orzu-wishlist');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function toggleWishlistId(productId: number): boolean {
  const current = getWishlist();
  const index = current.indexOf(productId);
  if (index >= 0) {
    current.splice(index, 1);
    localStorage.setItem('orzu-wishlist', JSON.stringify(current));
    window.dispatchEvent(new CustomEvent('wishlist-updated', { detail: { count: current.length } }));
    return false;
  } else {
    current.push(productId);
    localStorage.setItem('orzu-wishlist', JSON.stringify(current));
    window.dispatchEvent(new CustomEvent('wishlist-updated', { detail: { count: current.length } }));
    return true;
  }
}

const ProductCard: React.FC<ProductCardProps> = ({ product, className }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setIsWishlisted(getWishlist().includes(product.id));
  }, [product.id]);

  const handleWishlistToggle = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const now = toggleWishlistId(product.id);
    setIsWishlisted(now);
  }, [product.id]);

  const hasDiscount = product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price;
  const isOutOfStock = product.stock !== undefined && product.stock <= 0;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - (product.discountPrice ?? 0)) / product.price) * 100)
    : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn(
        'focus-ring group relative flex flex-col rounded-xl border border-neutral-200 bg-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-elevated',
        className,
      )}
    >
      {/* Image container */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-t-xl bg-neutral-100">
        {/* Product image */}
        {product.image && !imageError ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ShoppingBag className="h-10 w-10 text-neutral-300" aria-hidden="true" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.isNew && <Badge variant="new">New</Badge>}
          {hasDiscount && <Badge variant="sale">-{discountPercent}%</Badge>}
          {product.isTrending && <Badge variant="warning">Trending</Badge>}
          {isOutOfStock && <Badge variant="default">Out of Stock</Badge>}
        </div>

        {/* Wishlist heart */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          className={cn(
            'focus-ring absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm transition-colors duration-150',
            'hover:bg-white',
            isWishlisted ? 'text-accent-600' : 'text-neutral-400',
          )}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            className={cn('h-4 w-4', isWishlisted && 'fill-current')}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Product info */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-sm font-semibold text-neutral-900 line-clamp-2 group-hover:text-accent-600 transition-colors duration-150">
          {product.name}
        </h3>

        {product.material && (
          <p className="mt-0.5 text-xs text-neutral-400">{product.material}</p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-2">
          {hasDiscount ? (
            <>
              <span className="text-sm font-bold text-accent-600">
                {formatPrice(product.discountPrice!)}
              </span>
              <span className="text-xs text-neutral-400 line-through">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="text-sm font-bold text-neutral-900">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Color chips */}
        {product.colors && product.colors.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((color) => (
              <span
                key={color.hexCode}
                className="inline-block h-3 w-3 rounded-full border border-neutral-200"
                style={{ backgroundColor: color.hexCode }}
                title={color.name}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="text-[10px] text-neutral-400">+{product.colors.length - 4}</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
};

ProductCard.displayName = 'ProductCard';

export default ProductCard;
export { ProductCard };
