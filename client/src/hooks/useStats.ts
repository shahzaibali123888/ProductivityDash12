import { useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { Task, Habit, HabitCompletion, PomodoroSession, DashboardStats } from '@/types';
import { isToday, isThisWeek, format } from 'date-fns';

export function useStats() {
  const [tasks] = useLocalStorage<Task[]>('tasks', []);
  const [habits] = useLocalStorage<Habit[]>('habits', []);
  const [habitCompletions] = useLocalStorage<HabitCompletion[]>('habitCompletions', []);
  const [pomodoroSessions] = useLocalStorage<PomodoroSession[]>('pomodoroSessions', []);

  const dashboardStats = useMemo((): DashboardStats => {
    const today = format(new Date(), 'yyyy-MM-dd');
    
    const tasksDueToday = tasks.filter(task => 
      task.status === 'Pending' && task.dueDate === today
    ).length;

    const completedThisWeek = tasks.filter(task => 
      task.status === 'Completed' && 
      task.completedAt && 
      isThisWeek(new Date(task.completedAt), { weekStartsOn: 1 })
    ).length;

    const focusSessionsToday = pomodoroSessions.filter(session => 
      session.type === 'focus' && 
      session.completed && 
      isToday(new Date(session.startedAt))
    ).length;

    const dailyHabits = habits.filter(h => h.frequency === 'Daily');
    const completedHabitsToday = habitCompletions.filter(completion =>
      completion.completed && 
      completion.date === today &&
      dailyHabits.some(h => h.id === completion.habitId)
    ).length;

    return {
      tasksDueToday,
      completedThisWeek,
      focusSessionsToday,
      habitsToday: {
        completed: completedHabitsToday,
        total: dailyHabits.length
      }
    };
  }, [tasks, habits, habitCompletions, pomodoroSessions]);

  return { dashboardStats };
}
