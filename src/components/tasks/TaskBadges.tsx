import { AlertCircle, CalendarDays, CheckCircle2, Circle, CircleDashed, Flag } from 'lucide-react';
import { getCategoryIcon, PRIORITY_CONFIG, STATUS_CONFIG } from '@/constants';
import type { Category, Task, TaskPriority, TaskStatus } from '@/types';
import { cn } from '@/utils/cn';
import { formatDate, isTaskOverdue } from '@/utils/date';
import { hexToRgba } from '@/utils/download';

const CHIP = 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold';

export function CategoryChip({ category, showIcon = true, className }: { category: Category | null | undefined; showIcon?: boolean; className?: string }) {
  if (!category) {
    return <span className={cn(CHIP, 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400', className)}>No category</span>;
  }
  const Icon = getCategoryIcon(category.icon);
  return (
    <span className={cn(CHIP, className)} style={{ backgroundColor: hexToRgba(category.color, 0.12), color: category.color }}>
      {showIcon && <Icon className="h-3.5 w-3.5" aria-hidden />}
      <span className="max-w-[120px] truncate">{category.name}</span>
    </span>
  );
}

export function PriorityChip({ priority, flag = false, className }: { priority: TaskPriority; flag?: boolean; className?: string }) {
  const config = PRIORITY_CONFIG[priority];
  const Icon = flag ? Flag : config.icon;
  return (
    <span className={cn(CHIP, config.chip, className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {config.label}
      <span className="sr-only"> priority</span>
    </span>
  );
}

/** Rounded priority pill used in deadline lists. */
export function PriorityPill({ priority, className }: { priority: TaskPriority; className?: string }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', PRIORITY_CONFIG[priority].pill, className)}>
      {PRIORITY_CONFIG[priority].label}
    </span>
  );
}

const STATUS_ICONS = { todo: Circle, in_progress: CircleDashed, completed: CheckCircle2 };

export function StatusChip({ status, withIcon = true, className }: { status: TaskStatus; withIcon?: boolean; className?: string }) {
  const Icon = STATUS_ICONS[status];
  return (
    <span className={cn(CHIP, 'rounded-full', STATUS_CONFIG[status].chip, className)}>
      {withIcon && <Icon className="h-3.5 w-3.5" aria-hidden />}
      {STATUS_CONFIG[status].label}
    </span>
  );
}

/** Calendar icon + date; red with "Overdue" badge when the task is late. */
export function DueDate({ task, prefix = '', showBadge = true, className }: { task: Pick<Task, 'dueDate' | 'status'>; prefix?: string; showBadge?: boolean; className?: string }) {
  if (!task.dueDate) return <span className={cn('text-sm text-slate-400', className)}>—</span>;
  const overdue = isTaskOverdue(task);
  return (
    <span className={cn('inline-flex flex-col items-start gap-1', className)}>
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-sm whitespace-nowrap',
          overdue ? 'font-semibold text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-300',
        )}
      >
        {overdue ? <AlertCircle className="h-4 w-4" aria-hidden /> : <CalendarDays className="h-4 w-4 text-slate-400" aria-hidden />}
        {prefix}
        {formatDate(task.dueDate)}
      </span>
      {overdue && showBadge && (
        <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">Overdue</span>
      )}
    </span>
  );
}
