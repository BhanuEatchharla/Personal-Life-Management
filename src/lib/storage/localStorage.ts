import { STORAGE_PREFIX } from './keys';

/** Thrown when the browser refuses to save (quota exceeded, private mode, disabled storage…). */
export class StorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StorageError';
  }
}

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

/** Reads a raw string; returns null when missing or when storage is unavailable. */
export function readRaw(key: string): string | null {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Writes a raw string; throws StorageError with a friendly message on failure. */
export function writeRaw(key: string, value: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    const quota =
      error instanceof DOMException && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    throw new StorageError(
      quota
        ? 'Browser storage is full. Export your data, then remove old tasks or a large avatar image.'
        : 'Your browser blocked saving data (storage may be disabled or in private mode).',
    );
  }
}

export function removeRaw(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/** Parses JSON safely – returns undefined instead of throwing on invalid input. */
export function safeJsonParse(raw: string | null): unknown {
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function readJSON<T>(key: string, fallback: T, sanitize: (value: unknown) => T | null): T {
  const parsed = safeJsonParse(readRaw(key));
  if (parsed === undefined) return fallback;
  return sanitize(parsed) ?? fallback;
}

export function writeJSON(key: string, value: unknown): string {
  const raw = JSON.stringify(value);
  writeRaw(key, raw);
  return raw;
}

/** Approximate bytes used by TaskFlow keys (UTF-16 → 2 bytes per character). */
export function getStorageUsage(): number {
  if (!isBrowser()) return 0;
  let bytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) bytes += (key.length + (window.localStorage.getItem(key)?.length ?? 0)) * 2;
    }
  } catch {
    return 0;
  }
  return bytes;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
