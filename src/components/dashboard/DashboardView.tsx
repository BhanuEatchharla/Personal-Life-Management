'use client';

import { format } from 'date-fns';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  CircleCheckBig,
  ClipboardList,
  Clock,
  Hourglass,
  ListTodo,
  Loader,
  Plus,
  Target,
  Zap,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChartCard } from '@/components/common/ChartCard';
import { Checkbox } from '@/components/common/Checkbox';
import { EmptyState } from '@/components/common/EmptyState';
import { Bone, LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ProgressCircle } from '@/components/common/ProgressCircle';
import { StatCard } from '@/components/common/StatCard';
import { CategoryChip, PriorityPill, StatusChip } from '@/components/tasks/TaskBadges';
import { useTaskDialogs } from '@/components/tasks/TaskDialogsProvider';
import { PRIORITY_CONFIG } from '@/constants';
import { useCategories } from '@/hooks/useCategories';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { usePreferences } from '@/hooks/usePreferences';
import { useTasks } from '@/hooks/useTasks';
import { cn } from '@/utils/cn';
import { formatDueText, formatRelativeDay, greeting, isTaskDueToday } from '@/utils/date';

const WeeklyProductivityChart = dynamic(() => import('./WeeklyProductivityChart'), {
  ssr: false,
  loading: () => <Bone className="h-[240px] w-full rounded-xl" />,
});

const StatusDonut = dynamic(() => import('./StatusDonut'), {
  ssr: false,
  loading: () => <Bone className="h-[170px] w-[170px] rounded-full" />,
});

function ViewAll({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300 dark:hover:text-indigo-200">
      View All <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  );
}

function trend(thisWeek: number, lastWeek: number, noun: string) {
  const diff = thisWeek - lastWeek;
  return {
    direction: diff > 0 ? ('up' as const) : diff < 0 ? ('down' as const) : ('flat' as const),
    text: `${diff > 0 ? '+' : ''}${diff} ${noun} vs last week`,
  };
}

/** Screen 1 – overview calculated from the tasks stored in this browser. */
export function DashboardView() {
  const { tasks, loading, toggleComplete } = useTasks();
  const { categoryMap } = useCategories();
  const { preferences, hydrated } = usePreferences();
  const { openCreate, openDetails } = useTaskDialogs();
  const stats = useDashboardStats(tasks);
  const [now, setNow] = useState<Date | null>(null);

  // Client-only clock: avoids server/browser time-zone hydration mismatches
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const firstName = hydrated ? preferences.displayName.split(' ')[0] : '';

  const donut = [
    { label: 'Completed', value: stats.completed, color: '#22c55e', dot: 'bg-emerald-500' },
    { label: 'Pending', value: stats.onTrack, color: '#3b82f6', dot: 'bg-blue-500' },
    { label: 'Overdue', value: stats.overdue, color: '#f43f5e', dot: 'bg-rose-500' },
  ];
  const pct = (v: number) => (stats.total ? Math.round((v / stats.total) * 100) : 0);

  return (
    <>
      {/* Greeting */}
      <div className="mb-7 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {now ? greeting(now) : 'Welcome'}
            {firstName ? `, ${firstName}` : ''}! <span aria-hidden>👋</span>
          </h1>
          <p className="mt-1.5 text-slate-500 dark:text-slate-400">Stay focused, keep progressing, and get more done today.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-12 items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm dark:border-white/10 dark:bg-navy-900 dark:text-slate-200">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-slate-500" aria-hidden />
              <span suppressHydrationWarning>{now ? format(now, 'EEE, MMM d, yyyy') : '—'}</span>
            </span>
            <span className="h-5 w-px bg-slate-200 dark:bg-white/10" aria-hidden />
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-500" aria-hidden />
              <time suppressHydrationWarning dateTime={now?.toISOString()}>
                {now ? format(now, 'h:mm a') : '—'}
              </time>
            </span>
          </div>
          <PrimaryButton icon={Plus} size="lg" onClick={() => openCreate()}>
            Quick Add Task
          </PrimaryButton>
        </div>
      </div>

      {/* Gradient statistic cards */}
      {loading ? (
        <LoadingSkeleton variant="stat" count={4} className="mb-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4" />
      ) : (
        <div className="mb-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Total Tasks" value={stats.total} icon={ClipboardList} watermark={ListTodo} gradient="indigo" trend={trend(stats.createdThisWeek, stats.createdLastWeek, 'created')} />
          <StatCard
            title="Completed Tasks"
            value={stats.completed}
            icon={CheckCircle2}
            watermark={CircleCheckBig}
            gradient="emerald"
            trend={trend(stats.completedThisWeek, stats.completedLastWeek, 'completed')}
            delay={0.05}
          />
          <StatCard
            title="Pending Tasks"
            value={stats.pending}
            icon={Loader}
            watermark={Hourglass}
            gradient="blue"
            trend={{ direction: 'flat', text: `${stats.dueThisWeek} due in the next 7 days` }}
            delay={0.1}
          />
          <StatCard
            title="Overdue Tasks"
            value={stats.overdue}
            icon={AlertTriangle}
            watermark={CalendarRange}
            gradient="rose"
            trend={{ direction: stats.overdue ? 'up' : 'flat', text: stats.overdue ? 'Needs your attention' : 'You’re all caught up' }}
            delay={0.15}
          />
        </div>
      )}

      {/* Charts row */}
      <div className="mb-6 grid gap-5 lg:grid-cols-2 2xl:grid-cols-12">
        <ChartCard
          title="Weekly Productivity"
          description="Tasks completed vs. created over the last 7 days"
          icon={BarChart3}
          className="lg:col-span-2 2xl:col-span-5"
          delay={0.1}
          action={
            <div className="hidden flex-col gap-1.5 text-xs font-medium text-slate-600 sm:flex dark:text-slate-300">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#6d4aff]" aria-hidden />
                Tasks Created
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#c4b8ff]" aria-hidden />
                Tasks Completed
              </span>
            </div>
          }
        >
          {loading ? <Bone className="h-[240px] w-full rounded-xl" /> : <WeeklyProductivityChart data={stats.weekly} />}
        </ChartCard>

        <ChartCard title="Task Status Overview" description="Overall distribution of your tasks" icon={Target} className="2xl:col-span-4" delay={0.15}>
          {loading ? (
            <Bone className="h-[170px] w-full rounded-xl" />
          ) : (
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
              <StatusDonut slices={donut} total={stats.total} />
              <ul className="w-full max-w-[220px] space-y-3 text-sm">
                {donut.map((slice) => (
                  <li key={slice.label} className="flex items-center gap-2.5">
                    <span className={cn('h-2.5 w-2.5 rounded-full', slice.dot)} aria-hidden />
                    <span className="flex-1 font-medium text-slate-700 dark:text-slate-200">{slice.label}</span>
                    <span className="text-slate-500 tabular-nums dark:text-slate-400">
                      {slice.value} ({pct(slice.value)}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Task Completion" description="Your overall progress" icon={Zap} className="2xl:col-span-3" delay={0.2}>
          {loading ? (
            <Bone className="mx-auto h-[170px] w-[170px] rounded-full" />
          ) : (
            <div className="flex justify-center">
              <ProgressCircle value={stats.completionRate} size={176} strokeWidth={14} label="Completion Rate" from="#a78bfa" to="#6d4aff" />
            </div>
          )}
        </ChartCard>
      </div>

      {/* Lists row */}
      <div className="grid gap-5 xl:grid-cols-12">
        <ChartCard title="Recent Tasks" description="Your latest tasks and updates" icon={ListTodo} action={<ViewAll href="/tasks" />} className="xl:col-span-7" delay={0.2}>
          {loading ? (
            <LoadingSkeleton variant="list" count={4} className="space-y-3" />
          ) : stats.recent.length === 0 ? (
            <EmptyState compact icon={ListTodo} title="No tasks yet" description="Tasks you add will show up here." />
          ) : (
            <ul className="-mx-2 divide-y divide-slate-100 dark:divide-white/[0.05]">
              {stats.recent.map((task) => {
                const done = task.status === 'completed';
                return (
                  <li key={task.id} className="flex items-center gap-3 px-2 py-2.5">
                    <Checkbox checked={done} onChange={() => toggleComplete(task)} label={done ? `Mark “${task.title}” as not done` : `Complete “${task.title}”`} />
                    <button
                      type="button"
                      onClick={() => openDetails(task)}
                      className={cn(
                        'min-w-0 flex-1 truncate text-left text-sm font-medium hover:text-indigo-600 dark:hover:text-indigo-300',
                        done ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-900 dark:text-white',
                      )}
                    >
                      {task.title}
                    </button>
                    <CategoryChip category={task.categoryId ? categoryMap.get(task.categoryId) : null} className="hidden sm:inline-flex" />
                    <span className="hidden w-20 text-sm text-slate-500 md:block dark:text-slate-400">{task.dueDate ? formatRelativeDay(task.dueDate) : '—'}</span>
                    <StatusChip status={task.status} withIcon={false} />
                  </li>
                );
              })}
            </ul>
          )}
        </ChartCard>

        <ChartCard title="Upcoming Deadlines" description="Tasks due soon" icon={CalendarDays} action={<ViewAll href="/calendar" />} className="xl:col-span-5" delay={0.25}>
          {loading ? (
            <LoadingSkeleton variant="list" count={4} className="space-y-3" />
          ) : stats.upcoming.length === 0 ? (
            <EmptyState compact icon={CalendarDays} title="No upcoming deadlines" description="Add due dates to your tasks to see them here." />
          ) : (
            <ul className="space-y-1">
              {stats.upcoming.map((task) => {
                const today = isTaskDueToday(task);
                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => openDetails(task)}
                      className="flex w-full items-center gap-3 rounded-xl py-2.5 pr-2 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                    >
                      <span className={cn('h-10 w-1 shrink-0 rounded-full', PRIORITY_CONFIG[task.priority].bar)} aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{task.title}</span>
                        <span className={cn('block text-xs font-medium', today ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400')}>
                          {formatDueText(task)}
                        </span>
                      </span>
                      <PriorityPill priority={task.priority} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </ChartCard>
      </div>
    </>
  );
}
