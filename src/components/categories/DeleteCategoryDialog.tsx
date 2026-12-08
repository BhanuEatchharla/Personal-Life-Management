'use client';

import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import type { Category } from '@/types';
import { INPUT } from '@/utils/cn';
import { hexToRgba } from '@/utils/download';

interface DeleteCategoryDialogProps {
  open: boolean;
  category: Category | null;
  taskCount: number;
  categories: Category[];
  onClose: () => void;
  /** reassignTo: undefined → no tasks; null → no category; string → target id */
  onConfirm: (category: Category, reassignTo?: string | null) => boolean;
}

/** Deleting a category with tasks requires choosing where those tasks go first. */
export function DeleteCategoryDialog({ open, category, taskCount, categories, onClose, onConfirm }: DeleteCategoryDialogProps) {
  const selectId = useId();
  const [target, setTarget] = useState('');

  useEffect(() => {
    if (open) setTarget('');
  }, [open, category?.id]);

  if (!category) return null;
  const hasTasks = taskCount > 0;
  const others = categories.filter((c) => c.id !== category.id);

  const confirm = () => {
    if (onConfirm(category, hasTasks ? target || null : undefined)) onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={`Delete “${category.name}”?`}
      footer={
        <>
          <SecondaryButton onClick={onClose} data-autofocus>
            Cancel
          </SecondaryButton>
          <PrimaryButton tone="danger" onClick={confirm}>
            {hasTasks ? 'Move tasks & delete' : 'Delete category'}
          </PrimaryButton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <p>
            {hasTasks ? (
              <>
                This category contains <strong>{taskCount}</strong> {taskCount === 1 ? 'task' : 'tasks'}. Choose where to move{' '}
                {taskCount === 1 ? 'it' : 'them'} – no tasks will be lost.
              </>
            ) : (
              'This category has no tasks. It will be permanently deleted.'
            )}
          </p>
        </div>

        {hasTasks && (
          <div className="space-y-1.5">
            <label htmlFor={selectId} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Move tasks to
            </label>
            <div className="flex items-center gap-2">
              <span
                className="inline-flex shrink-0 items-center rounded-lg px-2.5 py-1 text-xs font-semibold"
                style={{ backgroundColor: hexToRgba(category.color, 0.12), color: category.color }}
              >
                {category.name}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
              <select id={selectId} value={target} onChange={(e) => setTarget(e.target.value)} className={INPUT}>
                <option value="">No category</option>
                {others.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
