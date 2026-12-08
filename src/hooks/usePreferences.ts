'use client';

import { useCallback } from 'react';
import { useToast } from '@/components/common/ToastNotification';
import { DEFAULT_PREFERENCES } from '@/constants';
import * as repo from '@/lib/storage/repository';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { sanitizePreferences } from '@/lib/storage/validators';
import type { UserPreferences } from '@/types';
import { useLocalStorage } from './useLocalStorage';

/** User preferences (display name, avatar, theme, notifications) stored in Local Storage. */
export function usePreferences() {
  const [preferences, , hydrated] = useLocalStorage(STORAGE_KEYS.preferences, DEFAULT_PREFERENCES, sanitizePreferences);
  const toast = useToast();

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>, options?: { silent?: boolean; message?: string }): boolean => {
      try {
        repo.updatePreferences(patch);
        if (!options?.silent) toast.success(options?.message ?? 'Preferences saved');
        return true;
      } catch (error) {
        toast.error('Could not save preferences', repo.errorMessage(error));
        return false;
      }
    },
    [toast],
  );

  return { preferences, hydrated, updatePreferences };
}
