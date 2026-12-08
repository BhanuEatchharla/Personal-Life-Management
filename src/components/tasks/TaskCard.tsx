'use client';

import { motion } from 'framer-motion';
import { CalendarDays, CheckCircle2, Eye, MoreVertical, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { memo, type ReactNode } from 'react';
import { Checkbox } from '@/components/common/Checkbox';
import { DropdownMenu, type DropdownItem } from '@/components/common/DropdownMenu';
import { getCategoryIcon, PRIORITY_CONFIG } from '@/constants';
import type { Category, Task } from '@/types';
import { cn } from '@/utils/cn';
import { formatDate, isTaskOverdue } from '@/utils/date';
import { hexToRgba } from '@/utils/download';
import { CategoryChip, PriorityChip, StatusChip } from './TaskBadges';

export interface TaskCardProps {
  task: Task;
  category: Category | null;
  onOpen: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  /** Tailwind border-l colour class; defaults to the priority colour. */
  accentClass?: string;
  showStatus?: boolean;
  extraMenuItems?: DropdownItem[];
  avatar?: ReactNode;
  isDragging?: boolean;
  index?: number;
}

const PRIORITY_BORDER = { high: 'border-l-rose-400', medium: 'border-l-amber-400', low: 'border-l-emerald-400' };

/** Task card used in grid view, on phones and on the Kanban board. */
function TaskCardComponent({
  task,
  category,
  onOpen,
  onEdit,
  onDelete,
  onToggleComplete,
  accentClass,
  showStatus = false,
  extraMenuItems = [],
  avatar,
  isDragging = false,
  index = 0,
}: TaskCardProps) {
  const completed = task.status === 'completed';
  const overdue = isTaskOverdue(task);
  const Icon = getCategoryIcon(category?.icon);
  const color = category?.color ?? '#6366F1';

  const menuItems: DropdownItem[] = [
    { label: 'View details', icon: Eye, onSelect: () => onOpen(task) },
    { label: 'Edit task', icon: Pencil, onSelect: () => onEdit(task) },
    { label: completed ? 'Mark as not done' : 'Mark as completed', icon: completed ? RotateCcw : CheckCircle2, onSelect: () => onToggleComplete(task) },
    ...(extraMenuItems.length ? [{ type: 'separator' as const }, ...extraMenuItems] : []),
    { type: 'separator' },
    { label: 'Delete task', icon: Trash2, danger: true, onSelect: () => onDelete(task) },
  ];

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: isDragging ? 0.4 : 1, y: 0, scale: isDragging ? 0.97 : 1 }}
      transition={{ duration: 0.28, delay: Math.min(index, 8) * 0.03 }}
      whileHover={{ y: -2 }}
      className={cn(
        'group relative rounded-2xl border border-l-[3px] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,64,0.05)] transition-shadow hover:shadow-lg hover:shadow-indigo-950/[0.06] dark:bg-navy-900',
        overdue ? 'border-rose-200 dark:border-rose-500/25' : 'border-slate-200/80 dark:border-white/[0.06]',
        accentClass ?? PRIORITY_BORDER[task.priority],
      )}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={completed}
          onChange={() => onToggleComplete(task)}
          tone="emerald"
          label={completed ? `Mark “${task.title}” as not done` : `Complete “${task.title}”`}
          className="mt-2"
        />
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: hexToRgba(color, 0.12), color }} aria-hidden>
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpen(task)}
            className={cn(
              'text-left text-[15px] leading-snug font-semibold break-words transition-colors after:absolute after:inset-0 after:rounded-2xl hover:text-indigo-600 focus-visible:outline-none dark:hover:text-indigo-300',
              completed ? 'text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white',
            )}
          >
            {task.title}
          </button>
          {task.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{task.description}</p>}
        </div>
        <DropdownMenu
          label={`Actions for ${task.title}`}
          trigger={<MoreVertical className="h-4 w-4" />}
          triggerClassName="relative z-10 -mr-1 h-8 w-8 shrink-0"
          items={menuItems}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 pl-[84px] max-sm:pl-0">
        <CategoryChip category={category} showIcon={false} />
        <PriorityChip priority={task.priority} flag />
        {showStatus && <StatusChip status={task.status} withIcon={false} />}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 pl-[84px] max-sm:pl-0">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 text-xs font-medium',
            overdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400',
          )}
        >
          {completed ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <CalendarDays className="h-3.5 w-3.5" aria-hidden />}
          {completed
            ? `Completed: ${formatDate(task.completedAt)}`
            : task.dueDate
              ? `${overdue ? 'Overdue' : 'Due'}: ${formatDate(task.dueDate)}`
              : 'No due date'}
        </span>
        <span className="relative z-10 flex items-center gap-1">
          {avatar}
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-indigo-300"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            className="rounded-lg p-1.5 text-rose-500 transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </span>
      </div>
      <span className="sr-only">Priority {PRIORITY_CONFIG[task.priority].label}</span>
    </motion.article>
  );
}

export const TaskCard = memo(TaskCardComponent);
