'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CornerDownLeft, Search, SearchX } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTaskDialogs } from '@/components/tasks/TaskDialogsProvider';
import { getCategoryIcon, NAV_ITEMS, PRIORITY_CONFIG } from '@/constants';
import { useCategories } from '@/hooks/useCategories';
import { useDebounce } from '@/hooks/useDebounce';
import { useTasks } from '@/hooks/useTasks';
import { cn } from '@/utils/cn';
import { formatRelativeDay } from '@/utils/date';

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface ResultItem {
  id: string;
  group: 'Pages' | 'Tasks' | 'Categories';
  label: string;
  hint?: string;
  icon: ReactNode;
  run: () => void;
}

/** Global search (Ctrl/⌘ + K) across pages, tasks and categories. */
export function SearchPalette({ open, onClose }: SearchPaletteProps) {
  const router = useRouter();
  const { tasks } = useTasks();
  const { categories, categoryMap } = useCategories();
  const { openDetails } = useTaskDialogs();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const debounced = useDebounce(query, 120);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  const results = useMemo<ResultItem[]>(() => {
    const q = debounced.trim().toLowerCase();
    const go = (fn: () => void) => () => {
      onClose();
      fn();
    };

    const pages = NAV_ITEMS.filter((n) => !q || n.label.toLowerCase().includes(q)).map<ResultItem>((n) => ({
      id: `page-${n.href}`,
      group: 'Pages',
      label: n.label,
      icon: <n.icon className="h-4 w-4" />,
      run: go(() => router.push(n.href)),
    }));

    const matchingTasks = (q
      ? tasks.filter((t) => `${t.title} ${t.description}`.toLowerCase().includes(q))
      : [...tasks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    ).slice(0, 6);

    const taskItems = matchingTasks.map<ResultItem>((t) => ({
      id: `task-${t.id}`,
      group: 'Tasks',
      label: t.title,
      hint: [t.categoryId ? categoryMap.get(t.categoryId)?.name : null, t.dueDate ? `Due ${formatRelativeDay(t.dueDate)}` : null].filter(Boolean).join(' · '),
      icon: <span className={cn('h-2.5 w-2.5 rounded-full', PRIORITY_CONFIG[t.priority].dot)} />,
      run: go(() => openDetails(t)),
    }));

    const categoryItems = categories
      .filter((c) => q && c.name.toLowerCase().includes(q))
      .slice(0, 4)
      .map<ResultItem>((c) => {
        const Icon = getCategoryIcon(c.icon);
        return {
          id: `cat-${c.id}`,
          group: 'Categories',
          label: c.name,
          hint: 'View tasks in this category',
          icon: <Icon className="h-4 w-4" style={{ color: c.color }} />,
          run: go(() => router.push(`/tasks?category=${c.id}`)),
        };
      });

    return [...taskItems, ...categoryItems, ...pages];
  }, [debounced, tasks, categories, categoryMap, router, openDetails, onClose]);

  useEffect(() => setActive(0), [debounced]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => Math.min(results.length - 1, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      results[active]?.run();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  if (!mounted) return null;

  let lastGroup = '';

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-navy-900"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 dark:border-white/[0.06]">
              <Search className="h-5 w-5 text-slate-400" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search tasks, categories or pages…"
                aria-label="Search"
                aria-controls="search-results"
                aria-activedescendant={results[active] ? `search-${results[active].id}` : undefined}
                className="h-14 flex-1 bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
              />
              <kbd className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 dark:border-white/10">Esc</kbd>
            </div>

            {results.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-12 text-center">
                <SearchX className="h-8 w-8 text-slate-300" aria-hidden />
                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">No results for “{debounced}”</p>
              </div>
            ) : (
              <ul id="search-results" ref={listRef} role="listbox" className="scrollbar-thin max-h-[52vh] overflow-y-auto p-2">
                {results.map((item, index) => {
                  const header = item.group !== lastGroup ? item.group : null;
                  lastGroup = item.group;
                  return (
                    <li key={item.id} role="presentation">
                      {header && (
                        <p className="px-3 pt-3 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                          {header === 'Tasks' && !debounced ? 'Recent tasks' : header}
                        </p>
                      )}
                      <button
                        type="button"
                        id={`search-${item.id}`}
                        role="option"
                        aria-selected={index === active}
                        data-index={index}
                        onMouseEnter={() => setActive(index)}
                        onClick={item.run}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                          index === active ? 'bg-indigo-50 dark:bg-indigo-500/15' : 'hover:bg-slate-50 dark:hover:bg-white/[0.04]',
                        )}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                          {item.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-slate-900 dark:text-white">{item.label}</span>
                          {item.hint && <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{item.hint}</span>}
                        </span>
                        {index === active ? (
                          <CornerDownLeft className="h-4 w-4 text-indigo-500" aria-hidden />
                        ) : (
                          <ArrowRight className="h-4 w-4 text-slate-300" aria-hidden />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
