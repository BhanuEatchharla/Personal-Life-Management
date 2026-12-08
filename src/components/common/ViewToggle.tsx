'use client';

import { LayoutGrid, List } from 'lucide-react';
import type { ViewMode } from '@/types';
import { cn } from '@/utils/cn';

/** List / grid switch (two bordered buttons, active one in violet). */
export function ViewToggle({ value, onChange, className }: { value: ViewMode; onChange: (v: ViewMode) => void; className?: string }) {
  const options = [
    { value: 'list' as const, icon: List, label: 'List view' },
    { value: 'grid' as const, icon: LayoutGrid, label: 'Grid view' },
  ];
  return (
    <div role="radiogroup" aria-label="View mode" className={cn('inline-flex gap-1.5', className)}>
      {options.map(({ value: v, icon: Icon, label }) => {
        const active = value === v;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => onChange(v)}
            className={cn(
              'flex h-11 w-12 items-center justify-center rounded-xl border transition-colors',
              active
                ? 'border-indigo-400 bg-indigo-50 text-indigo-600 dark:border-indigo-400/60 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-white/10 dark:bg-navy-900 dark:text-slate-400 dark:hover:bg-white/[0.05]',
            )}
          >
            <Icon className="h-5 w-5" />
          </button>
        );
      })}
    </div>
  );
}
