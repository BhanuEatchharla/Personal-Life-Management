'use client';

import { motion } from 'framer-motion';
import { CircleDot, ExternalLink, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { getCategoryIcon } from '@/constants';
import type { Category, CategoryStats } from '@/types';
import { cn, SURFACE } from '@/utils/cn';
import { hexToRgba } from '@/utils/download';

interface CategoryCardProps {
  category: Category;
  stats: CategoryStats;
  index: number;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export function CategoryCard({ category, stats, index, onEdit, onDelete }: CategoryCardProps) {
  const router = useRouter();
  const Icon = getCategoryIcon(category.icon);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04 }}
      whileHover={{ y: -4 }}
      className={cn(SURFACE, 'relative flex flex-col overflow-hidden p-5 transition-shadow hover:shadow-xl hover:shadow-indigo-950/[0.06]')}
      style={{ backgroundImage: `linear-gradient(135deg, ${hexToRgba(category.color, 0.09)} 0%, transparent 55%)` }}
    >
      <div className="flex items-start gap-3.5">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-lg"
          style={{
            backgroundImage: `linear-gradient(135deg, ${category.color}, ${hexToRgba(category.color, 0.7)})`,
            boxShadow: `0 10px 20px -10px ${category.color}`,
          }}
          aria-hidden
        >
          <Icon className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold text-slate-900 dark:text-white">{category.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
            <CircleDot className="h-3.5 w-3.5" aria-hidden />
            {stats.total} {stats.total === 1 ? 'task' : 'tasks'}
          </p>
        </div>
        <DropdownMenu
          label={`Actions for ${category.name}`}
          trigger={<MoreHorizontal className="h-5 w-5" />}
          triggerClassName="h-8 w-8"
          items={[
            { label: 'View tasks', icon: ExternalLink, onSelect: () => router.push(`/tasks?category=${category.id}`) },
            { label: 'Edit category', icon: Pencil, onSelect: () => onEdit(category) },
            { type: 'separator' },
            { label: 'Delete category', icon: Trash2, danger: true, onSelect: () => onDelete(category) },
          ]}
        />
      </div>

      <p className="mt-4 line-clamp-2 min-h-[40px] text-sm text-slate-600 dark:text-slate-300">{category.description || 'No description yet.'}</p>

      <div className="mt-4 flex items-end justify-between gap-2">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {stats.completed} completed <span aria-hidden>•</span> {stats.pending} pending
        </p>
        <p className="text-lg font-bold text-slate-900 tabular-nums dark:text-white">{stats.percent}%</p>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]"
        role="progressbar"
        aria-valuenow={stats.percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${category.name} completion`}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: category.color }}
          initial={{ width: 0 }}
          animate={{ width: `${stats.percent}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onEdit(category)}
          className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-transparent dark:text-slate-200 dark:hover:bg-white/[0.05]"
        >
          <Pencil className="h-4 w-4" aria-hidden />
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(category)}
          className="flex h-10 items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          Delete
        </button>
      </div>
    </motion.article>
  );
}

export function CreateCategoryCard({ onCreate }: { onCreate: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/30 p-6 text-center dark:border-violet-400/30 dark:bg-violet-500/[0.04]"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
        <Plus className="h-7 w-7" aria-hidden />
      </span>
      <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Create a New Category</h3>
      <p className="mt-1 max-w-[240px] text-sm text-slate-500 dark:text-slate-400">Add a custom category to organize your tasks better.</p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-5 flex h-11 items-center gap-2 rounded-xl bg-violet-100 px-6 text-sm font-semibold text-violet-700 transition-colors hover:bg-violet-200 dark:bg-violet-500/20 dark:text-violet-200 dark:hover:bg-violet-500/30"
      >
        <Plus className="h-4 w-4" aria-hidden />
        Create Category
      </button>
    </motion.div>
  );
}
