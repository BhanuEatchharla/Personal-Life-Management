'use client';

import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn, SURFACE } from '@/utils/cn';

interface SettingsCardProps {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Settings section card with soft icon tile header (matches the reference design). */
export function SettingsCard({ id, title, description, icon: Icon, children, className, delay = 0 }: SettingsCardProps) {
  return (
    <motion.section
      id={id}
      data-section={id}
      aria-labelledby={`${id}-title`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cn(SURFACE, 'scroll-mt-28 p-5 sm:p-6', className)}
    >
      <header className="mb-5 flex items-start gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
          <Icon className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <h2 id={`${id}-title`} className="text-xl font-bold text-slate-900 dark:text-white">
            {title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </header>
      {children}
    </motion.section>
  );
}
