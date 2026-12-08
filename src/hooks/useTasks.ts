'use client';

import { useCallback, useMemo } from 'react';
import { useToast } from '@/components/common/ToastNotification';
import { STATUS_CONFIG } from '@/constants';
import * as repo from '@/lib/storage/repository';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { sanitizeTasks } from '@/lib/storage/validators';
import type { Task, TaskInput, TaskStatus } from '@/types';
import { useLocalStorage } from './useLocalStorage';

interface Options {
  silent?: boolean;
  message?: string;
}

/**
 * Task data from Local Storage + CRUD actions with toast feedback.
 * Every component using this hook stays in sync automatically.
 */
export function useTasks() {
  const [tasks, , hydrated] = useLocalStorage(STORAGE_KEYS.tasks, repo.EMPTY_TASKS, sanitizeTasks);
  const toast = useToast();

  /** Runs a repository call, converting thrown errors into an error toast. */
  const run = useCallback(
    <R>(action: () => R, errorTitle: string): R | null => {
      try {
        return action();
      } catch (error) {
        toast.error(errorTitle, repo.errorMessage(error));
        return null;
      }
    },
    [toast],
  );

  const createTask = useCallback(
    (input: TaskInput, options?: Options): Task | null => {
      const task = run(() => repo.createTask(input), 'Could not create task');
      if (task && !options?.silent) toast.success(options?.message ?? 'Task created', task.title);
      return task;
    },
    [run, toast],
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<TaskInput>, options?: Options): boolean => {
      const task = run(() => repo.updateTask(id, patch), 'Could not update task');
      if (task && !options?.silent) toast.success(options?.message ?? 'Task updated', task.title);
      return !!task;
    },
    [run, toast],
  );

  const setStatus = useCallback(
    (task: Task, status: TaskStatus, options?: Options) => {
      if (task.status === status) return true;
      return updateTask(task.id, { status }, { message: `Moved to ${STATUS_CONFIG[status].label}`, ...options });
    },
    [updateTask],
  );

  const toggleComplete = useCallback(
    (task: Task) => {
      const completing = task.status !== 'completed';
      return updateTask(task.id, { status: completing ? 'completed' : 'todo' }, { message: completing ? 'Task completed 🎉' : 'Task reopened' });
    },
    [updateTask],
  );

  const deleteTask = useCallback(
    (id: string): boolean => {
      const removed = run(() => repo.deleteTask(id), 'Could not delete task');
      if (removed) {
        toast.success('Task deleted', removed.title, {
          label: 'Undo',
          onClick: () => run(() => repo.restoreTasks([removed]), 'Could not restore task'),
        });
      }
      return !!removed;
    },
    [run, toast],
  );

  const deleteTasks = useCallback(
    (ids: string[]): boolean => {
      const removed = run(() => repo.deleteTasks(ids), 'Could not delete tasks');
      if (removed?.length) {
        toast.success(`${removed.length} ${removed.length === 1 ? 'task' : 'tasks'} deleted`, undefined, {
          label: 'Undo',
          onClick: () => run(() => repo.restoreTasks(removed), 'Could not restore tasks'),
        });
      }
      return !!removed;
    },
    [run, toast],
  );

  const setStatusMany = useCallback(
    (ids: string[], status: TaskStatus): boolean => {
      const count = run(() => repo.updateTasks(ids, { status }), 'Could not update tasks');
      if (count) toast.success(`${count} ${count === 1 ? 'task' : 'tasks'} moved to ${STATUS_CONFIG[status].label}`);
      return !!count;
    },
    [run, toast],
  );

  return useMemo(
    () => ({
      tasks,
      loading: !hydrated,
      createTask,
      updateTask,
      setStatus,
      toggleComplete,
      deleteTask,
      deleteTasks,
      setStatusMany,
    }),
    [tasks, hydrated, createTask, updateTask, setStatus, toggleComplete, deleteTask, deleteTasks, setStatusMany],
  );
}

export type TasksApi = ReturnType<typeof useTasks>;
