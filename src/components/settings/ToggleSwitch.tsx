'use client';

import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { useId } from 'react';
import { cn } from '@/utils/cn';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  icon?: LucideIcon;
  disabled?: boolean;
}

/** Accessible on/off switch row (role="switch"). */
export function ToggleSwitch({ checked, onChange, label, description, icon: Icon, disabled }: ToggleSwitchProps) {
  const id = useId();

  return (
    <div className={cn('flex items-center gap-4 py-3.5', disabled && 'opacity-50')}>
      {Icon && <Icon className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden />}
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
          {label}
        </label>
        {description && (
          <p id={`${id}-desc`} className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors disabled:cursor-not-allowed',
          checked ? 'justify-end bg-gradient-to-r from-indigo-500 to-violet-600' : 'justify-start bg-slate-200 dark:bg-white/10',
        )}
      >
        <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 35 }} className="h-5 w-5 rounded-full bg-white shadow" />
      </button>
    </div>
  );
}
