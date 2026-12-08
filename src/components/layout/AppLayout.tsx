'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useToast } from '@/components/common/ToastNotification';
import { TaskDialogsProvider } from '@/components/tasks/TaskDialogsProvider';
import { usePreferences } from '@/hooks/usePreferences';
import { useTasks } from '@/hooks/useTasks';
import { useUiPreferences } from '@/hooks/useUiPreferences';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { readRaw, writeRaw } from '@/lib/storage/localStorage';
import { isTaskDueToday, isTaskOverdue, todayKey } from '@/utils/date';
import { Header } from './Header';
import { MobileNavigation } from './MobileNavigation';
import { SearchPalette } from './SearchPalette';
import { Sidebar } from './Sidebar';

/** Shows the "daily summary" toast once per day when enabled in Settings. */
function DailySummary() {
  const { tasks, loading } = useTasks();
  const { preferences, hydrated } = usePreferences();
  const toast = useToast();

  useEffect(() => {
    if (loading || !hydrated) return;
    if (!preferences.notificationsEnabled || !preferences.notifications.dailySummary) return;
    const today = todayKey();
    if (readRaw(STORAGE_KEYS.lastSummary) === JSON.stringify(today)) return;
    try {
      writeRaw(STORAGE_KEYS.lastSummary, JSON.stringify(today));
    } catch {
      return;
    }
    const due = tasks.filter(isTaskDueToday).length;
    const overdue = tasks.filter(isTaskOverdue).length;
    const active = tasks.filter((t) => t.status === 'in_progress').length;
    toast.info('Your daily summary', `${due} due today · ${overdue} overdue · ${active} in progress`);
  }, [loading, hydrated, preferences, tasks, toast]);

  return null;
}

/** Shell for every screen: navy sidebar, header, content area and mobile navigation. */
export function AppLayout({ children }: { children: ReactNode }) {
  const [ui, setUi] = useUiPreferences();
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // Ctrl/⌘ + K opens global search
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <TaskDialogsProvider>
      <div className="relative flex min-h-dvh">
        <a
          href="#main-content"
          className="sr-only z-[100] rounded-lg bg-indigo-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>

        <Sidebar collapsed={ui.sidebarCollapsed} onToggle={() => setUi({ sidebarCollapsed: !ui.sidebarCollapsed })} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header onOpenSearch={() => setSearchOpen(true)} />
          <main id="main-content" className="relative flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-10">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(60%_80%_at_85%_0%,rgba(139,92,246,0.10),transparent)] dark:bg-[radial-gradient(60%_80%_at_85%_0%,rgba(139,92,246,0.16),transparent)]"
              aria-hidden
            />
            <div className="mx-auto w-full max-w-[1480px]">{children}</div>
          </main>
        </div>

        <MobileNavigation />
      </div>
      <SearchPalette open={searchOpen} onClose={closeSearch} />
      <DailySummary />
    </TaskDialogsProvider>
  );
}
