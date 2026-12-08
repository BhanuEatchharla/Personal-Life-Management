'use client';

import { ChevronDown, Download, Moon, Plus, Search, Settings, Sun, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { useToast } from '@/components/common/ToastNotification';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useTaskDialogs } from '@/components/tasks/TaskDialogsProvider';
import { usePreferences } from '@/hooks/usePreferences';
import { useTheme } from '@/hooks/useTheme';
import { errorMessage, exportData } from '@/lib/storage/repository';
import { downloadJson } from '@/utils/download';
import { todayKey } from '@/utils/date';
import { LogoMark } from './Logo';
import { NotificationsMenu } from './NotificationsMenu';

/** Top bar: global search, notifications, theme switch and profile menu. */
export function Header({ onOpenSearch }: { onOpenSearch: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const { preferences, hydrated } = usePreferences();
  const { resolvedTheme, setTheme } = useTheme();
  const { openCreate } = useTaskDialogs();
  const [shortcut, setShortcut] = useState('Ctrl K');

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setShortcut('⌘ K');
  }, []);

  const exportNow = () => {
    try {
      downloadJson(exportData(), `taskflow-backup-${todayKey()}.json`);
      toast.success('Data exported', 'Your backup file has been downloaded.');
    } catch (error) {
      toast.error('Export failed', errorMessage(error));
    }
  };

  const name = hydrated ? preferences.displayName : ' ';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-white/[0.06] dark:bg-navy-950/80">
      <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 lg:h-[76px] lg:px-8">
        <Link href="/dashboard" className="rounded-xl lg:hidden" aria-label="TaskFlow dashboard">
          <LogoMark className="h-10 w-10" />
        </Link>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-left text-sm text-slate-400 shadow-sm transition-colors hover:border-slate-300 sm:max-w-md dark:border-white/10 dark:bg-navy-900 dark:hover:border-white/20"
          aria-label="Search tasks, categories and pages"
        >
          <Search className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden />
          <span className="flex-1 truncate">Search tasks, categories…</span>
          <kbd className="hidden rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-500 sm:inline dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
            {shortcut}
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <NotificationsMenu />
          <ThemeToggle className="hidden sm:flex" />
          <span className="mx-1 hidden h-8 w-px bg-slate-200 sm:block dark:bg-white/10" aria-hidden />
          <DropdownMenu
            label="Profile menu"
            triggerClassName="gap-3 rounded-xl p-1 pr-1 text-left hover:bg-slate-100 sm:pr-2 dark:hover:bg-white/[0.06]"
            trigger={
              <>
                <UserAvatar name={preferences.displayName} avatar={hydrated ? preferences.avatar : ''} size="md" />
                <span className="hidden min-w-0 md:block">
                  <span className="block max-w-[160px] truncate text-[15px] font-semibold text-slate-900 dark:text-white">{name}</span>
                  {hydrated && preferences.email && (
                    <span className="block max-w-[160px] truncate text-xs text-slate-500 dark:text-slate-400">{preferences.email}</span>
                  )}
                </span>
                <ChevronDown className="hidden h-4 w-4 text-slate-500 md:block" aria-hidden />
              </>
            }
            items={[
              { type: 'label', label: name },
              { label: 'Profile', icon: UserRound, onSelect: () => router.push('/settings#profile') },
              { label: 'Settings', icon: Settings, onSelect: () => router.push('/settings') },
              { label: 'Add task', icon: Plus, onSelect: () => openCreate() },
              {
                label: resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme',
                icon: resolvedTheme === 'dark' ? Sun : Moon,
                onSelect: () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'),
              },
              { type: 'separator' },
              { label: 'Export data', icon: Download, onSelect: exportNow },
            ]}
          />
        </div>
      </div>
    </header>
  );
}
