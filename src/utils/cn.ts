/** Joins truthy class names. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/** Shared white card surface (soft border + shadow, deep navy in dark mode). */
export const SURFACE =
  'rounded-2xl border border-slate-200/70 bg-white shadow-[0_1px_3px_rgba(17,24,64,0.04),0_10px_30px_-16px_rgba(17,24,64,0.12)] dark:border-white/[0.06] dark:bg-navy-900 dark:shadow-none';

/** Shared input style. */
export const INPUT =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60 dark:border-white/10 dark:bg-navy-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400';

/** Soft icon tile used in page headers and cards. */
export const ICON_TILE =
  'flex shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/20';
