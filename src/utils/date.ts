import {
  addDays,
  differenceInCalendarDays,
  format,
  isBefore,
  isSameYear,
  isToday,
  isTomorrow,
  isValid,
  isYesterday,
  parseISO,
  startOfDay,
} from 'date-fns';
import type { Task } from '@/types';

/** yyyy-MM-dd key in local time. */
export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function dateKeyFromNow(days: number): string {
  return toDateKey(addDays(new Date(), days));
}

export function safeParse(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = parseISO(value);
  return isValid(date) ? date : null;
}

export function formatDate(value: string | null | undefined, pattern = 'MMM d, yyyy'): string {
  const date = safeParse(value);
  return date ? format(date, pattern) : '—';
}

export function isTaskOverdue(task: Pick<Task, 'dueDate' | 'status'>): boolean {
  if (!task.dueDate || task.status === 'completed') return false;
  const due = safeParse(task.dueDate);
  return !!due && isBefore(due, startOfDay(new Date()));
}

export function isTaskDueToday(task: Pick<Task, 'dueDate' | 'status'>): boolean {
  if (!task.dueDate || task.status === 'completed') return false;
  return task.dueDate === todayKey();
}

/** Today, Tomorrow, Friday, Jan 31, Jan 31, 2027… */
export function formatRelativeDay(value: string | null | undefined): string {
  const date = safeParse(value);
  if (!date) return '—';
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  if (isYesterday(date)) return 'Yesterday';
  const diff = differenceInCalendarDays(date, new Date());
  if (diff > 1 && diff < 7) return format(date, 'EEEE');
  return format(date, isSameYear(date, new Date()) ? 'MMM d' : 'MMM d, yyyy');
}

/** "Due Today", "Due Tomorrow", "Due Jan 31", "Overdue · 2 days". */
export function formatDueText(task: Pick<Task, 'dueDate' | 'status'>): string {
  if (!task.dueDate) return 'No due date';
  if (isTaskOverdue(task)) {
    const days = Math.abs(differenceInCalendarDays(safeParse(task.dueDate)!, new Date()));
    return `Overdue · ${days} ${days === 1 ? 'day' : 'days'}`;
  }
  const label = formatRelativeDay(task.dueDate);
  return label === 'Today' || label === 'Tomorrow' ? `Due ${label}` : `Due ${label}`;
}

export function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function isWithinDays(iso: string | null, from: Date, days: number): boolean {
  if (!iso) return false;
  const date = new Date(iso);
  const start = startOfDay(addDays(from, -days + 1)).getTime();
  return date.getTime() >= start && date.getTime() <= from.getTime() + 86_400_000;
}
