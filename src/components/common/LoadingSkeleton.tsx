import { cn, SURFACE } from '@/utils/cn';

type SkeletonVariant = 'stat' | 'card' | 'list' | 'kanban' | 'calendar' | 'chart';

interface LoadingSkeletonProps {
  variant?: SkeletonVariant;
  count?: number;
  className?: string;
}

export function Bone({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-slate-200/70 dark:bg-white/[0.06]', className)} />;
}

function Item({ variant }: { variant: SkeletonVariant }) {
  switch (variant) {
    case 'stat':
      return <Bone className="h-[124px] rounded-2xl" />;
    case 'chart':
      return (
        <div className={cn(SURFACE, 'p-6')}>
          <Bone className="h-4 w-40" />
          <Bone className="mt-2 h-3 w-56" />
          <Bone className="mt-6 h-56 w-full rounded-xl" />
        </div>
      );
    case 'list':
      return (
        <div className={cn(SURFACE, 'flex items-center gap-4 p-4')}>
          <Bone className="h-5 w-5 rounded-full" />
          <div className="flex-1 space-y-2">
            <Bone className="h-4 w-2/3" />
            <Bone className="h-3 w-1/3" />
          </div>
          <Bone className="hidden h-6 w-16 rounded-full sm:block" />
        </div>
      );
    case 'kanban':
      return (
        <div className="space-y-3 rounded-2xl bg-slate-100/70 p-3 dark:bg-white/[0.02]">
          <Bone className="h-5 w-28" />
          {[0, 1, 2].map((i) => (
            <Bone key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      );
    case 'calendar':
      return (
        <div className={cn(SURFACE, 'p-5')}>
          <Bone className="mb-5 h-6 w-44" />
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 35 }, (_, i) => (
              <Bone key={i} className="h-16 rounded-xl sm:h-24" />
            ))}
          </div>
        </div>
      );
    case 'card':
    default:
      return (
        <div className={cn(SURFACE, 'space-y-3 p-5')}>
          <Bone className="h-4 w-3/4" />
          <Bone className="h-3 w-full" />
          <Bone className="h-3 w-5/6" />
          <div className="flex gap-2 pt-2">
            <Bone className="h-6 w-16 rounded-full" />
            <Bone className="h-6 w-20 rounded-full" />
          </div>
        </div>
      );
  }
}

/** Placeholder shown while Supabase data loads. */
export function LoadingSkeleton({ variant = 'card', count = 1, className }: LoadingSkeletonProps) {
  return (
    <div className={className} aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: count }, (_, index) => (
        <Item key={index} variant={variant} />
      ))}
    </div>
  );
}
