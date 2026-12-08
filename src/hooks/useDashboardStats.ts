'use client';

import { format, startOfDay, subDays } from 'date-fns';
import { useMemo } from 'react';
import type { Task } from '@/types';
import { isTaskDueToday, isTaskOverdue, toDateKey, todayKey, dateKeyFromNow } from '@/utils/date';

export interface WeeklyPoint {
  day: string;
  date: string;
  created: number;
  completed: number;
}

export interface DashboardStats {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  todo: number;
  overdue: number;
  dueToday: number;
  dueThisWeek: number;
  /** Pending tasks that are not overdue (for the status donut). */
  onTrack: number;
  completionRate: number;
  createdThisWeek: number;
  createdLastWeek: number;
  completedThisWeek: number;
  completedLastWeek: number;
  weekly: WeeklyPoint[];
  recent: Task[];
  upcoming: Task[];
}

function countInRange(isos: (string | null)[], from: number, to: number) {
  return isos.filter((iso) => {
    if (!iso) return false;
    const t = new Date(iso).getTime();
    return t >= from && t < to;
  }).length;
}

/** All dashboard figures, derived from the real Local Storage records. */
export function useDashboardStats(tasks: Task[]): DashboardStats {
  return useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const overdue = tasks.filter(isTaskOverdue).length;
    const dueToday = tasks.filter(isTaskDueToday).length;
    const today = todayKey();
    const weekAhead = dateKeyFromNow(6);
    const dueThisWeek = tasks.filter((t) => t.status !== 'completed' && t.dueDate && t.dueDate >= today && t.dueDate <= weekAhead).length;

    // Last 7 days (oldest → newest)
    const now = new Date();
    const weekly: WeeklyPoint[] = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(now, 6 - i);
      return { day: format(date, 'EEE'), date: toDateKey(date), created: 0, completed: 0 };
    });
    const byDate = new Map(weekly.map((p) => [p.date, p]));
    for (const task of tasks) {
      const created = byDate.get(toDateKey(new Date(task.createdAt)));
      if (created) created.created += 1;
      if (task.completedAt) {
        const done = byDate.get(toDateKey(new Date(task.completedAt)));
        if (done) done.completed += 1;
      }
    }

    const thisWeekStart = startOfDay(subDays(now, 6)).getTime();
    const lastWeekStart = startOfDay(subDays(now, 13)).getTime();
    const end = now.getTime() + 86_400_000;
    const created = tasks.map((t) => t.createdAt);
    const done = tasks.map((t) => t.completedAt);

    const recent = [...tasks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
    const upcoming = tasks
      .filter((t) => t.status !== 'completed' && t.dueDate && t.dueDate >= today)
      .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
      .slice(0, 4);

    return {
      total,
      completed,
      pending: total - completed,
      inProgress,
      todo,
      overdue,
      dueToday,
      dueThisWeek,
      onTrack: total - completed - overdue,
      completionRate: total ? Math.round((completed / total) * 100) : 0,
      createdThisWeek: countInRange(created, thisWeekStart, end),
      createdLastWeek: countInRange(created, lastWeekStart, thisWeekStart),
      completedThisWeek: countInRange(done, thisWeekStart, end),
      completedLastWeek: countInRange(done, lastWeekStart, thisWeekStart),
      weekly,
      recent,
      upcoming,
    };
  }, [tasks]);
}
