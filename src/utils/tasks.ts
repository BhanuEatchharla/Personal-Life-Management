import { PRIORITY_CONFIG } from '@/constants';
import type { Category, CategoryStats, Task, TaskFilters, TaskSort } from '@/types';
import { isTaskOverdue } from './date';

const time = (iso: string) => new Date(iso).getTime();

export function sortTasks(tasks: Task[], sort: TaskSort): Task[] {
  return [...tasks].sort((a, b) => {
    switch (sort) {
      case 'created_asc':
        return time(a.createdAt) - time(b.createdAt);
      case 'due_asc':
      case 'due_desc': {
        if (!a.dueDate && !b.dueDate) return time(b.createdAt) - time(a.createdAt);
        if (!a.dueDate) return 1; // no due date → always last
        if (!b.dueDate) return -1;
        const diff = a.dueDate.localeCompare(b.dueDate);
        return sort === 'due_asc' ? diff : -diff;
      }
      case 'priority_desc':
      case 'priority_asc': {
        const diff = PRIORITY_CONFIG[a.priority].weight - PRIORITY_CONFIG[b.priority].weight;
        if (diff === 0) return (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999');
        return sort === 'priority_asc' ? diff : -diff;
      }
      case 'title_asc':
        return a.title.localeCompare(b.title);
      case 'created_desc':
      default:
        return time(b.createdAt) - time(a.createdAt);
    }
  });
}

export function filterTasks(tasks: Task[], filters: TaskFilters, categoryNames?: Map<string, string>): Task[] {
  const query = filters.search.trim().toLowerCase();
  return tasks.filter((task) => {
    if (query) {
      const category = task.categoryId ? (categoryNames?.get(task.categoryId) ?? '') : '';
      if (!`${task.title} ${task.description} ${category}`.toLowerCase().includes(query)) return false;
    }
    if (filters.category === 'none' && task.categoryId) return false;
    if (filters.category !== 'all' && filters.category !== 'none' && task.categoryId !== filters.category) return false;
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
    if (filters.status === 'overdue') return isTaskOverdue(task);
    if (filters.status !== 'all' && task.status !== filters.status) return false;
    return true;
  });
}

export function filterAndSortTasks(tasks: Task[], filters: TaskFilters, categoryNames?: Map<string, string>): Task[] {
  return sortTasks(filterTasks(tasks, filters, categoryNames), filters.sort);
}

/** Highest priority first, then nearest due date. */
export function byPriorityThenDue(a: Task, b: Task): number {
  const diff = PRIORITY_CONFIG[b.priority].weight - PRIORITY_CONFIG[a.priority].weight;
  if (diff !== 0) return diff;
  return (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999');
}

export function buildCategoryStats(tasks: Task[], categories: Category[]): Map<string, CategoryStats> {
  const map = new Map<string, CategoryStats>(categories.map((c) => [c.id, { total: 0, completed: 0, pending: 0, percent: 0 }]));
  for (const task of tasks) {
    const stats = task.categoryId ? map.get(task.categoryId) : undefined;
    if (!stats) continue;
    stats.total += 1;
    if (task.status === 'completed') stats.completed += 1;
  }
  map.forEach((s) => {
    s.pending = s.total - s.completed;
    s.percent = s.total ? Math.round((s.completed / s.total) * 100) : 0;
  });
  return map;
}

/** Visible page numbers with ellipses, e.g. [1, '…', 4, 5, 6, '…', 10]. */
export function pageNumbers(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | '…')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('…');
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < total - 1) pages.push('…');
  pages.push(total);
  return pages;
}
