'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { updatePreferences } from '@/lib/storage/repository';
import type { ThemePreference } from '@/types';
import { usePreferences } from './usePreferences';

const QUERY = '(prefers-color-scheme: dark)';

function subscribeSystem(listener: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

/** Whether the OS prefers a dark theme (false on the server). */
export function useSystemDark(): boolean {
  return useSyncExternalStore(
    subscribeSystem,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/** Theme preference (persisted in Local Storage) and the theme actually shown. */
export function useTheme() {
  const { preferences, hydrated } = usePreferences();
  const systemDark = useSystemDark();
  const theme = preferences.theme;
  const resolvedTheme: 'light' | 'dark' = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  const setTheme = useCallback((next: ThemePreference) => {
    const root = document.documentElement;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('theme-transition');
      window.setTimeout(() => root.classList.remove('theme-transition'), 350);
    }
    try {
      updatePreferences({ theme: next });
    } catch {
      /* storage blocked – theme still applies for this session via ThemeController */
    }
  }, []);

  return { theme, resolvedTheme, setTheme, mounted: hydrated };
}
