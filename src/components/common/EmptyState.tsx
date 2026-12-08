'use client';

import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, compact = false, className }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className={cn('flex flex-col items-center justify-center text-center', compact ? 'px-4 py-8' : 'px-6 py-16', className)}
    >
      <div className="relative mb-4">
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-500 opacity-25 blur-xl" aria-hidden />
        <div
          className={cn(
            'relative flex items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30',
            compact ? 'h-12 w-12' : 'h-16 w-16',
          )}
        >
          <Icon className={compact ? 'h-6 w-6' : 'h-8 w-8'} aria-hidden />
        </div>
      </div>
      <h3 className={cn('font-semibold text-slate-900 dark:text-white', compact ? 'text-sm' : 'text-lg')}>{title}</h3>
      {description && (
        <p className={cn('mt-1.5 max-w-sm text-slate-500 dark:text-slate-400', compact ? 'text-xs' : 'text-sm')}>{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}
