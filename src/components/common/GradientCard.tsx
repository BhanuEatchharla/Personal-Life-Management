'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export const GRADIENTS = {
  indigo: 'from-indigo-500 via-violet-500 to-violet-600 shadow-violet-500/25',
  emerald: 'from-emerald-500 to-teal-500 shadow-emerald-500/25',
  blue: 'from-blue-500 to-cyan-400 shadow-sky-500/25',
  rose: 'from-rose-500 to-pink-500 shadow-rose-500/25',
  purple: 'from-purple-500 to-pink-500 shadow-purple-500/25',
} as const;

export type GradientName = keyof typeof GRADIENTS;

interface GradientCardProps {
  gradient?: GradientName;
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Card with a premium gradient background and soft glow highlights. */
export function GradientCard({ gradient = 'indigo', children, className, delay = 0 }: GradientCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={cn('relative isolate overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-xl', GRADIENTS[gradient], className)}
    >
      <span className="pointer-events-none absolute -top-12 -right-10 -z-10 h-36 w-36 rounded-full bg-white/15 blur-2xl" aria-hidden />
      <span className="pointer-events-none absolute -bottom-16 left-6 -z-10 h-32 w-32 rounded-full bg-black/10 blur-2xl" aria-hidden />
      {children}
    </motion.div>
  );
}
