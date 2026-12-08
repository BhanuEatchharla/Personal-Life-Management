import { z } from 'zod';

const dateString = z.string().refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Enter a valid date');

export const taskSchema = z
  .object({
    title: z.string().trim().min(1, 'Task title is required').max(200, 'Title must be 200 characters or fewer'),
    description: z.string().max(5000, 'Description must be 5000 characters or fewer'),
    categoryId: z.string(),
    priority: z.enum(['high', 'medium', 'low']),
    status: z.enum(['todo', 'in_progress', 'completed']),
    startDate: dateString,
    dueDate: dateString,
  })
  .refine((v) => !v.startDate || !v.dueDate || v.dueDate >= v.startDate, {
    message: 'Due date cannot be before the start date',
    path: ['dueDate'],
  });

export type TaskFormValues = z.infer<typeof taskSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(50, 'Name must be 50 characters or fewer'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Pick a valid colour'),
  icon: z.string().min(1, 'Pick an icon'),
  description: z.string().max(200, 'Description must be 200 characters or fewer'),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

export const profileSchema = z.object({
  displayName: z.string().trim().min(2, 'Enter at least 2 characters').max(60, 'Name must be 60 characters or fewer'),
  email: z
    .string()
    .trim()
    .max(120, 'Email is too long')
    .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email address'),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
