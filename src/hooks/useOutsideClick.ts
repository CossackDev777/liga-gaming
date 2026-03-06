import { useCallback, useEffect, useRef } from 'react';

export function useClickOutside<T extends HTMLElement>(callback: (event: MouseEvent) => void) {
  const ref = useRef<T | null>(null);

  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        callback(e);
      }
    },
    [callback],
  );

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [handleClickOutside]);

  return (node: T | null) => {
    ref.current = node;
  };
}
