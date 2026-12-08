'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/constants';
import { cn } from '@/utils/cn';

const SHORT: Record<string, string> = { 'My Tasks': 'Tasks', 'Kanban Board': 'Kanban' };

/** Bottom navigation bar for phones and tablets (< lg). */
export function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="sidebar-bg fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(11,15,44,0.25)] lg:hidden">
      <ul className="mx-auto grid max-w-2xl grid-cols-6 px-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-16 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors sm:text-xs',
                  active ? 'text-white' : 'text-white/60 hover:text-white',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-active"
                    className="absolute inset-x-1.5 inset-y-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
                <Icon className="relative h-5 w-5" aria-hidden />
                <span className="relative truncate">{SHORT[label] ?? label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
