'use client';

import { useEffect } from 'react';
import { useTheme } from '@/hooks/useTheme';

/**
 * Keeps <html class="dark"> in sync with the saved theme and the OS setting.
 * The inline script in the root layout sets the first value before paint.
 */
export function ThemeController() {
  const { resolvedTheme, mounted } = useTheme();

  useEffect(() => {
    if (!mounted) return; // keep the inline script's choice until Local Storage is read
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme, mounted]);

  return null;
}
