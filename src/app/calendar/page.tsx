import type { Metadata } from 'next';
import { CalendarView } from '@/components/calendar/CalendarView';

export const metadata: Metadata = {
  title: 'Calendar',
  description: 'Month, week and day views of your task due dates, colour-coded by priority.',
  openGraph: { title: 'Calendar · TaskFlow' },
};

export default function CalendarPage() {
  return <CalendarView />;
}
