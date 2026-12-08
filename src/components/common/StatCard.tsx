'use client';

import type { LucideIcon } from 'lucide-react';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { GradientCard, type GradientName } from './GradientCard';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  /** Large faded icon on the right. */
  watermark: LucideIcon;
  gradient: GradientName;
  trend?: { direction: 'up' | 'down' | 'flat'; text: string };
  delay?: number;
}

/** Dashboard gradient statistic card (matches the reference design). */
export function StatCard({ title, value, icon: Icon, watermark: Watermark, gradient, trend, delay }: StatCardProps) {
  const TrendIcon = trend?.direction === 'up' ? ArrowUp : trend?.direction === 'down' ? ArrowDown : Minus;

  return (
    <GradientCard gradient={gradient} delay={delay} className="min-h-[136px]">
      <Watermark className="pointer-events-none absolute top-1/2 right-5 h-16 w-16 -translate-y-1/2 text-white/20" strokeWidth={1.5} aria-hidden />
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30 backdrop-blur">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="text-sm font-semibold text-white/90">{title}</p>
          <p className="mt-0.5 text-4xl font-bold tracking-tight tabular-nums">
            <AnimatedNumber value={value} />
          </p>
        </div>
      </div>
      {trend && (
        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-white/85">
          <TrendIcon className="h-3.5 w-3.5" aria-hidden />
          {trend.text}
        </p>
      )}
    </GradientCard>
  );
}
