'use client';

import { AlertCircle, CalendarCheck, CalendarClock, CalendarPlus, CheckCircle2, Clock, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Modal } from '@/components/common/Modal';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import type { Category, Task } from '@/types';
import { formatDate, isTaskOverdue } from '@/utils/date';
import { CategoryChip, PriorityChip, StatusChip } from './TaskBadges';

interface TaskDetailsModalProps {
  task: Task | null;
  category: Category | null;
  open: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
}

function Detail({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</dt>
        <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{value}</dd>
      </div>
    </div>
  );
}

export function TaskDetailsModal({ task, category, open, onClose, onEdit, onDelete, onToggleComplete }: TaskDetailsModalProps) {
  if (!task) return null;
  const completed = task.status === 'completed';
  const overdue = isTaskOverdue(task);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task.title}
      size="lg"
      footer={
        <>
          <SecondaryButton variant="danger" icon={Trash2} onClick={() => onDelete(task)} className="sm:mr-auto">
            Delete
          </SecondaryButton>
          <SecondaryButton icon={Pencil} onClick={() => onEdit(task)}>
            Edit
          </SecondaryButton>
          <PrimaryButton tone={completed ? 'brand' : 'success'} icon={completed ? RotateCcw : CheckCircle2} onClick={() => onToggleComplete(task)}>
            {completed ? 'Reopen task' : 'Mark complete'}
          </PrimaryButton>
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <StatusChip status={task.status} />
          <PriorityChip priority={task.priority} />
          <CategoryChip category={category} />
        </div>

        {overdue && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
            This task is overdue.
          </div>
        )}

        <section>
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">Description</h3>
          {task.description ? (
            <p className="text-sm leading-6 whitespace-pre-wrap text-slate-700 dark:text-slate-300">{task.description}</p>
          ) : (
            <p className="text-sm text-slate-400 italic">No description</p>
          )}
        </section>

        <dl className="grid gap-3 sm:grid-cols-2">
          <Detail icon={CalendarPlus} label="Start date" value={formatDate(task.startDate)} />
          <Detail icon={CalendarClock} label="Due date" value={formatDate(task.dueDate)} />
          <Detail icon={Clock} label="Created" value={formatDate(task.createdAt, 'MMM d, yyyy · h:mm a')} />
          <Detail
            icon={CalendarCheck}
            label={completed ? 'Completed' : 'Last updated'}
            value={formatDate(completed ? task.completedAt : task.updatedAt, 'MMM d, yyyy · h:mm a')}
          />
        </dl>
      </div>
    </Modal>
  );
}
