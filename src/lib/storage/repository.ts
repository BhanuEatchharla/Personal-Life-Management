import { DEFAULT_PREFERENCES } from '@/constants';
import { createDefaultCategories, createSampleData } from '@/data/sampleData';
import type { AppData, Category, CategoryInput, Task, TaskInput, TaskStatus, UserPreferences } from '@/types';
import { createId, nowIso } from './ids';
import { STORAGE_KEYS } from './keys';
import { readStore, removeStore, writeStore, writeStoreBatch } from './store';
import { sanitizeCategories, sanitizePreferences, sanitizeTasks } from './validators';

/** A rule was broken (e.g. duplicate category name). Message is safe to show to users. */
export class DataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DataError';
  }
}

export const EMPTY_TASKS: Task[] = [];
export const EMPTY_CATEGORIES: Category[] = [];

/* ------------------------------------------------------------------ */
/* Read                                                                */
/* ------------------------------------------------------------------ */

export const getTasks = () => readStore(STORAGE_KEYS.tasks, EMPTY_TASKS, sanitizeTasks);
export const getCategories = () => readStore(STORAGE_KEYS.categories, EMPTY_CATEGORIES, sanitizeCategories);
export const getPreferences = () => readStore(STORAGE_KEYS.preferences, DEFAULT_PREFERENCES, sanitizePreferences);

/* ------------------------------------------------------------------ */
/* Tasks                                                               */
/* ------------------------------------------------------------------ */

function cleanInput<T extends Partial<TaskInput>>(input: T): T {
  const next = { ...input };
  if (typeof next.title === 'string') next.title = next.title.trim();
  if (typeof next.description === 'string') next.description = next.description.trim();
  return next;
}

export function createTask(input: TaskInput): Task {
  const now = nowIso();
  const task: Task = {
    id: createId('task'),
    ...cleanInput(input),
    completedAt: input.status === 'completed' ? now : null,
    createdAt: now,
    updatedAt: now,
  };
  writeStore(STORAGE_KEYS.tasks, [task, ...getTasks()]);
  return task;
}

function applyPatch(task: Task, patch: Partial<TaskInput>, now: string): Task {
  const next: Task = { ...task, ...cleanInput(patch), updatedAt: now };
  if (patch.status && patch.status !== task.status) {
    next.completedAt = patch.status === 'completed' ? now : null;
  }
  return next;
}

export function updateTask(id: string, patch: Partial<TaskInput>): Task | null {
  const now = nowIso();
  let updated: Task | null = null;
  const tasks = getTasks().map((task) => {
    if (task.id !== id) return task;
    updated = applyPatch(task, patch, now);
    return updated;
  });
  if (!updated) throw new DataError('This task no longer exists.');
  writeStore(STORAGE_KEYS.tasks, tasks);
  return updated;
}

export function updateTasks(ids: string[], patch: Partial<TaskInput>): number {
  const set = new Set(ids);
  const now = nowIso();
  let count = 0;
  const tasks = getTasks().map((task) => {
    if (!set.has(task.id)) return task;
    count += 1;
    return applyPatch(task, patch, now);
  });
  writeStore(STORAGE_KEYS.tasks, tasks);
  return count;
}

export function setTaskStatus(id: string, status: TaskStatus): Task | null {
  return updateTask(id, { status });
}

/** Deletes and returns the removed task (so it can be restored with "Undo"). */
export function deleteTask(id: string): Task | null {
  const tasks = getTasks();
  const removed = tasks.find((t) => t.id === id) ?? null;
  writeStore(
    STORAGE_KEYS.tasks,
    tasks.filter((t) => t.id !== id),
  );
  return removed;
}

export function deleteTasks(ids: string[]): Task[] {
  const set = new Set(ids);
  const tasks = getTasks();
  writeStore(
    STORAGE_KEYS.tasks,
    tasks.filter((t) => !set.has(t.id)),
  );
  return tasks.filter((t) => set.has(t.id));
}

export function restoreTasks(removed: Task[]): void {
  const existing = new Set(getTasks().map((t) => t.id));
  const categoryIds = new Set(getCategories().map((c) => c.id));
  const restored = removed
    .filter((t) => !existing.has(t.id))
    .map((t) => (t.categoryId && !categoryIds.has(t.categoryId) ? { ...t, categoryId: null } : t));
  writeStore(STORAGE_KEYS.tasks, [...restored, ...getTasks()]);
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

function assertUniqueName(name: string, ignoreId?: string) {
  const lower = name.trim().toLowerCase();
  if (getCategories().some((c) => c.id !== ignoreId && c.name.toLowerCase() === lower)) {
    throw new DataError(`A category named “${name.trim()}” already exists.`);
  }
}

export function createCategory(input: CategoryInput): Category {
  assertUniqueName(input.name);
  const now = nowIso();
  const category: Category = {
    id: createId('cat'),
    name: input.name.trim(),
    color: input.color.toUpperCase(),
    icon: input.icon,
    description: input.description.trim(),
    createdAt: now,
    updatedAt: now,
  };
  writeStore(STORAGE_KEYS.categories, [...getCategories(), category]);
  return category;
}

export function updateCategory(id: string, input: CategoryInput): Category {
  assertUniqueName(input.name, id);
  let updated: Category | null = null;
  const categories = getCategories().map((c) => {
    if (c.id !== id) return c;
    updated = {
      ...c,
      name: input.name.trim(),
      color: input.color.toUpperCase(),
      icon: input.icon,
      description: input.description.trim(),
      updatedAt: nowIso(),
    };
    return updated;
  });
  if (!updated) throw new DataError('This category no longer exists.');
  writeStore(STORAGE_KEYS.categories, categories);
  return updated;
}

/**
 * Deletes a category. If tasks still use it, `reassignTo` is required:
 * another category id, or `null` to leave them uncategorized.
 */
export function deleteCategory(id: string, reassignTo?: string | null): void {
  const tasks = getTasks();
  const affected = tasks.filter((t) => t.categoryId === id);
  if (affected.length > 0 && reassignTo === undefined) {
    throw new DataError('This category still has tasks. Choose where to move them first.');
  }
  if (reassignTo && !getCategories().some((c) => c.id === reassignTo)) {
    throw new DataError('The category you chose to move tasks to no longer exists.');
  }
  const now = nowIso();
  writeStoreBatch([
    {
      key: STORAGE_KEYS.tasks,
      value: tasks.map((t) => (t.categoryId === id ? { ...t, categoryId: reassignTo ?? null, updatedAt: now } : t)),
    },
    { key: STORAGE_KEYS.categories, value: getCategories().filter((c) => c.id !== id) },
  ]);
}

/** Adds any of the five default categories that are missing (matched by name). */
export function restoreDefaultCategories(): number {
  const existing = new Set(getCategories().map((c) => c.name.toLowerCase()));
  const missing = createDefaultCategories().filter((c) => !existing.has(c.name.toLowerCase()));
  if (missing.length) writeStore(STORAGE_KEYS.categories, [...getCategories(), ...missing]);
  return missing.length;
}

/* ------------------------------------------------------------------ */
/* Preferences                                                         */
/* ------------------------------------------------------------------ */

export function updatePreferences(patch: Partial<UserPreferences>): UserPreferences {
  const current = getPreferences();
  const next = sanitizePreferences({
    ...current,
    ...patch,
    notifications: { ...current.notifications, ...(patch.notifications ?? {}) },
  });
  writeStore(STORAGE_KEYS.preferences, next);
  return next;
}

/* ------------------------------------------------------------------ */
/* Data management                                                     */
/* ------------------------------------------------------------------ */

export function exportData(): AppData {
  return {
    app: 'taskflow',
    version: 1,
    exportedAt: nowIso(),
    tasks: getTasks(),
    categories: getCategories(),
    preferences: getPreferences(),
  };
}

/** Replaces all data with a validated backup (see validateImport). Rolls back on failure. */
export function importData(data: AppData): void {
  writeStoreBatch([
    { key: STORAGE_KEYS.categories, value: data.categories },
    { key: STORAGE_KEYS.tasks, value: data.tasks },
    { key: STORAGE_KEYS.preferences, value: { ...data.preferences, memberSince: data.preferences.memberSince || nowIso() } },
  ]);
}

/** Removes every task, category and preference. */
export function clearAllData(): void {
  writeStoreBatch([
    { key: STORAGE_KEYS.tasks, value: [] },
    { key: STORAGE_KEYS.categories, value: [] },
    { key: STORAGE_KEYS.preferences, value: { ...DEFAULT_PREFERENCES, memberSince: nowIso() } },
  ]);
  removeStore(STORAGE_KEYS.ui);
  removeStore(STORAGE_KEYS.lastSummary);
}

/** Replaces tasks and categories with fresh sample data (preferences are kept). */
export function loadSampleData(): void {
  const sample = createSampleData();
  writeStoreBatch([
    { key: STORAGE_KEYS.categories, value: sample.categories },
    { key: STORAGE_KEYS.tasks, value: sample.tasks },
  ]);
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}
