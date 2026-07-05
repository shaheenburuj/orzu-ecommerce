'use client';

import { useState, useEffect } from 'react';

/**
 * Debounce a value by the given delay (in milliseconds).
 * Returns the debounced value that updates only after `delay` ms of
 * inactivity since the last change.
 *
 * @example
 * ```tsx
 * const [search, setSearch] = useState('');
 * const debouncedSearch = useDebounce(search, 300);
 * // use debouncedSearch in API calls
 * ```
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
