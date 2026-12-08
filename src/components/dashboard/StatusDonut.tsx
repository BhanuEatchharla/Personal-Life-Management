'use client';

import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { useTheme } from '@/hooks/useTheme';

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

/** Donut chart with the total in the middle (lazy-loaded). */
export default function StatusDonut({ slices, total }: { slices: DonutSlice[]; total: number }) {
  const { resolvedTheme } = useTheme();
  const data = total ? slices.filter((s) => s.value > 0) : [{ label: 'Empty', value: 1, color: resolvedTheme === 'dark' ? '#1f2858' : '#e2e8f0' }];

  return (
    <div
      className="relative h-[170px] w-[170px] shrink-0"
      role="img"
      aria-label={`Task status: ${slices.map((s) => `${s.label} ${s.value}`).join(', ')} of ${total}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            innerRadius={56}
            outerRadius={82}
            paddingAngle={total ? 2 : 0}
            cornerRadius={4}
            startAngle={90}
            endAngle={-270}
            stroke="none"
            animationDuration={900}
          >
            {data.map((slice) => (
              <Cell key={slice.label} fill={slice.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-slate-900 tabular-nums dark:text-white">{total}</span>
        <span className="text-sm text-slate-500 dark:text-slate-400">Tasks</span>
      </div>
    </div>
  );
}
