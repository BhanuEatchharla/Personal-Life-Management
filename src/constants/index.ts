import {
  BookOpen,
  Briefcase,
  CalendarDays,
  Car,
  ChevronsDown,
  ChevronsUp,
  Code2,
  Coffee,
  Dumbbell,
  Equal,
  FolderKanban,
  GraduationCap,
  Heart,
  Home,
  LayoutDashboard,
  ListChecks,
  Music,
  Palette,
  PiggyBank,
  Plane,
  Settings,
  ShoppingCart,
  Sparkles,
  Tags,
  User,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import type { NotificationPreferences, TaskPriority, TaskSort, TaskStatus, UserPreferences } from '@/types';

export const APP_NAME = 'TaskFlow';
export const APP_TAGLINE = 'Personal Task Management';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tasks', label: 'My Tasks', icon: ListChecks },
  { href: '/kanban', label: 'Kanban Board', icon: FolderKanban },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/categories', label: 'Categories', icon: Tags },
  { href: '/settings', label: 'Settings', icon: Settings },
];

/* ------------------------------------------------------------------ */
/* Priority & status                                                   */
/* ------------------------------------------------------------------ */

export const PRIORITIES: TaskPriority[] = ['high', 'medium', 'low'];

export const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; weight: number; icon: LucideIcon; hex: string; dot: string; chip: string; bar: string; pill: string }
> = {
  high: {
    label: 'High',
    weight: 3,
    icon: ChevronsUp,
    hex: '#F43F5E',
    dot: 'bg-rose-500',
    bar: 'bg-rose-500',
    chip: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    pill: 'bg-rose-100/80 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200',
  },
  medium: {
    label: 'Medium',
    weight: 2,
    icon: Equal,
    hex: '#F59E0B',
    dot: 'bg-amber-500',
    bar: 'bg-amber-400',
    chip: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    pill: 'bg-amber-100/80 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200',
  },
  low: {
    label: 'Low',
    weight: 1,
    icon: ChevronsDown,
    hex: '#22C55E',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
    chip: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    pill: 'bg-emerald-100/80 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200',
  },
};

export const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'completed'];

export const STATUS_CONFIG: Record<TaskStatus, { label: string; description: string; chip: string; dot: string; hex: string }> = {
  todo: {
    label: 'To Do',
    description: 'Tasks that are not started yet.',
    chip: 'bg-slate-100 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300',
    dot: 'bg-slate-400',
    hex: '#94A3B8',
  },
  in_progress: {
    label: 'In Progress',
    description: 'Tasks that are currently being worked on.',
    chip: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300',
    dot: 'bg-blue-500',
    hex: '#3B82F6',
  },
  completed: {
    label: 'Completed',
    description: 'Tasks that have been finished.',
    chip: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    hex: '#22C55E',
  },
};

export const SORT_OPTIONS: { value: TaskSort; label: string }[] = [
  { value: 'created_desc', label: 'Newest first' },
  { value: 'created_asc', label: 'Oldest first' },
  { value: 'due_asc', label: 'Due Date' },
  { value: 'due_desc', label: 'Due Date (latest)' },
  { value: 'priority_desc', label: 'Priority' },
  { value: 'priority_asc', label: 'Priority (low first)' },
  { value: 'title_asc', label: 'Title (A–Z)' },
];

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export const CATEGORY_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  briefcase: { icon: Briefcase, label: 'Briefcase' },
  user: { icon: User, label: 'Person' },
  book: { icon: BookOpen, label: 'Book' },
  cart: { icon: ShoppingCart, label: 'Cart' },
  heart: { icon: Heart, label: 'Heart' },
  dumbbell: { icon: Dumbbell, label: 'Fitness' },
  graduation: { icon: GraduationCap, label: 'Study' },
  home: { icon: Home, label: 'Home' },
  plane: { icon: Plane, label: 'Travel' },
  code: { icon: Code2, label: 'Code' },
  music: { icon: Music, label: 'Music' },
  money: { icon: PiggyBank, label: 'Finance' },
  palette: { icon: Palette, label: 'Creative' },
  coffee: { icon: Coffee, label: 'Coffee' },
  food: { icon: Utensils, label: 'Food' },
  car: { icon: Car, label: 'Car' },
  sparkles: { icon: Sparkles, label: 'Ideas' },
};

export const DEFAULT_CATEGORY_ICON = 'sparkles';

export function getCategoryIcon(key: string | null | undefined): LucideIcon {
  return (key && CATEGORY_ICONS[key]?.icon) || Tags;
}

export const CATEGORY_COLORS = [
  '#6366F1', // indigo
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#F43F5E', // rose
  '#F97316', // orange
  '#F59E0B', // amber
  '#22C55E', // green
  '#14B8A6', // teal
  '#06B6D4', // cyan
  '#3B82F6', // blue
];

export const DEFAULT_CATEGORIES: { name: string; color: string; icon: string; description: string }[] = [
  { name: 'Work', color: '#6366F1', icon: 'briefcase', description: 'Office work, projects and professional goals.' },
  { name: 'Personal', color: '#EC4899', icon: 'user', description: 'Personal tasks, daily routines and important life things.' },
  { name: 'Learning', color: '#F97316', icon: 'book', description: 'Courses, skill development and knowledge building.' },
  { name: 'Shopping', color: '#22C55E', icon: 'cart', description: 'Shopping lists, purchases and household essentials.' },
  { name: 'Health', color: '#3B82F6', icon: 'heart', description: 'Fitness, wellness and health-related goals.' },
];

/* ------------------------------------------------------------------ */
/* Preferences & avatars                                               */
/* ------------------------------------------------------------------ */

export const AVATAR_PRESETS: { id: string; emoji: string; gradient: string }[] = [
  { id: 'rocket', emoji: '🚀', gradient: 'from-indigo-500 to-violet-600' },
  { id: 'fox', emoji: '🦊', gradient: 'from-orange-400 to-rose-500' },
  { id: 'panda', emoji: '🐼', gradient: 'from-slate-500 to-slate-700' },
  { id: 'koala', emoji: '🐨', gradient: 'from-sky-400 to-blue-600' },
  { id: 'cat', emoji: '🐱', gradient: 'from-amber-400 to-orange-500' },
  { id: 'owl', emoji: '🦉', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'flower', emoji: '🌸', gradient: 'from-pink-400 to-fuchsia-600' },
  { id: 'star', emoji: '🌟', gradient: 'from-yellow-400 to-amber-500' },
  { id: 'coffee', emoji: '☕', gradient: 'from-amber-700 to-stone-800' },
  { id: 'music', emoji: '🎧', gradient: 'from-purple-500 to-pink-500' },
  { id: 'plant', emoji: '🌿', gradient: 'from-lime-500 to-green-600' },
  { id: 'wave', emoji: '🌊', gradient: 'from-cyan-400 to-blue-600' },
];

export const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  taskReminders: true,
  dueDateAlerts: true,
  overdueAlerts: true,
  dailySummary: false,
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  displayName: 'Alex Carter',
  email: '',
  avatar: 'preset:rocket',
  theme: 'system',
  notificationsEnabled: true,
  notifications: DEFAULT_NOTIFICATIONS,
  memberSince: '',
};

export const TASKS_PAGE_SIZE = 8;
export const AVATAR_MAX_BYTES = 400 * 1024;
export const IMPORT_MAX_BYTES = 5 * 1024 * 1024;
export const LOCAL_STORAGE_QUOTA = 5 * 1024 * 1024;
