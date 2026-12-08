/** Every Local Storage key used by TaskFlow (all prefixed so clearing never touches other sites' data). */
export const STORAGE_KEYS = {
  tasks: 'taskflow:tasks',
  categories: 'taskflow:categories',
  preferences: 'taskflow:preferences',
  initialized: 'taskflow:initialized',
  ui: 'taskflow:ui',
  lastSummary: 'taskflow:last-summary',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export const STORAGE_PREFIX = 'taskflow:';
