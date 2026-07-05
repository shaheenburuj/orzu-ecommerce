'use client';

import { useState, useEffect, useCallback } from 'react';

// ── Helpers ───────────────────────────────────────────────────────────

const STORAGE_KEY = 'orzu_wishlist';

function loadWishlistFromStorage(): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Ensure all values are numbers
    return parsed.filter((id: unknown): id is number => typeof id === 'number');
  } catch {
    return [];
  }
}

function persistWishlist(items: number[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage full or unavailable — silently ignore
  }
}

// ── Hook ──────────────────────────────────────────────────────────────

export interface UseWishlistReturn {
  /** Array of wishlisted product IDs */
  items: number[];
  /** True while initial localStorage restore is pending */
  loading: boolean;

  /** Toggle a product in the wishlist — adds if absent, removes if present */
  toggle: (productId: number) => void;

  /** Check whether a product is currently wishlisted */
  isWishlisted: (productId: number) => boolean;

  /** Remove all items from the wishlist */
  clear: () => void;
}

export function useWishlist(): UseWishlistReturn {
  const [items, setItems] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = loadWishlistFromStorage();
      setItems(stored);
    } catch {
      // Ignore storage errors on initial load
    } finally {
      setLoaded(true);
    }
  }, []);

  // Persist to localStorage on every change
  useEffect(() => {
    if (loaded) {
      persistWishlist(items);
    }
  }, [items, loaded]);

  const toggle = useCallback((productId: number) => {
    setItems((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        return prev.filter((id) => id !== productId);
      }
      return [...prev, productId];
    });
  }, []);

  const isWishlisted = useCallback(
    (productId: number): boolean => {
      return items.includes(productId);
    },
    [items],
  );

  const clear = useCallback(() => {
    setItems([]);
  }, []);

  return {
    items,
    loading: !loaded,
    toggle,
    isWishlisted,
    clear,
  };
}
