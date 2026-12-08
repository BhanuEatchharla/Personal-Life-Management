import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON, DEFAULT_NOTIFICATIONS, DEFAULT_PREFERENCES } from '@/constants';
import type { AppData, Category, NotificationPreferences, Task, TaskPriority, TaskStatus, ThemePreference, UserPreferences } from '@/types';

/*
 * Everything read from Local Storage or an imported file is untrusted:
 * these functions repair what they can and drop what they cannot.
 */

const PRIORITIES: TaskPriority[] = ['high', 'medium', 'low'];
const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'completed'];
const THEMES: ThemePreference[] = ['light', 'dark', 'system'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number, fallback = ''): string => (typeof v === 'string' ? v.slice(0, max) : fallback);
const isoOr = (v: unknown, fallback: string): string =>
  typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : fallback;
const dateOrNull = (v: unknown): string | null => (typeof v === 'string' && DATE_RE.test(v) ? v : null);

export function sanitizeTask(value: unknown): Task | null {
  if (!isObject(value)) return null;
  const id = str(value.id, 100);
  const title = str(value.title, 200).trim();
  if (!id || !title) return null;

  const now = new Date().toISOString();
  const status = STATUSES.includes(value.status as TaskStatus) ? (value.status as TaskStatus) : 'todo';
  const createdAt = isoOr(value.createdAt, now);
  const startDate = dateOrNull(value.startDate);
  let dueDate = dateOrNull(value.dueDate);
  if (startDate && dueDate && dueDate < startDate) dueDate = startDate;

  return {
    id,
    title,
    description: str(value.description, 5000),
    categoryId: typeof value.categoryId === 'string' && value.categoryId ? value.categoryId : null,
    priority: PRIORITIES.includes(value.priority as TaskPriority) ? (value.priority as TaskPriority) : 'medium',
    status,
    startDate,
    dueDate,
    completedAt: status === 'completed' ? isoOr(value.completedAt, isoOr(value.updatedAt, createdAt)) : null,
    createdAt,
    updatedAt: isoOr(value.updatedAt, createdAt),
  };
}

export function sanitizeCategory(value: unknown): Category | null {
  if (!isObject(value)) return null;
  const id = str(value.id, 100);
  const name = str(value.name, 50).trim();
  if (!id || !name) return null;
  const now = new Date().toISOString();
  const createdAt = isoOr(value.createdAt, now);
  return {
    id,
    name,
    color: typeof value.color === 'string' && HEX_RE.test(value.color) ? value.color.toUpperCase() : '#6366F1',
    icon: typeof value.icon === 'string' && CATEGORY_ICONS[value.icon] ? value.icon : DEFAULT_CATEGORY_ICON,
    description: str(value.description, 200),
    createdAt,
    updatedAt: isoOr(value.updatedAt, createdAt),
  };
}

function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)));
}

/** Returns null when the stored value is not an array at all (caller uses the fallback). */
export function sanitizeTasks(value: unknown): Task[] | null {
  if (!Array.isArray(value)) return null;
  return uniqueById(value.map(sanitizeTask).filter((t): t is Task => t !== null));
}

export function sanitizeCategories(value: unknown): Category[] | null {
  if (!Array.isArray(value)) return null;
  return uniqueById(value.map(sanitizeCategory).filter((c): c is Category => c !== null));
}

function sanitizeNotifications(value: unknown): NotificationPreferences {
  const v = isObject(value) ? value : {};
  const bool = (key: keyof NotificationPreferences) => (typeof v[key] === 'boolean' ? (v[key] as boolean) : DEFAULT_NOTIFICATIONS[key]);
  return {
    taskReminders: bool('taskReminders'),
    dueDateAlerts: bool('dueDateAlerts'),
    overdueAlerts: bool('overdueAlerts'),
    dailySummary: bool('dailySummary'),
  };
}

function sanitizeAvatar(value: unknown): string {
  if (typeof value !== 'string') return DEFAULT_PREFERENCES.avatar;
  if (value === '' || value.startsWith('preset:')) return value.slice(0, 40);
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/.test(value) && value.length < 700_000) return value;
  return DEFAULT_PREFERENCES.avatar;
}

/** Always returns a complete preferences object (missing fields → defaults). */
export function sanitizePreferences(value: unknown): UserPreferences {
  const v = isObject(value) ? value : {};
  return {
    displayName: str(v.displayName, 60).trim() || DEFAULT_PREFERENCES.displayName,
    email: str(v.email, 120).trim(),
    avatar: sanitizeAvatar(v.avatar),
    theme: THEMES.includes(v.theme as ThemePreference) ? (v.theme as ThemePreference) : 'system',
    notificationsEnabled: typeof v.notificationsEnabled === 'boolean' ? v.notificationsEnabled : true,
    notifications: sanitizeNotifications(v.notifications),
    memberSince: isoOr(v.memberSince, ''),
  };
}

/** Removes references to categories that no longer exist. */
export function reconcileTasks(tasks: Task[], categories: Category[]): Task[] {
  const ids = new Set(categories.map((c) => c.id));
  return tasks.map((t) => (t.categoryId && !ids.has(t.categoryId) ? { ...t, categoryId: null } : t));
}

export type ImportResult =
  | { ok: true; data: AppData; skipped: { tasks: number; categories: number } }
  | { ok: false; error: string };

/** Validates a TaskFlow JSON export before it replaces any existing data. */
export function validateImport(json: unknown): ImportResult {
  if (!isObject(json)) return { ok: false, error: 'The file is not a TaskFlow backup (expected a JSON object).' };
  if (json.app !== undefined && json.app !== 'taskflow') return { ok: false, error: 'This file was not exported from TaskFlow.' };
  if (!Array.isArray(json.tasks) || !Array.isArray(json.categories)) {
    return { ok: false, error: 'The backup is missing its "tasks" or "categories" list.' };
  }

  const categories = sanitizeCategories(json.categories) ?? [];
  const tasks = reconcileTasks(sanitizeTasks(json.tasks) ?? [], categories);

  return {
    ok: true,
    data: {
      app: 'taskflow',
      version: 1,
      exportedAt: isoOr(json.exportedAt, new Date().toISOString()),
      tasks,
      categories,
      preferences: sanitizePreferences(json.preferences),
    },
    skipped: {
      tasks: (json.tasks as unknown[]).length - tasks.length,
      categories: (json.categories as unknown[]).length - categories.length,
    },
  };
}
