'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlarmClock, AlertTriangle, Bell, BellOff, CalendarClock } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTaskDialogs } from '@/components/tasks/TaskDialogsProvider';
import { usePreferences } from '@/hooks/usePreferences';
import { useTasks } from '@/hooks/useTasks';
import type { Task } from '@/types';
import { cn } from '@/utils/cn';
import { dateKeyFromNow, formatRelativeDay, isTaskDueToday, isTaskOverdue, todayKey } from '@/utils/date';

interface Group {
  title: string;
  icon: typeof Bell;
  tone: string;
  tasks: Task[];
}

/** Bell button with overdue / due-today / upcoming reminders (based on notification preferences). */
export function NotificationsMenu() {
  const { tasks, loading } = useTasks();
  const { preferences } = usePreferences();
  const { openDetails } = useTaskDialogs();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const groups = useMemo<Group[]>(() => {
    if (!preferences.notificationsEnabled) return [];
    const n = preferences.notifications;
    const today = todayKey();
    const soon = dateKeyFromNow(3);
    const list: Group[] = [];
    if (n.overdueAlerts) list.push({ title: 'Overdue', icon: AlertTriangle, tone: 'text-rose-500 bg-rose-50 dark:bg-rose-500/15', tasks: tasks.filter(isTaskOverdue) });
    if (n.dueDateAlerts) list.push({ title: 'Due today', icon: AlarmClock, tone: 'text-amber-500 bg-amber-50 dark:bg-amber-500/15', tasks: tasks.filter(isTaskDueToday) });
    if (n.taskReminders) {
      list.push({
        title: 'Coming up (3 days)',
        icon: CalendarClock,
        tone: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-500/15',
        tasks: tasks
          .filter((t) => t.status !== 'completed' && t.dueDate && t.dueDate > today && t.dueDate <= soon)
          .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? '')),
      });
    }
    return list.filter((g) => g.tasks.length > 0);
  }, [tasks, preferences]);

  const count = groups.reduce((sum, g) => sum + g.tasks.length, 0);
  const signature = groups.flatMap((g) => g.tasks.map((t) => t.id)).join(',');
  const unread = !loading && count > 0 && seen !== signature;

  useEffect(() => {
    if (!open) return;
    setSeen(signature);
    const onPointer = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, signature]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={count ? `Notifications (${count})` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
      >
        <Bell className="h-5 w-5" />
        {unread && <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-navy-950" aria-hidden />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Notifications"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-50 mt-2 w-[min(92vw,360px)] origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-navy-800"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-white/[0.06]">
              <p className="font-semibold text-slate-900 dark:text-white">Notifications</p>
              {count > 0 && <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">{count}</span>}
            </div>

            {!preferences.notificationsEnabled ? (
              <div className="flex flex-col items-center px-6 py-8 text-center">
                <BellOff className="h-8 w-8 text-slate-300" aria-hidden />
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Notifications are turned off.</p>
                <Link href="/settings#notifications" onClick={() => setOpen(false)} className="mt-2 text-sm font-semibold text-indigo-600 dark:text-indigo-300">
                  Turn them on in Settings
                </Link>
              </div>
            ) : count === 0 ? (
              <div className="flex flex-col items-center px-6 py-8 text-center">
                <Bell className="h-8 w-8 text-slate-300" aria-hidden />
                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">You’re all caught up</p>
                <p className="mt-1 text-xs text-slate-500">No overdue or upcoming tasks right now.</p>
              </div>
            ) : (
              <div className="scrollbar-thin max-h-[60vh] overflow-y-auto p-2">
                {groups.map((group) => (
                  <section key={group.title} className="mb-1">
                    <p className="px-2 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{group.title}</p>
                    <ul>
                      {group.tasks.slice(0, 6).map((task) => (
                        <li key={task.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              openDetails(task);
                            }}
                            className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                          >
                            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', group.tone)}>
                              <group.icon className="h-4 w-4" aria-hidden />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-slate-900 dark:text-white">{task.title}</span>
                              <span className="block text-xs text-slate-500 dark:text-slate-400">Due {formatRelativeDay(task.dueDate)}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
