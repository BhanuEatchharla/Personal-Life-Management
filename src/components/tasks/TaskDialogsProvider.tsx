'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { Modal } from '@/components/common/Modal';
import { useCategories } from '@/hooks/useCategories';
import { useTasks } from '@/hooks/useTasks';
import type { Task, TaskInput } from '@/types';
import { TaskDetailsModal } from './TaskDetailsModal';
import { TaskForm } from './TaskForm';

type DialogState =
  | { type: 'none' }
  | { type: 'create'; defaults?: Partial<TaskInput> }
  | { type: 'edit'; task: Task }
  | { type: 'details'; taskId: string }
  | { type: 'delete'; task: Task };

interface TaskDialogsContextValue {
  openCreate: (defaults?: Partial<TaskInput>) => void;
  openEdit: (task: Task) => void;
  openDetails: (task: Task | string) => void;
  requestDelete: (task: Task) => void;
}

const TaskDialogsContext = createContext<TaskDialogsContextValue | null>(null);

/** Keeps the last non-null value so a dialog can animate out with its content. */
function useLastDefined<T>(value: T | null): T | null {
  const ref = useRef<T | null>(value);
  if (value) ref.current = value;
  return ref.current;
}

/**
 * App-wide create / edit / details / delete dialogs, so any screen (and the
 * sidebar, header search and notifications) can open them.
 */
export function TaskDialogsProvider({ children }: { children: ReactNode }) {
  const { tasks, createTask, updateTask, toggleComplete, deleteTask } = useTasks();
  const { categories, categoryMap } = useCategories();
  const [state, setState] = useState<DialogState>({ type: 'none' });

  const close = useCallback(() => setState({ type: 'none' }), []);
  const openCreate = useCallback((defaults?: Partial<TaskInput>) => setState({ type: 'create', defaults }), []);
  const openEdit = useCallback((task: Task) => setState({ type: 'edit', task }), []);
  const openDetails = useCallback((task: Task | string) => setState({ type: 'details', taskId: typeof task === 'string' ? task : task.id }), []);
  const requestDelete = useCallback((task: Task) => setState({ type: 'delete', task }), []);

  const value = useMemo(() => ({ openCreate, openEdit, openDetails, requestDelete }), [openCreate, openEdit, openDetails, requestDelete]);

  const liveDetails = state.type === 'details' ? (tasks.find((t) => t.id === state.taskId) ?? null) : null;
  const detailsTask = useLastDefined(liveDetails);
  const deleteTarget = useLastDefined(state.type === 'delete' ? state.task : null);
  const isEdit = state.type === 'edit';

  const handleSubmit = (input: TaskInput): boolean => {
    const ok = state.type === 'edit' ? updateTask(state.task.id, input) : !!createTask(input);
    if (ok) close();
    return ok;
  };

  const formKey = state.type === 'edit' ? `edit-${state.task.id}` : `create-${JSON.stringify(state.type === 'create' ? (state.defaults ?? {}) : {})}`;
  const initial: Partial<TaskInput> | undefined = state.type === 'edit' ? state.task : state.type === 'create' ? state.defaults : undefined;

  return (
    <TaskDialogsContext.Provider value={value}>
      {children}

      <Modal
        open={state.type === 'create' || isEdit}
        onClose={close}
        title={isEdit ? 'Edit task' : 'Add new task'}
        description={isEdit ? 'Update the details of this task.' : 'Capture a task and stay on top of your day.'}
        size="lg"
      >
        <TaskForm
          key={formKey}
          categories={categories}
          initial={initial}
          submitLabel={isEdit ? 'Save changes' : 'Create task'}
          onSubmit={handleSubmit}
          onCancel={close}
        />
      </Modal>

      <TaskDetailsModal
        task={detailsTask}
        category={detailsTask?.categoryId ? (categoryMap.get(detailsTask.categoryId) ?? null) : null}
        open={state.type === 'details' && !!liveDetails}
        onClose={close}
        onEdit={openEdit}
        onDelete={requestDelete}
        onToggleComplete={(task) => void toggleComplete(task)}
      />

      <ConfirmationDialog
        open={state.type === 'delete'}
        onClose={close}
        onConfirm={() => {
          if (deleteTarget) deleteTask(deleteTarget.id);
        }}
        title="Delete task?"
        confirmLabel="Delete task"
        message={
          <>
            <span className="font-semibold text-slate-900 dark:text-white">“{deleteTarget?.title}”</span> will be deleted. You can undo this
            from the notification that appears.
          </>
        }
      />
    </TaskDialogsContext.Provider>
  );
}

export function useTaskDialogs(): TaskDialogsContextValue {
  const context = useContext(TaskDialogsContext);
  if (!context) throw new Error('useTaskDialogs must be used inside <TaskDialogsProvider>');
  return context;
}
