'use client';

import { useCallback } from 'react';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import type { CalendarView, ViewMode } from '@/types';
import { useLocalStorage } from './useLocalStorage';

export interface UiPreferences {
  sidebarCollapsed: boolean;
  taskView: ViewMode;
  categoryView: ViewMode;
  calendarView: CalendarView;
}

const DEFAULT_UI: UiPreferences = { sidebarCollapsed: false, taskView: 'list', categoryView: 'grid', calendarView: 'month' };

function sanitizeUi(value: unknown): UiPreferences | null {
  if (typeof value !== 'object' || value === null) return null;
  const v = value as Record<string, unknown>;
  const view = (x: unknown, d: ViewMode): ViewMode => (x === 'list' || x === 'grid' ? x : d);
  return {
    sidebarCollapsed: typeof v.sidebarCollapsed === 'boolean' ? v.sidebarCollapsed : false,
    taskView: view(v.taskView, 'list'),
    categoryView: view(v.categoryView, 'grid'),
    calendarView: v.calendarView === 'week' || v.calendarView === 'day' ? v.calendarView : 'month',
  };
}

/** Small UI choices remembered between visits (sidebar state, list/grid views…). */
export function useUiPreferences() {
  const [ui, setUi] = useLocalStorage(STORAGE_KEYS.ui, DEFAULT_UI, sanitizeUi);

  const update = useCallback(
    (patch: Partial<UiPreferences>) => {
      try {
        setUi((previous) => ({ ...previous, ...patch }));
      } catch {
        /* UI preferences are optional – ignore storage failures */
      }
    },
    [setUi],
  );

  return [ui, update] as const;
}
