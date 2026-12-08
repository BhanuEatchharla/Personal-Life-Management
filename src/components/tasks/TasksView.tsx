'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  Layers,
  LayoutGrid,
  ListChecks,
  Loader,
  Plus,
  SearchX,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { FilterDropdown } from '@/components/common/FilterDropdown';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SearchInput } from '@/components/common/SearchInput';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { SortDropdown } from '@/components/common/SortDropdown';
import { ViewToggle } from '@/components/common/ViewToggle';
import { PageHeader } from '@/components/layout/PageHeader';
import { PRIORITIES, PRIORITY_CONFIG, SORT_OPTIONS, STATUSES, STATUS_CONFIG, TASKS_PAGE_SIZE } from '@/constants';
import { useCategories } from '@/hooks/useCategories';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useDebounce } from '@/hooks/useDebounce';
import { useTasks } from '@/hooks/useTasks';
import { useUiPreferences } from '@/hooks/useUiPreferences';
import type { Task, TaskFilters } from '@/types';
import { cn, SURFACE } from '@/utils/cn';
import { filterAndSortTasks } from '@/utils/tasks';
import { Pagination } from './Pagination';
import { TaskCard } from './TaskCard';
import { useTaskDialogs } from './TaskDialogsProvider';
import { TaskTable } from './TaskTable';

type Filters = Omit<TaskFilters, 'search'>;
const DEFAULT_FILTERS: Filters = { category: 'all', priority: 'all', status: 'all', sort: 'due_asc' };

interface TileProps {
  label: string;
  value: number;
  icon: LucideIcon;
  chip: { text: string; tone: 'up' | 'down' | 'neutral' };
  tone: string;
  iconTone: string;
  active: boolean;
  onClick: () => void;
  delay: number;
}

function StatTile({ label, value, icon: Icon, chip, tone, iconTone, active, onClick, delay }: TileProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -3 }}
      className={cn(
        'flex items-center gap-4 rounded-2xl border p-5 text-left transition-shadow hover:shadow-lg',
        tone,
        active ? 'ring-2 ring-indigo-400/70' : '',
      )}
    >
      <span className={cn('flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm dark:bg-white/10', iconTone)}>
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-3xl font-bold text-slate-900 tabular-nums dark:text-white">{value}</span>
        <span className="block truncate text-sm font-medium text-slate-600 dark:text-slate-300">{label}</span>
      </span>
      <span
        className={cn(
          'self-start rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap',
          chip.tone === 'up' && 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
          chip.tone === 'down' && 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
          chip.tone === 'neutral' && 'bg-white/80 text-slate-600 dark:bg-white/10 dark:text-slate-300',
        )}
      >
        {chip.text}
      </span>
    </motion.button>
  );
}

/** Screen 2 – task CRUD with search, filters, sorting, table/grid views, bulk actions and pagination. */
export function TasksView() {
  const searchParams = useSearchParams();
  const { tasks, loading, toggleComplete, deleteTasks, setStatusMany } = useTasks();
  const { categories, categoryMap, categoryNames } = useCategories();
  const { openCreate, openEdit, openDetails, requestDelete } = useTaskDialogs();
  const [ui, setUi] = useUiPreferences();
  const stats = useDashboardStats(tasks);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [filters, setFilters] = useState<Filters>(() => ({
    ...DEFAULT_FILTERS,
    category: searchParams.get('category') ?? 'all',
    status: searchParams.get('status') === 'overdue' ? 'overdue' : 'all',
  }));
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  // Deep links: ?new=1 opens the form, ?task=<id> opens a task
  useEffect(() => {
    if (searchParams.get('new') === '1') openCreate();
    const taskId = searchParams.get('task');
    if (taskId) openDetails(taskId);
  }, [searchParams, openCreate, openDetails]);

  const filtered = useMemo(
    () => filterAndSortTasks(tasks, { ...filters, search: debouncedSearch }, categoryNames),
    [tasks, filters, debouncedSearch, categoryNames],
  );

  useEffect(() => setPage(1), [filters, debouncedSearch]);

  // Drop selections for tasks that no longer exist
  useEffect(() => {
    setSelected((current) => {
      const ids = new Set(tasks.map((t) => t.id));
      const next = new Set([...current].filter((id) => ids.has(id)));
      return next.size === current.size ? current : next;
    });
  }, [tasks]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / TASKS_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * TASKS_PAGE_SIZE, currentPage * TASKS_PAGE_SIZE);

  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => setFilters((f) => ({ ...f, [key]: value }));
  const hasFilters = !!search || filters.category !== 'all' || filters.priority !== 'all' || filters.status !== 'all';
  const clearFilters = () => {
    setSearch('');
    setFilters((f) => ({ ...DEFAULT_FILTERS, sort: f.sort }));
  };

  const onToggle = useCallback((task: Task) => void toggleComplete(task), [toggleComplete]);
  const select = useCallback((id: string, checked: boolean) => {
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);
  const selectAll = (checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      visible.forEach((t) => (checked ? next.add(t.id) : next.delete(t.id)));
      return next;
    });

  const selectedIds = [...selected];

  const tiles = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: ClipboardCheck,
      tone: 'border-indigo-100 bg-indigo-50/70 dark:border-indigo-400/15 dark:bg-indigo-500/[0.08]',
      iconTone: 'text-indigo-600 dark:text-indigo-300',
      chip: { text: `+${stats.createdThisWeek} this week`, tone: 'up' as const },
      filter: 'all' as const,
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      tone: 'border-emerald-100 bg-emerald-50/70 dark:border-emerald-400/15 dark:bg-emerald-500/[0.08]',
      iconTone: 'text-emerald-600 dark:text-emerald-300',
      chip: { text: `+${stats.completedThisWeek} this week`, tone: 'up' as const },
      filter: 'completed' as const,
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: Loader,
      tone: 'border-blue-100 bg-blue-50/70 dark:border-blue-400/15 dark:bg-blue-500/[0.08]',
      iconTone: 'text-blue-600 dark:text-blue-300',
      chip: { text: `${stats.dueThisWeek} due soon`, tone: 'neutral' as const },
      filter: 'in_progress' as const,
    },
    {
      label: 'To Do',
      value: stats.todo,
      icon: Clock,
      tone: 'border-rose-100 bg-rose-50/70 dark:border-rose-400/15 dark:bg-rose-500/[0.08]',
      iconTone: 'text-rose-600 dark:text-rose-300',
      chip: { text: `${stats.overdue} overdue`, tone: stats.overdue ? ('down' as const) : ('neutral' as const) },
      filter: 'todo' as const,
    },
  ];

  return (
    <>
      <PageHeader
        title="My Tasks"
        description="Manage, organize and track all your tasks in one place."
        icon={ClipboardCheck}
        actions={
          <PrimaryButton icon={Plus} size="lg" onClick={() => openCreate()}>
            Add Task
          </PrimaryButton>
        }
      />

      {/* Stat tiles (click to filter) */}
      {loading ? (
        <LoadingSkeleton variant="stat" count={4} className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" />
      ) : (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {tiles.map((tile, i) => (
            <StatTile
              key={tile.label}
              {...tile}
              active={filters.status === tile.filter && tile.filter !== 'all'}
              onClick={() => setFilter('status', filters.status === tile.filter ? 'all' : tile.filter)}
              delay={i * 0.05}
            />
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search tasks..." label="Search tasks" className="xl:w-80" />
        <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 xl:flex xl:justify-end">
          <FilterDropdown
            label="Filter by category"
            icon={LayoutGrid}
            value={filters.category}
            onChange={(v) => setFilter('category', v)}
            options={[{ value: 'all', label: 'Category' }, ...categories.map((c) => ({ value: c.id, label: c.name })), { value: 'none', label: 'No category' }]}
            className="xl:w-44"
          />
          <FilterDropdown
            label="Filter by priority"
            icon={Flag}
            value={filters.priority}
            onChange={(v) => setFilter('priority', v as Filters['priority'])}
            options={[{ value: 'all', label: 'Priority' }, ...PRIORITIES.map((p) => ({ value: p, label: PRIORITY_CONFIG[p].label }))]}
            className="xl:w-40"
          />
          <FilterDropdown
            label="Filter by status"
            icon={Layers}
            value={filters.status}
            onChange={(v) => setFilter('status', v as Filters['status'])}
            options={[
              { value: 'all', label: 'Status' },
              ...STATUSES.map((s) => ({ value: s, label: STATUS_CONFIG[s].label })),
              { value: 'overdue', label: 'Overdue' },
            ]}
            className="xl:w-40"
          />
          <SortDropdown value={filters.sort} onChange={(v) => setFilter('sort', v)} options={SORT_OPTIONS} className="xl:w-56" />
        </div>
        <ViewToggle value={ui.taskView} onChange={(v) => setUi({ taskView: v })} className="self-start xl:self-auto" />
      </div>

      {/* Bulk actions */}
      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            className="mb-4 overflow-hidden"
          >
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 dark:border-indigo-400/20 dark:bg-indigo-500/10">
              <p className="mr-auto text-sm font-semibold text-indigo-800 dark:text-indigo-200">
                {selected.size} {selected.size === 1 ? 'task' : 'tasks'} selected
              </p>
              <SecondaryButton size="sm" icon={CheckCircle2} onClick={() => setStatusMany(selectedIds, 'completed') && setSelected(new Set())}>
                Mark completed
              </SecondaryButton>
              <SecondaryButton size="sm" icon={Loader} onClick={() => setStatusMany(selectedIds, 'in_progress') && setSelected(new Set())}>
                In progress
              </SecondaryButton>
              <SecondaryButton size="sm" variant="danger" icon={Trash2} onClick={() => setConfirmBulkDelete(true)}>
                Delete
              </SecondaryButton>
              <SecondaryButton size="sm" variant="ghost" icon={X} onClick={() => setSelected(new Set())} aria-label="Clear selection">
                Clear
              </SecondaryButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      {loading ? (
        <LoadingSkeleton variant="list" count={6} className="space-y-3" />
      ) : tasks.length === 0 ? (
        <div className={SURFACE}>
          <EmptyState
            icon={ListChecks}
            title="No tasks yet"
            description="Create your first task and start building momentum."
            action={
              <PrimaryButton icon={Plus} onClick={() => openCreate()}>
                Create your first task
              </PrimaryButton>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className={SURFACE}>
          <EmptyState
            icon={SearchX}
            title="No matching tasks"
            description="Try a different search term or adjust your filters."
            action={
              <SecondaryButton icon={X} onClick={clearFilters}>
                Clear filters
              </SecondaryButton>
            }
          />
        </div>
      ) : (
        <div className={ui.taskView === 'list' ? SURFACE : ''}>
          {ui.taskView === 'list' ? (
            <>
              <div className="hidden lg:block">
                <TaskTable
                  tasks={visible}
                  categoryMap={categoryMap}
                  selected={selected}
                  onSelect={select}
                  onSelectAll={selectAll}
                  onOpen={openDetails}
                  onEdit={openEdit}
                  onDelete={requestDelete}
                  onToggleComplete={onToggle}
                />
              </div>
              <div className="space-y-3 p-3 lg:hidden">
                {visible.map((task, i) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={i}
                    category={task.categoryId ? (categoryMap.get(task.categoryId) ?? null) : null}
                    showStatus
                    onOpen={openDetails}
                    onEdit={openEdit}
                    onDelete={requestDelete}
                    onToggleComplete={onToggle}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              {visible.map((task, i) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={i}
                  category={task.categoryId ? (categoryMap.get(task.categoryId) ?? null) : null}
                  showStatus
                  onOpen={openDetails}
                  onEdit={openEdit}
                  onDelete={requestDelete}
                  onToggleComplete={onToggle}
                />
              ))}
            </div>
          )}
          <div className={ui.taskView === 'list' ? 'border-t border-slate-100 dark:border-white/[0.05]' : `mt-4 ${SURFACE}`}>
            <Pagination page={currentPage} totalPages={totalPages} totalItems={filtered.length} pageSize={TASKS_PAGE_SIZE} onChange={setPage} />
          </div>
        </div>
      )}

      {hasFilters && !loading && filtered.length > 0 && (
        <div className="mt-4 flex justify-center">
          <SecondaryButton variant="ghost" size="sm" icon={X} onClick={clearFilters}>
            Clear search & filters
          </SecondaryButton>
        </div>
      )}

      <ConfirmationDialog
        open={confirmBulkDelete}
        onClose={() => setConfirmBulkDelete(false)}
        onConfirm={() => {
          if (deleteTasks(selectedIds)) setSelected(new Set());
        }}
        title={`Delete ${selected.size} ${selected.size === 1 ? 'task' : 'tasks'}?`}
        confirmLabel="Delete"
        message="The selected tasks will be deleted. You can undo this from the notification that appears."
      />
    </>
  );
}
