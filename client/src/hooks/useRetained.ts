import { useRef } from 'react';

export function useRetained<T>(value: T | null): T | null {
  const retained = useRef<T | null>(null);

  if (value !== null) {
    retained.current = value;
  }

  return retained.current;
}
