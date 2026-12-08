'use client';

import { useCallback, useMemo } from 'react';
import { useToast } from '@/components/common/ToastNotification';
import * as repo from '@/lib/storage/repository';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { sanitizeCategories } from '@/lib/storage/validators';
import type { Category, CategoryInput } from '@/types';
import { useLocalStorage } from './useLocalStorage';

/** Category data from Local Storage + CRUD actions. */
export function useCategories() {
  const [categories, , hydrated] = useLocalStorage(STORAGE_KEYS.categories, repo.EMPTY_CATEGORIES, sanitizeCategories);
  const toast = useToast();

  const categoryMap = useMemo(() => new Map<string, Category>(categories.map((c) => [c.id, c])), [categories]);
  const categoryNames = useMemo(() => new Map<string, string>(categories.map((c) => [c.id, c.name])), [categories]);

  const createCategory = useCallback(
    (input: CategoryInput): Category | null => {
      try {
        const category = repo.createCategory(input);
        toast.success('Category created', category.name);
        return category;
      } catch (error) {
        toast.error('Could not create category', repo.errorMessage(error));
        return null;
      }
    },
    [toast],
  );

  const updateCategory = useCallback(
    (id: string, input: CategoryInput): boolean => {
      try {
        const category = repo.updateCategory(id, input);
        toast.success('Category updated', category.name);
        return true;
      } catch (error) {
        toast.error('Could not update category', repo.errorMessage(error));
        return false;
      }
    },
    [toast],
  );

  const deleteCategory = useCallback(
    (id: string, reassignTo?: string | null): boolean => {
      const name = categoryMap.get(id)?.name;
      try {
        repo.deleteCategory(id, reassignTo);
        toast.success('Category deleted', name);
        return true;
      } catch (error) {
        toast.error('Could not delete category', repo.errorMessage(error));
        return false;
      }
    },
    [categoryMap, toast],
  );

  const restoreDefaults = useCallback(() => {
    try {
      const added = repo.restoreDefaultCategories();
      if (added) toast.success(`${added} default ${added === 1 ? 'category' : 'categories'} restored`);
      else toast.info('All default categories already exist');
    } catch (error) {
      toast.error('Could not restore categories', repo.errorMessage(error));
    }
  }, [toast]);

  return { categories, categoryMap, categoryNames, loading: !hydrated, createCategory, updateCategory, deleteCategory, restoreDefaults };
}

export type CategoriesApi = ReturnType<typeof useCategories>;
