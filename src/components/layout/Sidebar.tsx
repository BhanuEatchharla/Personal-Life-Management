'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, Plus, Rocket } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { useTaskDialogs } from '@/components/tasks/TaskDialogsProvider';
import { NAV_ITEMS } from '@/constants';
import { useTasks } from '@/hooks/useTasks';
import { cn } from '@/utils/cn';
import { Logo } from './Logo';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const fade = {
  initial: { opacity: 0, x: -6 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -6 },
  transition: { duration: 0.15 },
};

function OverviewRing({ percent }: { percent: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[76px] w-[76px] shrink-0">
      <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90" aria-hidden>
        <defs>
          <linearGradient id="sidebar-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="55%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
        <motion.circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke="url(#sidebar-ring)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (percent / 100) * c }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-base font-bold text-white">{percent}%</span>
    </div>
  );
}

/** Navy sidebar: navigation, live task overview and a quick-add card (collapsible on desktop). */
export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { tasks, loading } = useTasks();
  const { openCreate } = useTaskDialogs();

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    return { total, completed, pending: total - completed, percent: total ? Math.round((completed / total) * 100) : 0 };
  }, [tasks]);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 92 : 280 }}
      transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      className="sidebar-bg sticky top-0 hidden h-dvh shrink-0 flex-col text-white lg:flex"
      aria-label="Sidebar"
    >
      <div className={cn('flex h-[88px] items-center justify-between gap-2 px-5', collapsed && 'flex-col justify-center gap-3 px-0 pt-4')}>
        <Link href="/dashboard" aria-label="TaskFlow dashboard" className="rounded-xl">
          <Logo showText={!collapsed} showTagline tone="light" />
        </Link>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
        >
          <motion.span animate={{ rotate: collapsed ? 180 : 0 }} className="flex">
            <ChevronLeft className="h-4 w-4" />
          </motion.span>
        </button>
      </div>

      <nav aria-label="Main navigation" className={cn('px-4 pt-4', collapsed && 'px-3')}>
        <ul className="space-y-1.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            const badge = href === '/tasks' && !loading && stats.pending > 0 ? stats.pending : null;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  title={collapsed ? label : undefined}
                  className={cn(
                    'group relative flex h-12 items-center gap-3.5 rounded-xl px-4 text-[15px] font-medium transition-colors',
                    collapsed && 'justify-center px-0',
                    active ? 'text-white' : 'text-white/75 hover:bg-white/[0.06] hover:text-white',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 shadow-lg shadow-violet-900/50"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                  <Icon className="relative h-5 w-5 shrink-0 transition-transform group-hover:scale-110" aria-hidden />
                  <AnimatePresence initial={false}>
                    {!collapsed && (
                      <motion.span {...fade} className="relative flex-1 truncate">
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {badge !== null && !collapsed && (
                    <span className="relative rounded-md bg-white/15 px-2 py-0.5 text-xs font-semibold tabular-nums">{badge}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="scrollbar-none mt-auto flex flex-col gap-4 overflow-y-auto p-4">
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div key="cards" {...fade} className="space-y-4">
              <div className="border-t border-white/10" />
              <section aria-label="Task overview" className="rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/10">
                <h2 className="mb-3 text-sm font-semibold text-white">Task Overview</h2>
                <div className="flex items-center gap-4">
                  <OverviewRing percent={loading ? 0 : stats.percent} />
                  <ul className="space-y-1.5 text-sm">
                    {[
                      { label: 'Total Tasks', value: stats.total, dot: 'bg-violet-400' },
                      { label: 'Completed', value: stats.completed, dot: 'bg-emerald-400' },
                      { label: 'Pending', value: stats.pending, dot: 'bg-amber-400' },
                    ].map((row) => (
                      <li key={row.label} className="flex items-center gap-2">
                        <span className={cn('h-2 w-2 rounded-full', row.dot)} aria-hidden />
                        <span className="w-6 font-bold tabular-nums">{loading ? '–' : row.value}</span>
                        <span className="text-white/70">{row.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-indigo-800 p-5 shadow-xl shadow-indigo-950/50 ring-1 ring-white/10">
                <svg className="absolute right-0 bottom-0 left-0 h-16 w-full text-fuchsia-400/30" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden>
                  <path d="M0 40 C 60 10, 120 70, 240 20 L240 60 L0 60 Z" fill="currentColor" />
                  <path d="M0 50 C 80 25, 150 70, 240 35 L240 60 L0 60 Z" fill="currentColor" opacity="0.6" />
                </svg>
                <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                  <Rocket className="h-5 w-5" aria-hidden />
                </span>
                <h2 className="relative mt-3 text-lg font-bold">Stay Productive!</h2>
                <p className="relative mt-1 text-sm text-white/75">Organize, track and complete your tasks with TaskFlow.</p>
                <button
                  type="button"
                  onClick={() => openCreate()}
                  className="relative mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-white/90 text-sm font-semibold text-violet-700 shadow transition-colors hover:bg-white"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  Add New Task
                </button>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
        {collapsed && (
          <button
            type="button"
            onClick={() => openCreate()}
            aria-label="Add new task"
            title="Add new task"
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-violet-900/50"
          >
            <Plus className="h-5 w-5" />
          </button>
        )}
      </div>
    </motion.aside>
  );
}
