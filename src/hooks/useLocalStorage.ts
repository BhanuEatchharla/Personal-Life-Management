'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { readStore, subscribeStore, writeStore } from '@/lib/storage/store';

const SERVER_SNAPSHOT = Symbol('server-snapshot');

/**
 * Reactive, hydration-safe Local Storage value.
 *
 * - On the server and during hydration it returns `fallback` with `hydrated: false`
 *   (so markup matches and no hydration mismatch occurs).
 * - After mounting it returns the stored value and re-renders when the key changes
 *   (in this tab or another tab).
 * - `sanitize` validates stored data; invalid data falls back safely.
 *
 * `fallback` and `sanitize` must be stable references (module constants).
 */
export function useLocalStorage<T>(key: string, fallback: T, sanitize: (value: unknown) => T | null) {
  const subscribe = useCallback((listener: () => void) => subscribeStore(key, listener), [key]);
  const getSnapshot = useCallback(() => readStore<T>(key, fallback, sanitize), [key, fallback, sanitize]);
  const getServerSnapshot = useCallback(() => SERVER_SNAPSHOT as unknown as T, []);

  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = snapshot !== (SERVER_SNAPSHOT as unknown);

  /** Throws StorageError if the browser refuses to save. */
  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const previous = readStore<T>(key, fallback, sanitize);
      const value = typeof next === 'function' ? (next as (p: T) => T)(previous) : next;
      writeStore(key, value);
    },
    [key, fallback, sanitize],
  );

  return [hydrated ? snapshot : fallback, setValue, hydrated] as const;
}
