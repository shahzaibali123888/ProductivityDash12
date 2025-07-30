import { z } from 'zod';

export const taskSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(60, 'Title must be less than 60 characters'),
  description: z.string().optional(),
  dueDate: z.string().refine((date) => {
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate >= today;
  }, 'Due date must be today or in the future'),
  priority: z.enum(['Low', 'Medium', 'High'])
});

export const noteSchema = z.object({
  title: z.string().min(1, 'Title is required').max(50, 'Title must be less than 50 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  tags: z.array(z.string()).optional()
});

export const habitSchema = z.object({
  title: z.string().min(1, 'Title is required').max(30, 'Title must be less than 30 characters'),
  frequency: z.enum(['Daily', 'Weekly']),
  color: z.string().optional()
});

export type TaskFormData = z.infer<typeof taskSchema>;
export type NoteFormData = z.infer<typeof noteSchema>;
export type HabitFormData = z.infer<typeof habitSchema>;
