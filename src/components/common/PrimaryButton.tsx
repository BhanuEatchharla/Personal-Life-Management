'use client';

import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2, type LucideIcon } from 'lucide-react';
import { forwardRef, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface PrimaryButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: ReactNode;
  icon?: LucideIcon;
  loading?: boolean;
  size?: ButtonSize;
  tone?: 'brand' | 'danger' | 'success';
  fullWidth?: boolean;
}

export const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

const TONES = {
  brand: 'from-indigo-500 via-indigo-600 to-violet-600 shadow-indigo-500/30 hover:shadow-indigo-500/40',
  danger: 'from-rose-500 to-pink-600 shadow-rose-500/30 hover:shadow-rose-500/40',
  success: 'from-emerald-500 to-teal-600 shadow-emerald-500/30 hover:shadow-emerald-500/40',
};

/** Gradient call-to-action button. */
export const PrimaryButton = forwardRef<HTMLButtonElement, PrimaryButtonProps>(function PrimaryButton(
  { children, icon: Icon, loading = false, size = 'md', tone = 'brand', fullWidth, className, disabled, type = 'button', ...props },
  ref,
) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      whileHover={isDisabled ? undefined : { y: -1 }}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-r font-semibold whitespace-nowrap text-white shadow-lg transition-shadow disabled:cursor-not-allowed disabled:opacity-60',
        BUTTON_SIZES[size],
        TONES[tone],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        Icon && <Icon className="h-4 w-4" aria-hidden />
      )}
      {children}
    </motion.button>
  );
});
