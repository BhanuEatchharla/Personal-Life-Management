import { Compass } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-violet-500/30">
        <Compass className="h-8 w-8" aria-hidden />
      </span>
      <p className="mt-6 text-sm font-semibold text-indigo-600 dark:text-indigo-300">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Page not found</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">The page you’re looking for doesn’t exist or was moved.</p>
      <Link href="/dashboard" className="mt-8 inline-flex h-11 items-center rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 text-sm font-semibold text-white shadow-lg shadow-violet-500/30">
        Back to dashboard
      </Link>
    </div>
  );
}
