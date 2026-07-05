'use client';

import { useReducer, useEffect, useCallback, useMemo, useState } from 'react';

// ── Types ─────────────────────────────────────────────────────────────

export interface CartItemData {
  /** Unique local id for this cart entry (not the product id) */
  id: string;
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

interface CartState {
  items: CartItemData[];
  loaded: boolean;
}

type CartAction =
  | { type: 'LOAD'; items: CartItemData[] }
  | { type: 'ADD_ITEM'; item: CartItemData }
  | { type: 'UPDATE_QUANTITY'; id: string; quantity: number }
  | { type: 'REMOVE_ITEM'; id: string }
  | { type: 'CLEAR' };

// ── Helpers ───────────────────────────────────────────────────────────

const STORAGE_KEY = 'orzu_cart';

function generateId(): string {
  return `cart-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function loadCartFromStorage(): CartItemData[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function persistCart(items: CartItemData[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage full or unavailable — silently ignore
  }
}

// ── Reducer ───────────────────────────────────────────────────────────

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'LOAD':
      return { ...state, items: action.items, loaded: true };

    case 'ADD_ITEM': {
      // If the same productId + color + size exists, increment quantity
      const existingIndex = state.items.findIndex(
        (i) =>
          i.productId === action.item.productId &&
          i.color === action.item.color &&
          i.size === action.item.size,
      );

      if (existingIndex >= 0) {
        const updated = [...state.items];
        const existing = updated[existingIndex];
        const newQty = existing.quantity + action.item.quantity;
        updated[existingIndex] = {
          ...existing,
          quantity: Math.min(newQty, existing.stock),
        };
        return { ...state, items: updated };
      }

      return { ...state, items: [...state.items, action.item] };
    }

    case 'UPDATE_QUANTITY': {
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((i) => i.id !== action.id),
        };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.id
            ? { ...i, quantity: Math.min(action.quantity, i.stock) }
            : i,
        ),
      };
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.id),
      };

    case 'CLEAR':
      return { ...state, items: [] };

    default:
      return state;
  }
}

// ── Initial State ─────────────────────────────────────────────────────

const initialState: CartState = {
  items: [],
  loaded: false,
};

// ── Hook ──────────────────────────────────────────────────────────────

export interface UseCartReturn {
  /** All items currently in the cart */
  items: CartItemData[];
  /** Total number of items (sum of quantities) */
  itemCount: number;
  /** Sum of (price or discountPrice × quantity) for all items */
  subtotal: number;
  /** True while initial localStorage restore is pending */
  loading: boolean;
  /** Error message, if any */
  error: string | null;

  /** Add an item (or increment if same productId+color+size exists) */
  addItem: (
    product: {
      id: number;
      name: string;
      slug: string;
      image: string;
      price: number;
      discountPrice: number | null;
      stock: number;
    },
    color?: string | null,
    size?: string | null,
    quantity?: number,
  ) => void;

  /** Update the quantity of a specific cart item (0 removes it) */
  updateQuantity: (itemId: string, quantity: number) => void;

  /** Remove an item from the cart */
  removeItem: (itemId: string) => void;

  /** Remove all items from the cart */
  clearCart: () => void;

  /** Check whether a product is already in the cart */
  isInCart: (productId: number) => boolean;
}

export function useCart(): UseCartReturn {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [error, setError] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const items = loadCartFromStorage();
      dispatch({ type: 'LOAD', items });
    } catch (e) {
      setError('Failed to load cart from storage');
    }
  }, []);

  // Persist to localStorage on every change (after initial load)
  useEffect(() => {
    if (state.loaded) {
      try {
        persistCart(state.items);
      } catch (e) {
        setError('Failed to save cart');
      }
    }
  }, [state.items, state.loaded]);

  // ── Derived state ────────────────────────────────────────────────

  const itemCount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items],
  );

  const subtotal = useMemo(
    () =>
      state.items.reduce((sum, item) => {
        const unitPrice = item.discountPrice ?? item.price;
        return sum + unitPrice * item.quantity;
      }, 0),
    [state.items],
  );

  // ── Actions ─────────────────────────────────────────────────────

  const addItem = useCallback(
    (
      product: {
        id: number;
        name: string;
        slug: string;
        image: string;
        price: number;
        discountPrice: number | null;
        stock: number;
      },
      color?: string | null,
      size?: string | null,
      quantity = 1,
    ) => {
      if (quantity <= 0) return;
      if (product.stock < 1) {
        setError('This product is out of stock');
        return;
      }

      const cartItem: CartItemData = {
        id: generateId(),
        productId: product.id,
        name: product.name,
        slug: product.slug,
        image: product.image,
        price: product.price,
        discountPrice: product.discountPrice,
        color: color ?? null,
        size: size ?? null,
        quantity: Math.min(quantity, product.stock),
        stock: product.stock,
      };

      dispatch({ type: 'ADD_ITEM', item: cartItem });
      setError(null);
    },
    [],
  );

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', id: itemId, quantity });
    setError(null);
  }, []);

  const removeItem = useCallback((itemId: string) => {
    dispatch({ type: 'REMOVE_ITEM', id: itemId });
    setError(null);
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR' });
    setError(null);
  }, []);

  const isInCart = useCallback(
    (productId: number): boolean => {
      return state.items.some((item) => item.productId === productId);
    },
    [state.items],
  );

  return {
    items: state.items,
    itemCount,
    subtotal,
    loading: !state.loaded,
    error,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    isInCart,
  };
}

