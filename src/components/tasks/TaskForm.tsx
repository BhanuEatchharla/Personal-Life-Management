'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { fieldA11y, FormField } from '@/components/common/FormField';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { PRIORITIES, PRIORITY_CONFIG, STATUSES, STATUS_CONFIG } from '@/constants';
import { taskSchema, type TaskFormValues } from '@/lib/validations';
import type { Category, TaskInput, TaskPriority } from '@/types';
import { cn, INPUT } from '@/utils/cn';

interface TaskFormProps {
  categories: Category[];
  initial?: Partial<TaskInput>;
  submitLabel?: string;
  onSubmit: (input: TaskInput) => boolean;
  onCancel: () => void;
}

const PRIORITY_ACTIVE: Record<TaskPriority, string> = {
  high: 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300',
  medium: 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300',
  low: 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300',
};

/** Create / edit task form (React Hook Form + Zod). */
export function TaskForm({ categories, initial, submitLabel = 'Save task', onSubmit, onCancel }: TaskFormProps) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: initial?.title ?? '',
      description: initial?.description ?? '',
      categoryId: initial?.categoryId ?? '',
      priority: initial?.priority ?? 'medium',
      status: initial?.status ?? 'todo',
      startDate: initial?.startDate ?? '',
      dueDate: initial?.dueDate ?? '',
    },
  });

  const priority = watch('priority');
  const descriptionLength = watch('description')?.length ?? 0;

  const submit = handleSubmit((values) => {
    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      categoryId: values.categoryId || null,
      priority: values.priority,
      status: values.status,
      startDate: values.startDate || null,
      dueDate: values.dueDate || null,
    });
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <FormField id={id('title')} label="Task title" required error={errors.title?.message}>
        <input
          {...fieldA11y(id('title'), errors.title?.message)}
          {...register('title')}
          data-autofocus
          type="text"
          placeholder="e.g. Prepare the quarterly report"
          maxLength={200}
          aria-required="true"
          className={cn(INPUT, errors.title && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15')}
        />
      </FormField>

      <FormField id={id('description')} label="Description" error={errors.description?.message} hint={`${descriptionLength}/5000`}>
        <textarea
          {...fieldA11y(id('description'), errors.description?.message)}
          {...register('description')}
          rows={3}
          placeholder="Add more details, links or notes…"
          className={cn(INPUT, 'resize-y')}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id={id('category')} label="Category">
          <select {...fieldA11y(id('category'))} {...register('categoryId')} className={INPUT}>
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id={id('status')} label="Status">
          <select {...fieldA11y(id('status'))} {...register('status')} className={INPUT}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_CONFIG[s].label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">Priority</legend>
        <div className="grid grid-cols-3 gap-2">
          {PRIORITIES.map((value) => {
            const Icon = PRIORITY_CONFIG[value].icon;
            return (
              <label
                key={value}
                className={cn(
                  'flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-indigo-500/20',
                  priority === value
                    ? PRIORITY_ACTIVE[value]
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.04]',
                )}
              >
                <input type="radio" value={value} {...register('priority')} className="sr-only" />
                <Icon className="h-4 w-4" aria-hidden />
                {PRIORITY_CONFIG[value].label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id={id('start')} label="Start date" error={errors.startDate?.message}>
          <input {...fieldA11y(id('start'), errors.startDate?.message)} {...register('startDate')} type="date" className={INPUT} />
        </FormField>
        <FormField id={id('due')} label="Due date" error={errors.dueDate?.message}>
          <input
            {...fieldA11y(id('due'), errors.dueDate?.message)}
            {...register('dueDate')}
            type="date"
            className={cn(INPUT, errors.dueDate && 'border-rose-400')}
          />
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end dark:border-white/5">
        <SecondaryButton onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </SecondaryButton>
        <PrimaryButton type="submit" loading={isSubmitting}>
          {submitLabel}
        </PrimaryButton>
      </div>
    </form>
  );
}
