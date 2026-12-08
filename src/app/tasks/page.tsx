import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { TasksView } from '@/components/tasks/TasksView';

export const metadata: Metadata = {
  title: 'My Tasks',
  description: 'Create, edit, search, filter and sort all of your tasks in list or grid view.',
  openGraph: { title: 'My Tasks · TaskFlow' },
};

export default function TasksPage() {
  return (
    <Suspense fallback={<LoadingSkeleton variant="list" count={6} className="space-y-3" />}>
      <TasksView />
    </Suspense>
  );
}
