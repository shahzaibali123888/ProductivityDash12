export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Completed';
  createdAt: string;
  completedAt?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Habit {
  id: string;
  title: string;
  frequency: 'Daily' | 'Weekly';
  color: string;
  createdAt: string;
}

export interface HabitCompletion {
  habitId: string;
  date: string;
  completed: boolean;
}

export interface PomodoroSession {
  id: string;
  type: 'focus' | 'break';
  duration: number;
  completed: boolean;
  startedAt: string;
  completedAt?: string;
}

export interface PomodoroStats {
  sessionsToday: number;
  sessionsThisWeek: number;
  currentStreak: number;
  totalFocusTime: number;
}

export interface DashboardStats {
  tasksDueToday: number;
  completedThisWeek: number;
  focusSessionsToday: number;
  habitsToday: { completed: number; total: number };
}

export type Priority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'Pending' | 'Completed';
export type TimerMode = 'focus' | 'break' | 'idle';
