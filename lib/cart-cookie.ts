/**
 * Cart Cookie Helper — server-side utilities for managing the cart ID cookie.
 *
 * The cart ID is stored in a non-httpOnly cookie named `orzu-cart-id` so
 * client components can read it and pass it to server actions.
 *
 * On the server, use `getOrCreateCartId()` from a server component or
 * route handler.  On the client, read `document.cookie` directly.
 */

import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';

const CART_COOKIE = 'orzu-cart-id';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

/**
 * Read the current cart ID from the cookie, creating a new one if it
 * doesn't exist and setting the cookie on the response.
 *
 * Call this from server components / route handlers only.
 */
export async function getOrCreateCartId(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(CART_COOKIE)?.value;
  if (existing) return existing;

  const newId = uuidv4();
  cookieStore.set(CART_COOKIE, newId, {
    httpOnly: false,       // allow client-side read
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: MAX_AGE,
    path: '/',
  });
  return newId;
}

/**
 * Read the cart ID from the cookie without creating one.  Returns
 * `null` if absent — useful for anonymous read-only checks.
 */
export async function peekCartId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(CART_COOKIE)?.value ?? null;
}
