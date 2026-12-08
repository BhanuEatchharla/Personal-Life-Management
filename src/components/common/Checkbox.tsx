'use client';

import { motion } from 'framer-motion';
import { Check, Minus } from 'lucide-react';
import type { MouseEvent } from 'react';
import { cn } from '@/utils/cn';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  indeterminate?: boolean;
  tone?: 'violet' | 'emerald';
  className?: string;
}

/** Rounded-square animated checkbox (accessible: role="checkbox"). */
export function Checkbox({ checked, onChange, label, indeterminate = false, tone = 'violet', className }: CheckboxProps) {
  const on = checked || indeterminate;

  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={label}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onChange(!checked);
      }}
      whileTap={{ scale: 0.85 }}
      className={cn(
        'relative z-10 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md border-2 transition-colors',
        on
          ? tone === 'emerald'
            ? 'border-transparent bg-emerald-500 text-white'
            : 'border-transparent bg-gradient-to-br from-indigo-500 to-violet-600 text-white'
          : 'border-slate-300 bg-white hover:border-indigo-400 dark:border-slate-600 dark:bg-transparent dark:hover:border-indigo-400',
        className,
      )}
    >
      <motion.span
        initial={false}
        animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 600, damping: 25 }}
        className="flex"
      >
        {indeterminate ? <Minus className="h-3.5 w-3.5" strokeWidth={3} /> : <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </motion.span>
    </motion.button>
  );
}
