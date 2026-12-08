'use client';

import { format, isToday } from 'date-fns';
import { ArrowRight, CalendarDays, CalendarPlus, CalendarX2, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { ChartCard } from '@/components/common/ChartCard';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { PageHeader } from '@/components/layout/PageHeader';
import { PriorityPill, StatusChip } from '@/components/tasks/TaskBadges';
import { useTaskDialogs } from '@/components/tasks/TaskDialogsProvider';
import { getCategoryIcon, PRIORITIES, PRIORITY_CONFIG } from '@/constants';
import { useCalendar } from '@/hooks/useCalendar';
import { useCategories } from '@/hooks/useCategories';
import { useTasks } from '@/hooks/useTasks';
import { useUiPreferences } from '@/hooks/useUiPreferences';
import type { CalendarView as View, Task } from '@/types';
import { cn, SURFACE } from '@/utils/cn';
import { dateKeyFromNow, formatDate, isTaskOverdue, toDateKey, todayKey } from '@/utils/date';
import { CalendarGrid } from './CalendarGrid';
import { MonthPicker } from './MonthPicker';

const VIEWS: { value: View; label: string }[] = [
  { value: 'month', label: 'Month' },
  { value: 'week', label: 'Week' },
  { value: 'day', label: 'Day' },
];

const NAV_BTN =
  'flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05]';

/** Screen 4 – month / week / day calendar of task due dates. */
export function CalendarView() {
  const { tasks, loading } = useTasks();
  const { categoryMap } = useCategories();
  const { openCreate, openDetails } = useTaskDialogs();
  const [ui, setUi] = useUiPreferences();
  const view = ui.calendarView;
  const calendar = useCalendar(tasks, view);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);

  const upcoming = useMemo(() => {
    const start = todayKey();
    const end = dateKeyFromNow(7);
    return tasks
      .filter((t) => t.status !== 'completed' && t.dueDate && t.dueDate >= start && (showAllUpcoming || t.dueDate <= end))
      .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));
  }, [tasks, showAllUpcoming]);

  const overdueCount = useMemo(() => tasks.filter(isTaskOverdue).length, [tasks]);
  const selectedTasks = calendar.getTasksForDate(calendar.selectedDate);
  const addForSelected = () => openCreate({ dueDate: toDateKey(calendar.selectedDate) });

  const categoryOf = (task: Task) => (task.categoryId ? categoryMap.get(task.categoryId) : undefined);

  return (
    <>
      <PageHeader
        title="Calendar"
        description="View and manage your tasks by due date"
        icon={CalendarDays}
        actions={
          <PrimaryButton icon={Plus} size="lg" onClick={addForSelected}>
            Add Task
          </PrimaryButton>
        }
      />

      {loading ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
          <LoadingSkeleton variant="calendar" />
          <LoadingSkeleton variant="card" count={2} className="space-y-6" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className={cn(SURFACE, 'min-w-0 p-4 sm:p-6')} aria-label="Calendar">
            {/* Toolbar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button type="button" onClick={calendar.prev} aria-label={`Previous ${view}`} className={NAV_BTN}>
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <MonthPicker label={calendar.label} value={view === 'month' ? calendar.anchor : calendar.selectedDate} onSelect={calendar.goToMonth} />
                <button type="button" onClick={calendar.next} aria-label={`Next ${view}`} className={NAV_BTN}>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={calendar.goToToday}
                  className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.05]"
                >
                  Today
                </button>
                <div role="radiogroup" aria-label="Calendar view" className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-white/[0.03]">
                  {VIEWS.map((v) => (
                    <button
                      key={v.value}
                      type="button"
                      role="radio"
                      aria-checked={view === v.value}
                      onClick={() => setUi({ calendarView: v.value })}
                      className={cn(
                        'relative rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors',
                        view === v.value ? 'text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                      )}
                    >
                      {view === v.value && (
                        <motion.span layoutId="calendar-view" className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 shadow" transition={{ type: 'spring', stiffness: 450, damping: 35 }} />
                      )}
                      <span className="relative">{v.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-5 text-sm text-slate-600 dark:text-slate-300" aria-label="Priority legend">
              {PRIORITIES.map((p) => (
                <span key={p} className="inline-flex items-center gap-2">
                  <span className={cn('h-2.5 w-2.5 rounded-full', PRIORITY_CONFIG[p].dot)} aria-hidden />
                  {PRIORITY_CONFIG[p].label} Priority
                </span>
              ))}
            </div>

            {view === 'day' ? (
              <div className="rounded-2xl border border-slate-200/80 p-4 dark:border-white/[0.07]">
                {selectedTasks.length === 0 ? (
                  <EmptyState
                    compact
                    icon={CalendarX2}
                    title="Nothing due on this day"
                    action={
                      <PrimaryButton size="sm" icon={Plus} onClick={addForSelected}>
                        Add a task
                      </PrimaryButton>
                    }
                  />
                ) : (
                  <ul className="space-y-2">
                    {selectedTasks.map((task) => (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => openDetails(task)}
                          className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left hover:bg-slate-50 dark:border-white/[0.06] dark:hover:bg-white/[0.03]"
                        >
                          <span className={cn('h-10 w-1 rounded-full', PRIORITY_CONFIG[task.priority].bar)} aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold text-slate-900 dark:text-white">{task.title}</span>
                            <span className="block truncate text-sm text-slate-500 dark:text-slate-400">{categoryOf(task)?.name ?? 'No category'}</span>
                          </span>
                          <StatusChip status={task.status} withIcon={false} />
                          <PriorityPill priority={task.priority} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div className={view === 'week' ? 'scrollbar-thin overflow-x-auto' : ''}>
                <div className={view === 'week' ? 'min-w-[760px]' : ''}>
                  <CalendarGrid
                    view={view}
                    label={calendar.label}
                    days={view === 'month' ? calendar.monthDays : calendar.weekDays}
                    selectedDate={calendar.selectedDate}
                    isCurrentMonth={calendar.isCurrentMonth}
                    getTasksForDate={calendar.getTasksForDate}
                    onSelectDate={calendar.selectDate}
                    onTaskClick={openDetails}
                  />
                </div>
              </div>
            )}
          </motion.section>

          <div className="space-y-6">
            <ChartCard
              title="Upcoming Deadlines"
              description={showAllUpcoming ? 'All upcoming open tasks' : `Tasks due soon (next 7 days)${overdueCount ? ` · ${overdueCount} overdue` : ''}`}
              icon={CalendarDays}
              delay={0.05}
            >
              {upcoming.length === 0 ? (
                <EmptyState compact icon={CalendarDays} title="All clear" description="No open tasks due in this period." />
              ) : (
                <ul className="space-y-2">
                  {upcoming.slice(0, showAllUpcoming ? 50 : 7).map((task) => {
                    const Icon = getCategoryIcon(categoryOf(task)?.icon);
                    return (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => openDetails(task)}
                          className="flex w-full items-center gap-3 overflow-hidden rounded-xl border border-slate-100 bg-white py-2.5 pr-3 text-left transition-colors hover:bg-slate-50 dark:border-white/[0.06] dark:bg-transparent dark:hover:bg-white/[0.03]"
                        >
                          <span className={cn('h-12 w-1 shrink-0', PRIORITY_CONFIG[task.priority].bar)} aria-hidden />
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                            <Icon className="h-5 w-5" aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{task.title}</span>
                            <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{categoryOf(task)?.name ?? 'No category'}</span>
                          </span>
                          <PriorityPill priority={task.priority} />
                          <span className="hidden items-center gap-1 text-xs font-medium whitespace-nowrap text-slate-600 sm:inline-flex dark:text-slate-300">
                            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                            {formatDate(task.dueDate, 'MMM d')}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <button
                type="button"
                onClick={() => setShowAllUpcoming((v) => !v)}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
              >
                {showAllUpcoming ? 'Show Next 7 Days' : 'View All Upcoming Tasks'}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </ChartCard>

            <ChartCard
              title={isToday(calendar.selectedDate) ? 'Today' : format(calendar.selectedDate, 'EEEE')}
              description={format(calendar.selectedDate, 'MMMM d, yyyy')}
              icon={CalendarPlus}
              delay={0.1}
              action={
                <button
                  type="button"
                  onClick={addForSelected}
                  aria-label={`Add a task due ${format(calendar.selectedDate, 'MMMM d')}`}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              }
            >
              {selectedTasks.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">No tasks due on this day.</p>
              ) : (
                <ul className="space-y-1">
                  {selectedTasks.map((task) => (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => openDetails(task)}
                        className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                      >
                        <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', PRIORITY_CONFIG[task.priority].dot)} aria-hidden />
                        <span className={cn('min-w-0 flex-1 truncate text-sm font-medium', task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white')}>
                          {task.title}
                        </span>
                        <StatusChip status={task.status} withIcon={false} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </ChartCard>
          </div>
        </div>
      )}
    </>
  );
}
