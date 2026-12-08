import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 via-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-600/40',
        className,
      )}
      aria-hidden
    >
      <Check className="h-6 w-6" strokeWidth={3} />
    </span>
  );
}

interface LogoProps {
  showText?: boolean;
  showTagline?: boolean;
  /** "light" = white text for the navy sidebar */
  tone?: 'light' | 'auto';
  className?: string;
}

export function Logo({ showText = true, showTagline = false, tone = 'auto', className }: LogoProps) {
  return (
    <span className={cn('flex items-center gap-3', className)}>
      {/* <LogoMark /> */}
      {showText && (
        <span className="min-w-0">
          <span className={cn('block text-[22px] leading-tight font-bold tracking-tight', tone === 'light' ? 'text-white' : 'text-slate-900 dark:text-white')}>
            Task<span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Flow</span>
          </span>
          {showTagline && (
            <span className={cn('block truncate text-xs', tone === 'light' ? 'text-white/60' : 'text-slate-500 dark:text-slate-400')}>
              Personal Task Management
            </span>
          )}
        </span>
      )}
    </span>
  );
}
