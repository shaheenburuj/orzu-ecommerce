'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { QuantitySelector } from '@/components/ui/QuantitySelector';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  getMyCartAction,
  updateCartItemAction,
  removeFromCartAction,
  clearCartAction,
  ensureSessionAction,
} from '@/lib/actions/cart-actions';

interface CartItem {
  id: number;
  cartId: string;
  productId: number;
  name: string;
  slug: string;
  image: string;
  price: number;
  discountPrice: number | null;
  color: string | null;
  size: string | null;
  quantity: number;
  stock: number;
}

interface CartPageClientProps {
  initialCartId: string;
  initialItems: CartItem[];
  initialCount: number;
  initialSubtotal: number;
}

const FREE_SHIPPING_THRESHOLD = 3000;
const SHIPPING_COST = 250;

export default function CartPageClient({
  initialCartId,
  initialItems,
  initialCount,
  initialSubtotal,
}: CartPageClientProps) {
  const { success, error: showError } = useToast();
  const [cartId, setCartId] = useState(initialCartId);
  const [cartItems, setCartItems] = useState<CartItem[]>(initialItems);
  const [mounted, setMounted] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // On mount: ensure session cookie exists and refresh cart from server
  useEffect(() => {
    setMounted(true);

    async function init() {
      // Ensure the session cookie is set (for guest carts)
      const sessRes = await ensureSessionAction();
      if (!sessRes.success) return;

      // Fetch the latest cart from the server
      const cartRes = await getMyCartAction();
      if (cartRes.success && cartRes.data) {
        setCartId(cartRes.data.cartId);
        setCartItems(cartRes.data.items as CartItem[]);
        // Dispatch event for Header badge
        window.dispatchEvent(
          new CustomEvent('cart-updated', { detail: { count: cartRes.data.itemCount } }),
        );
      }
    }

    init();
  }, []);

  const emitUpdate = useCallback((count: number) => {
    window.dispatchEvent(
      new CustomEvent('cart-updated', { detail: { count } }),
    );
  }, []);

  const handleQuantityChange = useCallback(
    async (itemId: number, newQuantity: number) => {
      const clamped = Math.max(1, newQuantity);
      // Optimistic update
      setCartItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, quantity: clamped } : item,
        ),
      );

      const res = await updateCartItemAction(itemId, clamped);
      if (!res.success) {
        showError('Failed to update quantity');
        // Revert by re-fetching
        const cartRes = await getMyCartAction();
        if (cartRes.success && cartRes.data) {
          setCartItems(cartRes.data.items as CartItem[]);
        }
        return;
      }

      const newCount = cartItems.reduce(
        (sum, item) => sum + (item.id === itemId ? clamped : item.quantity),
        0,
      );
      emitUpdate(newCount);
    },
    [cartItems, showError, emitUpdate],
  );

  const handleRemoveItem = useCallback(
    async (itemId: number) => {
      const res = await removeFromCartAction(itemId);
      if (!res.success) {
        showError('Failed to remove item');
        return;
      }

      const updated = cartItems.filter((item) => item.id !== itemId);
      setCartItems(updated);
      setConfirmDeleteId(null);
      success('Item removed from cart');

      const newCount = updated.reduce((sum, item) => sum + item.quantity, 0);
      emitUpdate(newCount);
    },
    [cartItems, success, showError, emitUpdate],
  );

  const handleClearCart = useCallback(async () => {
    if (!cartId) return;
    const res = await clearCartAction(cartId);
    if (!res.success) {
      showError('Failed to clear cart');
      return;
    }
    setCartItems([]);
    emitUpdate(0);
    success('Cart cleared');
  }, [cartId, success, showError, emitUpdate]);

  const getColorName = (hex: string) => {
    const colorMap: Record<string, string> = {
      '#1a1a1a': 'Black',
      '#d4a574': 'Tan',
      '#800020': 'Burgundy',
      '#0a2342': 'Navy',
      '#f5f0e1': 'Cream',
      '#556b2f': 'Olive',
      '#b76e79': 'Rose Gold',
      '#c0c0c0': 'Silver',
      '#8b4513': 'Brown',
      '#b22222': 'Red',
      '#c19a6b': 'Camel',
      '#fafafa': 'White',
      '#808080': 'Grey',
      '#c08081': 'Dusty Rose',
      '#ffb6c1': 'Pink',
      '#e6e6fa': 'Lavender',
      '#ffd700': 'Yellow',
      '#2e8b57': 'Green',
      '#de5d83': 'Blush',
      '#483c32': 'Taupe',
      '#008080': 'Teal',
    };
    return colorMap[hex] ?? hex;
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="skeleton h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
          Shopping Cart
        </h1>
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" />}
          headline="Your cart is empty"
          description="Looks like you haven't added anything yet"
          actionLabel="Start Shopping"
          onAction={() => (window.location.href = '/products')}
        />
      </div>
    );
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = qualifiesForFreeShipping ? 0 : SHIPPING_COST;
  const total = subtotal + shipping;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
          Shopping Cart
        </h1>
        <Button variant="ghost" size="sm" onClick={handleClearCart}>
          Clear Cart
        </Button>
      </div>

      {/* Free shipping progress */}
      {!qualifiesForFreeShipping && (
        <div className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm text-neutral-600">
          Add{' '}
          <span className="font-semibold text-accent-600">
            {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)}
          </span>{' '}
          more to qualify for free shipping!
        </div>
      )}
      {qualifiesForFreeShipping && (
        <div className="mt-4 rounded-lg border border-success-200 bg-success-100 p-3 text-sm font-medium text-success-700">
          You&apos;ve qualified for free shipping!
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Cart items */}
        <div className="space-y-4">
          {cartItems.map((item) => (
            <Card
              key={`${item.id}`}
              className="flex gap-4 p-4 sm:gap-6 sm:p-6"
            >
              {/* Image */}
              <Link
                href={`/products/${item.slug}`}
                className="focus-ring h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-100 sm:h-24 sm:w-24"
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-neutral-300">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                )}
              </Link>

              {/* Details */}
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <Link
                    href={`/products/${item.slug}`}
                    className="focus-ring text-sm font-semibold text-neutral-900 hover:text-accent-600 transition-colors"
                  >
                    {item.name}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-neutral-500">
                    {item.color && <span>Color: {getColorName(item.color)}</span>}
                    {item.size && <span>Size: {item.size}</span>}
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between gap-4">
                  <QuantitySelector
                    value={item.quantity}
                    onChange={(qty) => handleQuantityChange(item.id, qty)}
                    min={1}
                    max={99}
                    size="sm"
                  />

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-neutral-900 whitespace-nowrap">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="focus-ring inline-flex items-center justify-center rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-danger-600 transition-colors"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Order summary */}
        <div>
          <Card className="sticky top-24">
            <h2 className="text-lg font-semibold text-neutral-900">
              Order Summary
            </h2>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-medium text-neutral-900">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                <span
                  className={cn(
                    'font-medium',
                    qualifiesForFreeShipping
                      ? 'text-success-600'
                      : 'text-neutral-900',
                  )}
                >
                  {qualifiesForFreeShipping
                    ? 'Free'
                    : formatPrice(SHIPPING_COST)}
                </span>
              </div>
              <hr className="border-neutral-200" />
              <div className="flex justify-between text-base font-bold text-neutral-900">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Link href="/checkout" className="mt-6 block">
              <Button variant="primary" size="lg" className="w-full">
                Proceed to Checkout
              </Button>
            </Link>

            <Link
              href="/products"
              className="focus-ring mt-3 flex items-center justify-center gap-2 text-sm text-neutral-500 hover:text-accent-600 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Continue Shopping
            </Link>
          </Card>
        </div>
      </div>

      {/* Confirm delete dialog */}
      {confirmDeleteId !== null && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => setConfirmDeleteId(null)}
          onConfirm={() => handleRemoveItem(confirmDeleteId)}
          title="Remove item?"
          description="Are you sure you want to remove this item from your cart?"
          confirmLabel="Remove"
          variant="danger"
        />
      )}
    </div>
  );
}
