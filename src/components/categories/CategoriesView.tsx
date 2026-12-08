'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, CheckCircle2, CircleDashed, Layers, Pencil, Plus, RotateCcw, Tag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Drawer } from '@/components/common/Drawer';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { SortDropdown } from '@/components/common/SortDropdown';
import { ViewToggle } from '@/components/common/ViewToggle';
import { PageHeader } from '@/components/layout/PageHeader';
import { getCategoryIcon } from '@/constants';
import { useCategories } from '@/hooks/useCategories';
import { useTasks } from '@/hooks/useTasks';
import { useUiPreferences } from '@/hooks/useUiPreferences';
import type { Category, CategoryStats } from '@/types';
import { cn, SURFACE } from '@/utils/cn';
import { hexToRgba } from '@/utils/download';
import { buildCategoryStats } from '@/utils/tasks';
import { CategoryCard, CreateCategoryCard } from './CategoryCard';
import { CategoryForm } from './CategoryForm';
import { DeleteCategoryDialog } from './DeleteCategoryDialog';

type SortKey = 'name' | 'tasks' | 'completion' | 'newest';
const SORTS: { value: SortKey; label: string }[] = [
  { value: 'name', label: 'Name' },
  { value: 'tasks', label: 'Most tasks' },
  { value: 'completion', label: 'Completion' },
  { value: 'newest', label: 'Newest' },
];

const EMPTY_STATS: CategoryStats = { total: 0, completed: 0, pending: 0, percent: 0 };

/** Screen 5 – manage categories with task counts and safe deletion. */
export function CategoriesView() {
  const { tasks, loading: tasksLoading } = useTasks();
  const { categories, loading, createCategory, updateCategory, deleteCategory, restoreDefaults } = useCategories();
  const [ui, setUi] = useUiPreferences();
  const [sort, setSort] = useState<SortKey>('name');
  const [panel, setPanel] = useState<{ open: boolean; category: Category | null }>({ open: false, category: null });
  const [toDelete, setToDelete] = useState<{ open: boolean; category: Category | null }>({ open: false, category: null });

  const stats = useMemo(() => buildCategoryStats(tasks, categories), [tasks, categories]);
  const statsOf = (id: string) => stats.get(id) ?? EMPTY_STATS;

  const sorted = useMemo(() => {
    const list = [...categories];
    list.sort((a, b) => {
      const sa = stats.get(a.id) ?? EMPTY_STATS;
      const sb = stats.get(b.id) ?? EMPTY_STATS;
      if (sort === 'tasks') return sb.total - sa.total || a.name.localeCompare(b.name);
      if (sort === 'completion') return sb.percent - sa.percent || a.name.localeCompare(b.name);
      if (sort === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return a.name.localeCompare(b.name);
    });
    return list;
  }, [categories, stats, sort]);

  const summary = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    return { categories: categories.length, total, completed, percent: total ? Math.round((completed / total) * 100) : 0 };
  }, [tasks, categories]);

  const openCreate = () => setPanel({ open: true, category: null });
  const openEdit = (category: Category) => setPanel({ open: true, category });
  const closePanel = () => setPanel((p) => ({ ...p, open: false }));

  const handleSubmit = (input: Parameters<typeof createCategory>[0]) => {
    const ok = panel.category ? updateCategory(panel.category.id, input) : !!createCategory(input);
    if (ok) closePanel();
    return ok;
  };

  const isLoading = loading || tasksLoading;

  return (
    <>
      <PageHeader
        badge={{ icon: Tag, label: 'Categories' }}
        title="Categories"
        description="Create, manage and organize your task categories. Use categories to group related tasks and track your progress more effectively."
        actions={
          <PrimaryButton icon={Plus} size="lg" onClick={openCreate}>
            Create Category
          </PrimaryButton>
        }
      />

      {/* Summary strip */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={cn(SURFACE, 'mb-8 grid gap-3 p-3 sm:grid-cols-2 xl:grid-cols-4')}>
        {[
          { label: 'Total Categories', value: summary.categories, icon: Layers, tone: 'bg-indigo-50 dark:bg-indigo-500/10', iconTone: 'text-indigo-600 dark:text-indigo-300' },
          { label: 'Total Tasks', value: summary.total, icon: CheckCircle2, tone: 'bg-emerald-50 dark:bg-emerald-500/10', iconTone: 'text-emerald-600 dark:text-emerald-300' },
          { label: 'Completed Tasks', value: summary.completed, icon: CircleDashed, tone: 'bg-sky-50 dark:bg-sky-500/10', iconTone: 'text-sky-600 dark:text-sky-300' },
          { label: 'Overall Completion', value: `${summary.percent}%`, icon: BarChart3, tone: 'bg-pink-50 dark:bg-pink-500/10', iconTone: 'text-pink-600 dark:text-pink-300' },
        ].map((item) => (
          <div key={item.label} className={cn('flex items-center gap-4 rounded-xl px-5 py-4', item.tone)}>
            <item.icon className={cn('h-9 w-9 shrink-0', item.iconTone)} strokeWidth={2} aria-hidden />
            <div>
              <p className="text-2xl font-bold text-slate-900 tabular-nums dark:text-white">{isLoading ? '–' : item.value}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{item.label}</p>
            </div>
          </div>
        ))}
      </motion.div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Your Categories</h2>
        <div className="flex items-center gap-2">
          <SortDropdown value={sort} onChange={setSort} options={SORTS} className="w-52" />
          <ViewToggle value={ui.categoryView} onChange={(v) => setUi({ categoryView: v })} />
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton variant="card" count={6} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" />
      ) : categories.length === 0 ? (
        <div className={SURFACE}>
          <EmptyState
            icon={Layers}
            title="No categories yet"
            description="Create categories like Work or Personal to keep your tasks organised."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <PrimaryButton icon={Plus} onClick={openCreate}>
                  Create a category
                </PrimaryButton>
                <SecondaryButton icon={RotateCcw} onClick={restoreDefaults}>
                  Restore defaults
                </SecondaryButton>
              </div>
            }
          />
        </div>
      ) : ui.categoryView === 'grid' ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {sorted.map((category, index) => (
              <CategoryCard
                key={category.id}
                category={category}
                stats={statsOf(category.id)}
                index={index}
                onEdit={openEdit}
                onDelete={(c) => setToDelete({ open: true, category: c })}
              />
            ))}
          </AnimatePresence>
          <CreateCategoryCard onCreate={openCreate} />
        </div>
      ) : (
        <div className={cn(SURFACE, 'divide-y divide-slate-100 dark:divide-white/[0.05]')}>
          {sorted.map((category) => {
            const s = statsOf(category.id);
            const Icon = getCategoryIcon(category.icon);
            return (
              <div key={category.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white" style={{ backgroundColor: category.color }} aria-hidden>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-[160px] flex-1">
                  <Link href={`/tasks?category=${category.id}`} className="font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-300">
                    {category.name}
                  </Link>
                  <p className="truncate text-sm text-slate-500 dark:text-slate-400">{category.description || 'No description'}</p>
                </div>
                <div className="w-40">
                  <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {s.completed}/{s.total} done
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{s.percent}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: hexToRgba(category.color, 0.15) }}>
                    <div className="h-full rounded-full" style={{ width: `${s.percent}%`, backgroundColor: category.color }} />
                  </div>
                </div>
                <div className="flex gap-2">
                  <SecondaryButton size="sm" icon={Pencil} onClick={() => openEdit(category)}>
                    Edit
                  </SecondaryButton>
                  <SecondaryButton size="sm" variant="danger" icon={Trash2} onClick={() => setToDelete({ open: true, category })}>
                    Delete
                  </SecondaryButton>
                </div>
              </div>
            );
          })}
          <button type="button" onClick={openCreate} className="flex w-full items-center justify-center gap-2 py-4 text-sm font-semibold text-violet-600 hover:bg-violet-50/50 dark:text-violet-300 dark:hover:bg-white/[0.02]">
            <Plus className="h-4 w-4" aria-hidden /> Create Category
          </button>
        </div>
      )}

      <Drawer
        open={panel.open}
        onClose={closePanel}
        title={panel.category ? 'Edit Category' : 'Create Category'}
        description={panel.category ? 'Update this category’s details.' : 'Add a new category to organize your tasks.'}
      >
        <CategoryForm key={panel.category?.id ?? 'new'} category={panel.category} onSubmit={handleSubmit} onCancel={closePanel} />
      </Drawer>

      <DeleteCategoryDialog
        open={toDelete.open}
        category={toDelete.category}
        taskCount={toDelete.category ? statsOf(toDelete.category.id).total : 0}
        categories={categories}
        onClose={() => setToDelete((d) => ({ ...d, open: false }))}
        onConfirm={(category, reassignTo) => deleteCategory(category.id, reassignTo)}
      />
    </>
  );
}
