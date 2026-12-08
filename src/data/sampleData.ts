import { addDays, format, setHours, setMinutes, startOfDay } from 'date-fns';
import { DEFAULT_CATEGORIES } from '@/constants';
import { createId } from '@/lib/storage/ids';
import type { Category, Task, TaskPriority, TaskStatus } from '@/types';

type CategoryName = (typeof DEFAULT_CATEGORIES)[number]['name'];

interface SampleTask {
  category: CategoryName;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  /** Day offsets relative to today; null = no date */
  start: number | null;
  due: number | null;
  created: number;
  completed?: number;
}

const SAMPLE_TASKS: SampleTask[] = [
  { category: 'Work', title: 'Complete project proposal', description: 'Finish the final draft and share it with the team.', priority: 'high', status: 'completed', start: -6, due: -4, created: -8, completed: -4 },
  { category: 'Work', title: 'Prepare for team meeting', description: 'Create agenda and update project progress.', priority: 'medium', status: 'in_progress', start: -2, due: 0, created: -3 },
  { category: 'Work', title: 'Plan Q1 marketing campaign', description: 'Define strategy, channels and budget for next quarter.', priority: 'high', status: 'todo', start: 1, due: 6, created: -1 },
  { category: 'Work', title: 'Build task management UI', description: 'Implement the Kanban board and task CRUD features.', priority: 'high', status: 'in_progress', start: -3, due: 3, created: -4 },
  { category: 'Work', title: 'Fix login authentication bug', description: 'Resolved session issue and updated error handling.', priority: 'high', status: 'completed', start: -5, due: -2, created: -6, completed: -2 },
  { category: 'Work', title: 'Client presentation', description: 'Present the redesign concepts to the client.', priority: 'high', status: 'todo', start: 2, due: 4, created: -2 },
  { category: 'Work', title: 'Submit monthly report', description: 'Compile the key metrics and send the monthly report.', priority: 'medium', status: 'todo', start: 0, due: 1, created: -1 },
  { category: 'Work', title: 'Sprint planning', description: 'Plan the next sprint backlog with the team.', priority: 'medium', status: 'completed', start: -1, due: -1, created: -5, completed: -1 },
  { category: 'Personal', title: 'Read 20 pages of a book', description: 'Continue reading “Atomic Habits”.', priority: 'low', status: 'completed', start: -3, due: -2, created: -4, completed: -3 },
  { category: 'Personal', title: 'Plan weekend trip', description: 'Finalize destination, budget and itinerary.', priority: 'medium', status: 'in_progress', start: -1, due: 5, created: -2 },
  { category: 'Personal', title: 'Family dinner', description: 'Book a table for Saturday evening.', priority: 'low', status: 'todo', start: null, due: 7, created: -1 },
  { category: 'Personal', title: 'Blogging draft', description: 'Write the first draft of the productivity blog post.', priority: 'medium', status: 'todo', start: 3, due: 9, created: 0 },
  { category: 'Personal', title: 'Monthly budget review', description: 'Analyze expenses and update the budget plan for next month.', priority: 'low', status: 'completed', start: -2, due: -1, created: -3, completed: 0 },
  { category: 'Learning', title: 'Learn Next.js 15 features', description: 'Go through the new App Router and best practices.', priority: 'medium', status: 'todo', start: 0, due: 5, created: -2 },
  { category: 'Learning', title: 'Start Next.js learning module', description: 'Complete the routing and data fetching section.', priority: 'medium', status: 'in_progress', start: -2, due: 8, created: -6 },
  { category: 'Learning', title: 'Online course assignment', description: 'Submit the week 3 assignment.', priority: 'medium', status: 'todo', start: 1, due: 12, created: -1 },
  { category: 'Learning', title: 'Read research paper', description: 'Summarise the key findings for the study group.', priority: 'low', status: 'completed', start: -4, due: -3, created: -7, completed: -5 },
  { category: 'Shopping', title: 'Buy groceries for the week', description: 'Milk, eggs, fruits, vegetables and other essentials.', priority: 'medium', status: 'todo', start: 0, due: 0, created: -1 },
  { category: 'Shopping', title: 'Order new headphones', description: 'Compare options and order before the sale ends.', priority: 'low', status: 'todo', start: null, due: 3, created: -3 },
  { category: 'Shopping', title: 'Birthday gift for Mom', description: 'Find something thoughtful and order it in time.', priority: 'high', status: 'completed', start: -6, due: -3, created: -8, completed: -6 },
  { category: 'Health', title: 'Renew gym membership', description: 'Renew the subscription before it expires.', priority: 'high', status: 'todo', start: -5, due: -2, created: -6 },
  { category: 'Health', title: 'Workout routine – Week 2', description: 'Follow the planned fitness routine and log progress.', priority: 'medium', status: 'in_progress', start: -1, due: 4, created: -2 },
  { category: 'Health', title: 'Doctor appointment', description: 'Annual health check-up at 10 AM.', priority: 'high', status: 'todo', start: null, due: 2, created: -4 },
  { category: 'Health', title: 'Morning yoga streak', description: 'Complete 7 days of morning yoga.', priority: 'low', status: 'completed', start: -7, due: -1, created: -9, completed: -1 },
  { category: 'Health', title: 'Drink 2L water daily', description: 'Track hydration for the whole week.', priority: 'low', status: 'todo', start: -1, due: -1, created: -3 },
];

/** Builds the default categories. */
export function createDefaultCategories(now = new Date()): Category[] {
  return DEFAULT_CATEGORIES.map((c, index) => {
    const ts = new Date(now.getTime() - (DEFAULT_CATEGORIES.length - index) * 60_000).toISOString();
    return { id: createId('cat'), ...c, createdAt: ts, updatedAt: ts };
  });
}

/** First-run sample data with dates relative to today, so every screen has something to show. */
export function createSampleData(now = new Date()): { categories: Category[]; tasks: Task[] } {
  const categories = createDefaultCategories(now);
  const byName = new Map(categories.map((c) => [c.name, c.id]));
  const today = startOfDay(now);
  const day = (offset: number | null) => (offset === null ? null : format(addDays(today, offset), 'yyyy-MM-dd'));
  const at = (offset: number, index: number) => setMinutes(setHours(addDays(today, offset), 9 + (index % 9)), (index * 7) % 60).toISOString();

  const tasks: Task[] = SAMPLE_TASKS.map((t, index) => {
    const createdAt = at(t.created, index);
    const completedAt = t.status === 'completed' ? at(t.completed ?? 0, index + 2) : null;
    return {
      id: createId('task'),
      title: t.title,
      description: t.description,
      categoryId: byName.get(t.category) ?? null,
      priority: t.priority,
      status: t.status,
      startDate: day(t.start),
      dueDate: day(t.due),
      completedAt,
      createdAt,
      updatedAt: completedAt ?? createdAt,
    };
  });

  return { categories, tasks: tasks.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) };
}
