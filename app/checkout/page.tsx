import React from 'react';
import type { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { getOrCreateCartId } from '@/lib/cart-cookie';
import { CartRepository } from '@/lib/repositories';
import CheckoutClient from './CheckoutClient';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Complete your purchase securely.',
};

export default async function CheckoutPage() {
  const session = await auth();
  let cartId = '';
  let initialItems: any[] = [];
  let initialSubtotal = 0;

  try {
    const cookieCartId = await getOrCreateCartId();
    const cart = await CartRepository.findOrCreate({
      userId: session?.user?.id ?? null,
      sessionId: cookieCartId,
    });
    cartId = cart.id;

    const rows = await CartRepository.getCartItems(cart.id);
    for (const row of rows) {
      const ci = row.cart_items;
      const p = row.products as any;
      if (!ci || !p) continue;
      const price =
        p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price;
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
      initialSubtotal += price * ci.quantity;
    }
  } catch {
    // Fallback — empty
  }

  return (
    <CheckoutClient
      initialCartId={cartId}
      initialItems={initialItems}
      initialSubtotal={initialSubtotal}
      isLoggedIn={!!session?.user}
      userId={session?.user?.id ?? null}
    />
  );
}
