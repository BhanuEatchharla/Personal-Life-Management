'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useId, type CSSProperties } from 'react';
import { useForm } from 'react-hook-form';
import { fieldA11y, FormField } from '@/components/common/FormField';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { CATEGORY_COLORS, CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/constants';
import { categorySchema, type CategoryFormValues } from '@/lib/validations';
import type { Category, CategoryInput } from '@/types';
import { cn, INPUT } from '@/utils/cn';

interface CategoryFormProps {
  category: Category | null;
  onSubmit: (input: CategoryInput) => boolean;
  onCancel: () => void;
}

/** Create / edit category form (name, icon, colour, description). */
export function CategoryForm({ category, onSubmit, onCancel }: CategoryFormProps) {
  const uid = useId();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      color: category?.color ?? CATEGORY_COLORS[1],
      icon: category?.icon ?? DEFAULT_CATEGORY_ICON,
      description: category?.description ?? '',
    },
  });

  const color = watch('color');
  const icon = watch('icon');

  const submit = handleSubmit((values) => {
    onSubmit({ name: values.name.trim(), color: values.color.toUpperCase(), icon: values.icon, description: values.description.trim() });
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <FormField id={`${uid}-name`} label="Category Name" required error={errors.name?.message}>
        <input
          {...fieldA11y(`${uid}-name`, errors.name?.message)}
          {...register('name')}
          data-autofocus
          maxLength={50}
          placeholder="e.g. Fitness"
          className={cn(INPUT, errors.name && 'border-rose-400')}
        />
      </FormField>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Icon</legend>
        <div role="radiogroup" aria-label="Category icon" className="grid grid-cols-6 gap-2">
          {Object.entries(CATEGORY_ICONS).map(([key, { icon: Icon, label }]) => {
            const selected = icon === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={label}
                title={label}
                onClick={() => setValue('icon', key, { shouldDirty: true, shouldValidate: true })}
                className={cn(
                  'flex h-10 items-center justify-center rounded-xl border transition-colors',
                  selected ? 'border-transparent text-white shadow-md' : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05]',
                )}
                style={selected ? { backgroundColor: color } : undefined}
              >
                <Icon className="h-[18px] w-[18px]" />
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Color</legend>
        <div className="flex flex-wrap items-center gap-2.5">
          {CATEGORY_COLORS.map((swatch) => {
            const selected = color.toLowerCase() === swatch.toLowerCase();
            return (
              <button
                key={swatch}
                type="button"
                onClick={() => setValue('color', swatch, { shouldValidate: true, shouldDirty: true })}
                aria-label={`Colour ${swatch}`}
                aria-pressed={selected}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg text-white transition-transform hover:scale-110',
                  selected && 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-navy-900',
                )}
                style={{ backgroundColor: swatch, '--tw-ring-color': swatch } as CSSProperties}
              >
                {selected && <Check className="h-4 w-4" strokeWidth={3} aria-hidden />}
              </button>
            );
          })}
          <label className="relative flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-2 text-xs font-medium text-slate-600 hover:border-slate-400 dark:border-white/20 dark:text-slate-300">
            <span className="h-4 w-4 rounded" style={{ backgroundColor: color }} aria-hidden />
            Custom
            <input
              type="color"
              value={/^#[0-9a-fA-F]{6}$/.test(color) ? color : '#6366f1'}
              onChange={(event) => setValue('color', event.target.value, { shouldValidate: true, shouldDirty: true })}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Pick a custom colour"
            />
          </label>
        </div>
        {errors.color && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">{errors.color.message}</p>}
      </fieldset>

      <FormField id={`${uid}-desc`} label="Description (optional)" error={errors.description?.message}>
        <textarea
          {...fieldA11y(`${uid}-desc`, errors.description?.message)}
          {...register('description')}
          rows={3}
          maxLength={200}
          placeholder="What kind of tasks belong here?"
          className={cn(INPUT, 'resize-y')}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <SecondaryButton onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </SecondaryButton>
        <PrimaryButton type="submit" loading={isSubmitting}>
          {category ? 'Save Changes' : 'Create Category'}
        </PrimaryButton>
      </div>
    </form>
  );
}
