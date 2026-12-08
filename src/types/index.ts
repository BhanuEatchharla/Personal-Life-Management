export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface Task {
  id: string;
  title: string;
  description: string;
  categoryId: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  /** yyyy-MM-dd */
  startDate: string | null;
  /** yyyy-MM-dd */
  dueDate: string | null;
  /** ISO timestamp, set automatically when a task is completed. */
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Pick<Task, 'title' | 'description' | 'categoryId' | 'priority' | 'status' | 'startDate' | 'dueDate'>;

export interface Category {
  id: string;
  name: string;
  /** Hex colour, e.g. #6366F1 */
  color: string;
  /** Key of CATEGORY_ICONS */
  icon: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export type CategoryInput = Pick<Category, 'name' | 'color' | 'icon' | 'description'>;

export interface CategoryStats {
  total: number;
  completed: number;
  pending: number;
  percent: number;
}

export interface NotificationPreferences {
  /** Remind about tasks due in the next few days. */
  taskReminders: boolean;
  /** Alert for tasks due today. */
  dueDateAlerts: boolean;
  /** Alert for overdue tasks. */
  overdueAlerts: boolean;
  /** Show a summary once per day. */
  dailySummary: boolean;
}

export interface UserPreferences {
  displayName: string;
  /** Optional, shown in the header only – never sent anywhere. */
  email: string;
  /** "preset:<id>", a data: URL, or "" for initials. */
  avatar: string;
  theme: ThemePreference;
  notificationsEnabled: boolean;
  notifications: NotificationPreferences;
  memberSince: string;
}

export interface AppData {
  app: 'taskflow';
  version: 1;
  exportedAt: string;
  tasks: Task[];
  categories: Category[];
  preferences: UserPreferences;
}

export type TaskSort = 'created_desc' | 'created_asc' | 'due_asc' | 'due_desc' | 'priority_desc' | 'priority_asc' | 'title_asc';

export interface TaskFilters {
  search: string;
  /** 'all' | 'none' | category id */
  category: string;
  priority: TaskPriority | 'all';
  status: TaskStatus | 'all' | 'overdue';
  sort: TaskSort;
}

export type ViewMode = 'list' | 'grid';
export type CalendarView = 'month' | 'week' | 'day';
