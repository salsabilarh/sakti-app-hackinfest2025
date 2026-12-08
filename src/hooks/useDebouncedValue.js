/**
 * hooks/useDebouncedValue.js
 * Menunda perubahan nilai (mis. input pencarian) agar request tidak dikirim di setiap ketikan.
 */

import { useEffect, useState } from 'react';

export const SEARCH_DEBOUNCE_MS = 350;

export function useDebouncedValue(value, delay = SEARCH_DEBOUNCE_MS) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
