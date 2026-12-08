import type { Metadata } from 'next';
import { DashboardView } from '@/components/dashboard/DashboardView';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your task overview: totals, completion rate, weekly productivity, recent tasks and upcoming deadlines.',
  openGraph: { title: 'Dashboard · TaskFlow' },
};

export default function DashboardPage() {
  return <DashboardView />;
}
