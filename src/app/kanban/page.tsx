import type { Metadata } from 'next';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';

export const metadata: Metadata = {
  title: 'Kanban Board',
  description: 'Drag and drop tasks between To Do, In Progress and Completed.',
  openGraph: { title: 'Kanban Board · TaskFlow' },
};

export default function KanbanPage() {
  return <KanbanBoard />;
}
