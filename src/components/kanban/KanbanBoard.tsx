'use client';

import { Columns3, Flag, Layers, Plus } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { FilterDropdown } from '@/components/common/FilterDropdown';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PageHeader } from '@/components/layout/PageHeader';
import { useTaskDialogs } from '@/components/tasks/TaskDialogsProvider';
import { PRIORITIES, PRIORITY_CONFIG, STATUSES } from '@/constants';
import { useCategories } from '@/hooks/useCategories';
import { usePreferences } from '@/hooks/usePreferences';
import { useTasks } from '@/hooks/useTasks';
import type { Task, TaskPriority, TaskStatus } from '@/types';
import { byPriorityThenDue } from '@/utils/tasks';
import { KanbanColumn, type ColumnSort } from './KanbanColumn';

const byDue = (a: Task, b: Task) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') || byPriorityThenDue(a, b);

/** Screen 3 – drag-and-drop board. Dropping a card saves its new status to Local Storage. */
export function KanbanBoard() {
  const { tasks, loading, setStatus, toggleComplete } = useTasks();
  const { categories, categoryMap } = useCategories();
  const { preferences } = usePreferences();
  const { openCreate, openEdit, openDetails, requestDelete } = useTaskDialogs();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);
  const [sorts, setSorts] = useState<Record<TaskStatus, ColumnSort>>({ todo: 'priority', in_progress: 'priority', completed: 'due' });

  const columns = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], completed: [] };
    for (const task of tasks) {
      if (categoryFilter !== 'all' && (categoryFilter === 'none' ? task.categoryId : task.categoryId !== categoryFilter)) continue;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) continue;
      grouped[task.status].push(task);
    }
    for (const status of STATUSES) grouped[status].sort(sorts[status] === 'due' ? byDue : byPriorityThenDue);
    return grouped;
  }, [tasks, categoryFilter, priorityFilter, sorts]);

  const handleDrop = useCallback(
    (taskId: string, status: TaskStatus) => {
      setOverColumn(null);
      setDraggingId(null);
      const task = tasks.find((t) => t.id === taskId);
      if (task && task.status !== status) setStatus(task, status);
    },
    [tasks, setStatus],
  );

  const onMove = useCallback((task: Task, status: TaskStatus) => void setStatus(task, status), [setStatus]);
  const onToggle = useCallback((task: Task) => void toggleComplete(task), [toggleComplete]);
  const avatar = <UserAvatar name={preferences.displayName} avatar={preferences.avatar} size="xs" className="mr-1" />;

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Home', href: '/dashboard' }, { label: 'Kanban Board' }]}
        title="Kanban Board"
        description="Drag and drop tasks to manage your workflow and track progress."
        icon={Columns3}
        actions={
          <>
            <FilterDropdown
              label="Filter by category"
              icon={Layers}
              value={categoryFilter}
              onChange={setCategoryFilter}
              options={[{ value: 'all', label: 'All Categories' }, ...categories.map((c) => ({ value: c.id, label: c.name })), { value: 'none', label: 'No category' }]}
              className="w-full sm:w-48"
            />
            <FilterDropdown
              label="Filter by priority"
              icon={Flag}
              value={priorityFilter}
              onChange={(v) => setPriorityFilter(v as TaskPriority | 'all')}
              options={[{ value: 'all', label: 'Priority' }, ...PRIORITIES.map((p) => ({ value: p, label: PRIORITY_CONFIG[p].label }))]}
              className="w-full sm:w-40"
            />
            <PrimaryButton icon={Plus} size="lg" onClick={() => openCreate({ status: 'todo' })}>
              Add Task
            </PrimaryButton>
          </>
        }
      />

      {loading ? (
        <LoadingSkeleton variant="kanban" count={3} className="grid gap-5 lg:grid-cols-3" />
      ) : (
        <div className="scrollbar-thin -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={columns[status]}
              categoryMap={categoryMap}
              avatar={avatar}
              isOver={overColumn === status}
              draggingId={draggingId}
              sort={sorts[status]}
              onSortChange={(sort) => setSorts((s) => ({ ...s, [status]: sort }))}
              onDragStart={(task) => setDraggingId(task.id)}
              onDragEnd={() => {
                setDraggingId(null);
                setOverColumn(null);
              }}
              onDragEnter={setOverColumn}
              onDragLeave={(s) => setOverColumn((current) => (current === s ? null : current))}
              onDrop={handleDrop}
              onAdd={(s) => openCreate({ status: s })}
              onMove={onMove}
              onOpen={openDetails}
              onEdit={openEdit}
              onDelete={requestDelete}
              onToggleComplete={onToggle}
            />
          ))}
        </div>
      )}
    </>
  );
}
