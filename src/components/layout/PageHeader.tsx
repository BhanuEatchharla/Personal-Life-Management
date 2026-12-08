'use client';

import { motion } from 'framer-motion';
import { ChevronRight, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn, ICON_TILE } from '@/utils/cn';

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  icon?: LucideIcon;
  /** Small pill above the title (Categories design). */
  badge?: { icon: LucideIcon; label: string };
  breadcrumbs?: { label: string; href?: string }[];
  actions?: ReactNode;
}

export function PageHeader({ title, description, icon: Icon, badge, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mb-6 sm:mb-8"
    >
      {breadcrumbs && (
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            {breadcrumbs.map((crumb, i) => (
              <li key={crumb.label} className="flex items-center gap-2">
                {i > 0 && <ChevronRight className="h-4 w-4" aria-hidden />}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-slate-900 dark:hover:text-white">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-medium text-slate-700 dark:text-slate-200">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          {Icon && (
            <span className={cn(ICON_TILE, 'h-14 w-14 sm:h-16 sm:w-16')}>
              <Icon className="h-7 w-7" aria-hidden />
            </span>
          )}
          <div className="min-w-0">
            {badge && (
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                <badge.icon className="h-4 w-4" aria-hidden />
                {badge.label}
              </span>
            )}
            <h1 className={cn('font-bold tracking-tight text-slate-900 dark:text-white', badge ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl')}>{title}</h1>
            {description && <p className="mt-1 max-w-2xl text-sm text-slate-500 sm:text-base dark:text-slate-400">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div>}
      </div>
    </motion.div>
  );
}
