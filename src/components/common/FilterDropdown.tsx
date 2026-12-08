'use client';

import { ChevronDown, type LucideIcon } from 'lucide-react';
import { useId } from 'react';
import { cn } from '@/utils/cn';

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  icon?: LucideIcon;
  className?: string;
  /** Don't highlight when a non-"all" value is selected (used for sorting). */
  neutral?: boolean;
}

/** Native <select> styled like the design system – keyboard and screen-reader friendly. */
export function FilterDropdown({ label, value, onChange, options, icon: Icon, className, neutral = false }: FilterDropdownProps) {
  const id = useId();
  const active = !neutral && value !== 'all';

  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      {Icon && (
        <Icon
          className={cn('pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2', active ? 'text-indigo-500' : 'text-slate-500 dark:text-slate-400')}
          aria-hidden
        />
      )}
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'h-11 w-full cursor-pointer appearance-none truncate rounded-xl border bg-white pr-10 text-sm font-medium shadow-sm transition-colors focus:ring-4 focus:ring-indigo-500/15 focus:outline-none dark:bg-navy-900',
          Icon ? 'pl-10' : 'pl-4',
          active
            ? 'border-indigo-300 text-indigo-700 dark:border-indigo-500/40 dark:text-indigo-300'
            : 'border-slate-200 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:text-slate-200',
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
    </div>
  );
}
