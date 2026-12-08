'use client';

import { addDays, format, isSameDay, isToday } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { PRIORITY_CONFIG } from '@/constants';
import { WEEKDAY_LABELS } from '@/hooks/useCalendar';
import type { CalendarView, Task } from '@/types';
import { cn } from '@/utils/cn';
import { toDateKey } from '@/utils/date';

interface CalendarGridProps {
  view: Exclude<CalendarView, 'day'>;
  label: string;
  days: Date[];
  selectedDate: Date;
  isCurrentMonth: (date: Date) => boolean;
  getTasksForDate: (date: Date) => Task[];
  onSelectDate: (date: Date) => void;
  onTaskClick: (task: Task) => void;
}

const KEY_OFFSETS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

const PILL: Record<Task['priority'], string> = {
  high: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200',
  medium: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200',
  low: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200',
};

function TaskPill({ task, onClick, focusable }: { task: Task; onClick: (task: Task) => void; focusable: boolean }) {
  return (
    <button
      type="button"
      tabIndex={focusable ? 0 : -1}
      onClick={(event) => {
        event.stopPropagation();
        onClick(task);
      }}
      title={task.title}
      className={cn(
        'flex w-full items-center gap-1.5 truncate rounded-md px-2 py-1 text-left text-xs font-medium transition-opacity hover:opacity-80',
        PILL[task.priority],
        task.status === 'completed' && 'line-through opacity-60',
      )}
    >
      <span className={cn('h-2 w-2 shrink-0 rounded-full', PRIORITY_CONFIG[task.priority].dot)} aria-hidden />
      <span className="truncate">{task.title}</span>
    </button>
  );
}

/** Month or week grid with tasks on their due dates, colour-coded by priority. */
export function CalendarGrid({ view, label, days, selectedDate, isCurrentMonth, getTasksForDate, onSelectDate, onTaskClick }: CalendarGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const keyboardNav = useRef(false);
  const maxPills = view === 'month' ? 2 : 50;

  useEffect(() => {
    if (!keyboardNav.current) return;
    keyboardNav.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${toDateKey(selectedDate)}"]`)?.focus();
  }, [selectedDate, days]);

  const onDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, day: Date) => {
    const offset = KEY_OFFSETS[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    keyboardNav.current = true;
    onSelectDate(addDays(day, offset));
  };

  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

  return (
    <div ref={gridRef} role="grid" aria-label={label} className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/[0.07]">
      <div role="row" className="grid grid-cols-7 border-b border-slate-200/80 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/[0.02]">
        {WEEKDAY_LABELS.map((day, i) => (
          <div key={day} role="columnheader" className="py-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
            <span className="sm:hidden">{day[0]}</span>
            <span className="hidden sm:inline">{view === 'week' ? `${day} ${format(days[i], 'd')}` : day}</span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {weeks.map((week) => (
            <div role="row" key={week[0].toISOString()} className="grid grid-cols-7 border-b border-slate-200/80 last:border-b-0 dark:border-white/[0.07]">
              {week.map((day) => {
                const dayTasks = getTasksForDate(day);
                const inMonth = view === 'week' || isCurrentMonth(day);
                const selected = isSameDay(day, selectedDate);
                const today = isToday(day);
                const hidden = Math.max(0, dayTasks.length - maxPills);

                return (
                  <div
                    key={day.toISOString()}
                    role="gridcell"
                    aria-selected={selected}
                    onClick={() => onSelectDate(day)}
                    className={cn(
                      'relative cursor-pointer border-l border-slate-200/80 p-1.5 transition-colors first:border-l-0 sm:p-2 dark:border-white/[0.07]',
                      view === 'week' ? 'min-h-[360px]' : 'min-h-[72px] sm:min-h-[104px]',
                      selected
                        ? 'bg-violet-50 ring-2 ring-violet-400/50 ring-inset dark:bg-violet-500/[0.1]'
                        : inMonth
                          ? 'bg-white hover:bg-slate-50 dark:bg-navy-900 dark:hover:bg-white/[0.03]'
                          : 'bg-slate-50/50 dark:bg-white/[0.01]',
                    )}
                  >
                    <button
                      type="button"
                      data-date={toDateKey(day)}
                      tabIndex={selected ? 0 : -1}
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectDate(day);
                      }}
                      onKeyDown={(event) => onDayKeyDown(event, day)}
                      aria-label={`${format(day, 'EEEE, MMMM d, yyyy')}${today ? ' (today)' : ''}, ${dayTasks.length} ${dayTasks.length === 1 ? 'task' : 'tasks'}`}
                      aria-current={today ? 'date' : undefined}
                      className={cn(
                        'flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm font-semibold transition-colors',
                        today
                          ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-violet-500/30'
                          : selected
                            ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/25 dark:text-violet-200'
                            : inMonth
                              ? 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10'
                              : 'text-slate-400 dark:text-slate-600',
                      )}
                    >
                      {format(day, 'd')}
                    </button>

                    {dayTasks.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-0.5 sm:hidden" aria-hidden>
                        {dayTasks.slice(0, 4).map((t) => (
                          <span key={t.id} className={cn('h-1.5 w-1.5 rounded-full', PRIORITY_CONFIG[t.priority].dot)} />
                        ))}
                      </div>
                    )}

                    <ul className="mt-1.5 hidden space-y-1 sm:block">
                      {dayTasks.slice(0, maxPills).map((task) => (
                        <li key={task.id}>
                          <TaskPill task={task} onClick={onTaskClick} focusable={view === 'week'} />
                        </li>
                      ))}
                      {hidden > 0 && <li className="px-1 text-xs font-semibold text-violet-600 dark:text-violet-300">+{hidden} more</li>}
                    </ul>
                  </div>
                );
              })}
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
