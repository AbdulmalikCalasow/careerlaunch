import { useEffect, useState } from "react";

// Returns the value only after it has stopped changing for `delay` ms
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Wait `delay` ms, then update
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // If the value changes again first, cancel the old timer
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}