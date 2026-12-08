'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { Checkbox } from '@/components/common/Checkbox';
import type { Category, Task } from '@/types';
import { cn } from '@/utils/cn';
import { formatDate, isTaskOverdue } from '@/utils/date';
import { CategoryChip, DueDate, PriorityChip, StatusChip } from './TaskBadges';

interface TaskTableProps {
  tasks: Task[];
  categoryMap: Map<string, Category>;
  selected: Set<string>;
  onSelect: (id: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  onOpen: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
}

const TH = 'px-4 py-3.5 text-left text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300';

/** Desktop task table (≥ lg) matching the My Tasks reference design. */
export function TaskTable({ tasks, categoryMap, selected, onSelect, onSelectAll, onOpen, onEdit, onDelete, onToggleComplete }: TaskTableProps) {
  const allSelected = tasks.length > 0 && tasks.every((t) => selected.has(t.id));
  const someSelected = !allSelected && tasks.some((t) => selected.has(t.id));

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] border-collapse">
        <thead className="border-b border-slate-200/80 dark:border-white/[0.06]">
          <tr>
            <th scope="col" className="w-12 py-3.5 pl-5">
              <Checkbox checked={allSelected} indeterminate={someSelected} onChange={onSelectAll} label="Select all tasks on this page" />
            </th>
            <th scope="col" className={TH}>Task</th>
            <th scope="col" className={TH}>Category</th>
            <th scope="col" className={TH}>Priority</th>
            <th scope="col" className={TH}>Status</th>
            <th scope="col" className={TH}>Start Date</th>
            <th scope="col" className={TH}>Due Date</th>
            <th scope="col" className={cn(TH, 'pr-5 text-right')}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task, index) => {
            const overdue = isTaskOverdue(task);
            const completed = task.status === 'completed';
            const isSelected = selected.has(task.id);
            return (
              <motion.tr
                key={task.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(index, 10) * 0.02 }}
                className={cn(
                  'border-b border-slate-100 transition-colors last:border-0 dark:border-white/[0.04]',
                  overdue ? 'bg-rose-50/70 dark:bg-rose-500/[0.06]' : isSelected ? 'bg-indigo-50/60 dark:bg-indigo-500/[0.06]' : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.02]',
                )}
              >
                <td className="py-3.5 pl-5">
                  <Checkbox checked={isSelected} onChange={(checked) => onSelect(task.id, checked)} label={`Select “${task.title}”`} />
                </td>
                <td className="max-w-[320px] px-4 py-3.5">
                  <button type="button" onClick={() => onOpen(task)} className="block max-w-full text-left">
                    <span
                      className={cn(
                        'block truncate text-[15px] font-semibold hover:text-indigo-600 dark:hover:text-indigo-300',
                        completed ? 'text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white',
                      )}
                    >
                      {task.title}
                    </span>
                    {task.description && <span className="mt-0.5 block truncate text-sm text-slate-500 dark:text-slate-400">{task.description}</span>}
                  </button>
                </td>
                <td className="px-4 py-3.5">
                  <CategoryChip category={task.categoryId ? categoryMap.get(task.categoryId) : null} />
                </td>
                <td className="px-4 py-3.5">
                  <PriorityChip priority={task.priority} />
                </td>
                <td className="px-4 py-3.5">
                  <StatusChip status={task.status} />
                </td>
                <td className="px-4 py-3.5 text-sm whitespace-nowrap text-slate-600 dark:text-slate-300">{formatDate(task.startDate)}</td>
                <td className="px-4 py-3.5">
                  <DueDate task={task} />
                </td>
                <td className="py-3.5 pr-5 pl-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleComplete(task)}
                      aria-label={completed ? `Reopen “${task.title}”` : `Complete “${task.title}”`}
                      title={completed ? 'Reopen' : 'Mark complete'}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-emerald-600 transition-colors hover:bg-emerald-50 dark:border-white/10 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                    >
                      {completed ? <RotateCcw className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      aria-label={`Edit “${task.title}”`}
                      title="Edit"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-indigo-600 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(task)}
                      aria-label={`Delete “${task.title}”`}
                      title="Delete"
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
