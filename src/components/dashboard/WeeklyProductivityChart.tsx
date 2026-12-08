'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { WeeklyPoint } from '@/hooks/useDashboardStats';
import { useTheme } from '@/hooks/useTheme';

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipEntry[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-xl dark:border-white/10 dark:bg-navy-800">
      <p className="mb-1 font-semibold text-slate-900 dark:text-white">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden />
          {entry.name}: <span className="font-semibold tabular-nums">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

/** Grouped bar chart: tasks created vs completed over the last 7 days (lazy-loaded). */
export default function WeeklyProductivityChart({ data }: { data: WeeklyPoint[] }) {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  const axis = dark ? '#64748b' : '#64748b';
  const grid = dark ? 'rgba(255,255,255,0.06)' : '#eceef6';
  const summary = data.map((d) => `${d.day}: ${d.created} created, ${d.completed} completed`).join('; ');

  return (
    <div className="h-[240px] w-full" role="img" aria-label={`Weekly productivity. ${summary}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -24, bottom: 0 }} barGap={4} barCategoryGap="22%">
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: axis, fontSize: 12 }} dy={8} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: axis, fontSize: 12 }} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: dark ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.06)' }} />
          <Bar dataKey="created" name="Tasks Created" fill="#6d4aff" radius={[6, 6, 0, 0]} maxBarSize={22} animationDuration={900} />
          <Bar dataKey="completed" name="Tasks Completed" fill={dark ? '#8b7cf6' : '#c4b8ff'} radius={[6, 6, 0, 0]} maxBarSize={22} animationDuration={900} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
