import React from 'react';
import type { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { CartRepository } from '@/lib/repositories';
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';
import CartPageClient from './CartPageClient';

export const metadata: Metadata = {
  title: 'Shopping Cart',
  description: 'Review your items and proceed to checkout.',
};

export default async function CartPage() {
  // ── Resolve user / session ─────────────────────────────────────────
  const session = await auth();
  const userId = session?.user?.id;

  const cookieStore = await cookies();
  let sessionId = cookieStore.get('orzu-session')?.value;

  // Ensure a session cookie exists for guest cart tracking
  if (!sessionId) {
    sessionId = uuidv4();
  }

  // ── Get or create cart ──────────────────────────────────────────────
  let cartId: string;
  let initialItems: any[] = [];
  let initialCount = 0;
  let initialSubtotal = 0;

  try {
    const cart = await CartRepository.findOrCreate({
      userId: userId ?? null,
      sessionId: sessionId ?? null,
    });
    cartId = cart.id;

    const rows = await CartRepository.getCartItems(cart.id);
    for (const row of rows) {
      const ci = row.cart_items;
      const p = row.products as any;
      if (!ci || !p) continue;
      const price = p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price;
      initialItems.push({
        id: ci.id,
        cartId: ci.cartId,
        productId: ci.productId,
        name: p.name ?? 'Unknown',
        slug: p.slug ?? '',
        image: p.image ?? '',
        price,
        discountPrice: p.discountPrice ?? null,
        color: ci.color,
        size: ci.size,
        quantity: ci.quantity,
        stock: p.stock ?? 0,
      });
      initialCount += ci.quantity;
      initialSubtotal += price * ci.quantity;
    }
  } catch {
    // Fallback — empty cart
    cartId = '';
  }

  return (
    <CartPageClient
      initialCartId={cartId}
      initialItems={initialItems}
      initialCount={initialCount}
      initialSubtotal={initialSubtotal}
    />
  );
}
