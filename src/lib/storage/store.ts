import { DEFAULT_PREFERENCES } from '@/constants';
import { createSampleData } from '@/data/sampleData';
import { nowIso } from './ids';
import { STORAGE_KEYS } from './keys';
import { isBrowser, readRaw, safeJsonParse, writeJSON, writeRaw } from './localStorage';

/*
 * A tiny reactive layer over Local Storage:
 * - values are parsed once and cached (fast, stable references for React)
 * - writes update the cache and notify subscribers in this tab
 * - the `storage` event keeps other open tabs in sync
 */

type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();
const cache = new Map<string, unknown>();
let windowListenerAttached = false;
let initialized = false;

/** Seeds sample data and default preferences the very first time the app runs in this browser. */
function ensureInitialized() {
  if (initialized || !isBrowser()) return;
  initialized = true;
  if (readRaw(STORAGE_KEYS.initialized)) return;
  try {
    const hasData = readRaw(STORAGE_KEYS.tasks) !== null || readRaw(STORAGE_KEYS.categories) !== null;
    if (!hasData) {
      const sample = createSampleData();
      writeJSON(STORAGE_KEYS.categories, sample.categories);
      writeJSON(STORAGE_KEYS.tasks, sample.tasks);
    }
    if (readRaw(STORAGE_KEYS.preferences) === null) {
      writeJSON(STORAGE_KEYS.preferences, { ...DEFAULT_PREFERENCES, memberSince: nowIso() });
    }
    writeRaw(STORAGE_KEYS.initialized, nowIso());
  } catch {
    /* storage unavailable – the app still works in memory with empty data */
  }
}

function notify(key: string) {
  listeners.get(key)?.forEach((listener) => listener());
}

function attachWindowListener() {
  if (windowListenerAttached || !isBrowser()) return;
  windowListenerAttached = true;
  window.addEventListener('storage', (event) => {
    if (event.storageArea !== window.localStorage) return;
    if (event.key === null) {
      cache.clear();
      listeners.forEach((_, key) => notify(key));
    } else if (listeners.has(event.key)) {
      cache.delete(event.key);
      notify(event.key);
    }
  });
}

export function subscribeStore(key: string, listener: Listener): () => void {
  attachWindowListener();
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(listener);
  return () => {
    set.delete(listener);
  };
}

/** Reads a key (parsed + validated once, then served from cache). */
export function readStore<T>(key: string, fallback: T, sanitize: (value: unknown) => T | null): T {
  ensureInitialized();
  if (cache.has(key)) return cache.get(key) as T;
  const parsed = safeJsonParse(readRaw(key));
  const value = parsed === undefined ? fallback : (sanitize(parsed) ?? fallback);
  cache.set(key, value);
  return value;
}

/** Persists a value and notifies every subscriber. Throws StorageError if the browser refuses. */
export function writeStore<T>(key: string, value: T): void {
  writeJSON(key, value);
  cache.set(key, value);
  notify(key);
}

/** Writes several keys; if any write fails, previous values are restored. */
export function writeStoreBatch(entries: { key: string; value: unknown }[]): void {
  const previous = entries.map(({ key }) => ({ key, raw: readRaw(key) }));
  try {
    entries.forEach(({ key, value }) => writeJSON(key, value));
  } catch (error) {
    previous.forEach(({ key, raw }) => {
      try {
        if (raw === null) window.localStorage.removeItem(key);
        else writeRaw(key, raw);
      } catch {
        /* best effort */
      }
    });
    throw error;
  }
  entries.forEach(({ key, value }) => {
    cache.set(key, value);
    notify(key);
  });
}

/** Removes a key from storage and cache. */
export function removeStore(key: string): void {
  if (isBrowser()) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
  cache.delete(key);
  notify(key);
}

/** Raw JSON read without caching (used for one-off values such as dates). */
export function readValue(key: string): unknown {
  return safeJsonParse(readRaw(key));
}
