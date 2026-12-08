'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownWideNarrow, ArrowRight, CalendarClock, CircleCheck, Inbox, MoreVertical, Play, Plus, Square, type LucideIcon } from 'lucide-react';
import type { DragEvent, ReactNode } from 'react';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { TaskCard } from '@/components/tasks/TaskCard';
import { STATUSES, STATUS_CONFIG } from '@/constants';
import type { Category, Task, TaskStatus } from '@/types';
import { cn } from '@/utils/cn';

export type ColumnSort = 'priority' | 'due';

const THEME: Record<TaskStatus, { icon: LucideIcon; bg: string; header: string; iconTone: string; count: string; accent: string; add: string; over: string }> = {
  todo: {
    icon: Square,
    bg: 'bg-rose-50/50 border-rose-100 dark:bg-rose-500/[0.04] dark:border-rose-400/10',
    header: 'bg-rose-50 dark:bg-rose-500/[0.07]',
    iconTone: 'text-rose-500',
    count: 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
    accent: 'border-l-rose-400',
    add: 'border-rose-200 text-slate-600 hover:bg-white dark:border-rose-400/20 dark:text-slate-300 dark:hover:bg-white/[0.04]',
    over: 'ring-rose-400',
  },
  in_progress: {
    icon: Play,
    bg: 'bg-blue-50/50 border-blue-100 dark:bg-blue-500/[0.04] dark:border-blue-400/10',
    header: 'bg-blue-50 dark:bg-blue-500/[0.07]',
    iconTone: 'text-blue-500',
    count: 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300',
    accent: 'border-l-blue-400',
    add: 'border-blue-200 text-slate-600 hover:bg-white dark:border-blue-400/20 dark:text-slate-300 dark:hover:bg-white/[0.04]',
    over: 'ring-blue-400',
  },
  completed: {
    icon: CircleCheck,
    bg: 'bg-emerald-50/50 border-emerald-100 dark:bg-emerald-500/[0.04] dark:border-emerald-400/10',
    header: 'bg-emerald-50 dark:bg-emerald-500/[0.07]',
    iconTone: 'text-emerald-500',
    count: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
    accent: 'border-l-emerald-400',
    add: 'border-emerald-200 text-slate-600 hover:bg-white dark:border-emerald-400/20 dark:text-slate-300 dark:hover:bg-white/[0.04]',
    over: 'ring-emerald-400',
  },
};

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  categoryMap: Map<string, Category>;
  avatar: ReactNode;
  isOver: boolean;
  draggingId: string | null;
  sort: ColumnSort;
  onSortChange: (sort: ColumnSort) => void;
  onDragStart: (task: Task) => void;
  onDragEnd: () => void;
  onDragEnter: (status: TaskStatus) => void;
  onDragLeave: (status: TaskStatus) => void;
  onDrop: (taskId: string, status: TaskStatus) => void;
  onAdd: (status: TaskStatus) => void;
  onMove: (task: Task, status: TaskStatus) => void;
  onOpen: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
}

export function KanbanColumn(props: KanbanColumnProps) {
  const { status, tasks, categoryMap, avatar, isOver, draggingId, sort, onSortChange, onAdd } = props;
  const theme = THEME[status];
  const label = STATUS_CONFIG[status].label;
  const Icon = theme.icon;

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (!isOver) props.onDragEnter(status);
  };
  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) props.onDragLeave(status);
  };
  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain');
    if (id) props.onDrop(id, status);
  };

  return (
    <section
      aria-label={`${label} column, ${tasks.length} tasks`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'flex max-h-[calc(100dvh-15rem)] min-h-[460px] w-[86vw] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border transition-all sm:w-[380px] lg:max-h-[calc(100dvh-16rem)] lg:w-auto lg:shrink',
        theme.bg,
        isOver && cn('ring-2 ring-offset-2 ring-offset-canvas dark:ring-offset-navy-950', theme.over),
      )}
    >
      <header className={cn('px-5 pt-5 pb-4', theme.header)}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon className={cn('h-5 w-5', theme.iconTone)} strokeWidth={2.5} aria-hidden />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{label}</h2>
            <motion.span key={tasks.length} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className={cn('rounded-full px-2.5 py-0.5 text-sm font-bold tabular-nums', theme.count)}>
              {tasks.length}
            </motion.span>
          </div>
          <DropdownMenu
            label={`${label} column options`}
            trigger={<MoreVertical className="h-5 w-5" />}
            triggerClassName="h-8 w-8"
            items={[
              { label: 'Add a task', icon: Plus, onSelect: () => onAdd(status) },
              { type: 'separator' },
              { type: 'label', label: 'Sort cards' },
              { label: `By priority${sort === 'priority' ? ' ✓' : ''}`, icon: ArrowDownWideNarrow, onSelect: () => onSortChange('priority') },
              { label: `By due date${sort === 'due' ? ' ✓' : ''}`, icon: CalendarClock, onSelect: () => onSortChange('due') },
            ]}
          />
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{STATUS_CONFIG[status].description}</p>
      </header>

      <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto px-4 pt-1 pb-4">
        <button
          type="button"
          onClick={() => onAdd(status)}
          className={cn('flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed text-sm font-medium transition-colors', theme.add)}
        >
          <Plus className="h-4 w-4" aria-hidden />
          Add a task
        </button>

        <AnimatePresence initial={false}>
          {tasks.map((task, index) => (
            <motion.div key={task.id} layout transition={{ type: 'spring', stiffness: 400, damping: 35 }}>
              <div
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData('text/plain', task.id);
                  event.dataTransfer.effectAllowed = 'move';
                  props.onDragStart(task);
                }}
                onDragEnd={props.onDragEnd}
                className="cursor-grab active:cursor-grabbing"
              >
                <TaskCard
                  task={task}
                  index={index}
                  category={task.categoryId ? (categoryMap.get(task.categoryId) ?? null) : null}
                  accentClass={theme.accent}
                  avatar={avatar}
                  isDragging={draggingId === task.id}
                  onOpen={props.onOpen}
                  onEdit={props.onEdit}
                  onDelete={props.onDelete}
                  onToggleComplete={props.onToggleComplete}
                  extraMenuItems={STATUSES.filter((s) => s !== status).map((target) => ({
                    label: `Move to ${STATUS_CONFIG[target].label}`,
                    icon: ArrowRight,
                    onSelect: () => props.onMove(task, target),
                  }))}
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {tasks.length === 0 && (
          <div
            className={cn(
              'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-10 text-center text-sm transition-colors',
              isOver ? 'border-indigo-300 text-indigo-600 dark:text-indigo-300' : 'border-slate-200 text-slate-400 dark:border-white/10',
            )}
          >
            <Inbox className="mb-2 h-6 w-6" aria-hidden />
            {isOver ? 'Drop to move here' : 'No tasks here yet'}
          </div>
        )}
      </div>
    </section>
  );
}
