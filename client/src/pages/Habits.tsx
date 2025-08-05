import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Habit, HabitCompletion } from '@/types';
import { HabitFormData } from '@/utils/validation';
import { HabitForm } from '@/features/habits/HabitForm';
import { HabitGrid } from '@/features/habits/HabitGrid';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Plus, CheckCircle, Flame, Calendar, Edit, Trash2 } from 'lucide-react';
import { formatDateForStorage } from '@/utils/dateUtils';
import { isToday } from 'date-fns';

export default function Habits() {
  const [habits, setHabits] = useLocalStorage<Habit[]>('habits', []);
  const [habitCompletions, setHabitCompletions] = useLocalStorage<HabitCompletion[]>('habitCompletions', []);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const { toast } = useToast();

  const todayString = formatDateForStorage(new Date());
  const dailyHabits = habits.filter(h => h.frequency === 'Daily');

  const todayStats = useMemo(() => {
    const completedToday = habitCompletions.filter(completion =>
      completion.completed && 
      completion.date === todayString &&
      dailyHabits.some(h => h.id === completion.habitId)
    ).length;

    return {
      completed: completedToday,
      total: dailyHabits.length,
      percentage: dailyHabits.length > 0 ? Math.round((completedToday / dailyHabits.length) * 100) : 0
    };
  }, [habitCompletions, dailyHabits, todayString]);

  const weekStats = useMemo(() => {
    const weekDates: string[] = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      weekDates.push(formatDateForStorage(date));
    }

    const totalPossible = dailyHabits.length * 7;
    const totalCompleted = habitCompletions.filter(completion =>
      completion.completed &&
      weekDates.includes(completion.date) &&
      dailyHabits.some(h => h.id === completion.habitId)
    ).length;

    return {
      completed: totalCompleted,
      total: totalPossible,
      percentage: totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0
    };
  }, [habitCompletions, dailyHabits]);

  const bestStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    
    return Math.max(...habits.map(habit => {
      let maxStreak = 0;
      let currentStreak = 0;
      const today = new Date();
      
      for (let i = 0; i < 365; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = formatDateForStorage(date);
        
        const completed = habitCompletions.some(c => 
          c.habitId === habit.id && 
          c.date === dateStr && 
          c.completed
        );
        
        if (completed) {
          currentStreak++;
          maxStreak = Math.max(maxStreak, currentStreak);
        } else {
          currentStreak = 0;
        }
      }
      
      return maxStreak;
    }));
  }, [habits, habitCompletions]);

  const handleSubmit = (data: HabitFormData) => {
    const habitData = {
      ...data,
      id: editingHabit?.id || crypto.randomUUID(),
      createdAt: editingHabit?.createdAt || new Date().toISOString(),
      color: data.color || '#3b82f6'
    };

    if (editingHabit) {
      setHabits(prev => prev.map(habit => 
        habit.id === editingHabit.id ? habitData : habit
      ));
      toast({
        title: "Habit updated",
        description: "Your habit has been updated successfully.",
      });
    } else {
      setHabits(prev => [...prev, habitData]);
      toast({
        title: "Habit created",
        description: "Your new habit has been created successfully.",
      });
    }

    setIsFormOpen(false);
    setEditingHabit(null);
  };

  const handleToggleCompletion = (habitId: string, date: string) => {
    const existingCompletion = habitCompletions.find(c => 
      c.habitId === habitId && c.date === date
    );

    if (existingCompletion) {
      setHabitCompletions(prev => prev.map(completion =>
        completion.habitId === habitId && completion.date === date
          ? { ...completion, completed: !completion.completed }
          : completion
      ));
    } else {
      setHabitCompletions(prev => [...prev, {
        habitId,
        date,
        completed: true
      }]);
    }

    if (!existingCompletion || !existingCompletion.completed) {
      const habit = habits.find(h => h.id === habitId);
      if (habit && isToday(new Date(date))) {
        // Check if this creates a streak
        const currentStreak = calculateCurrentStreak(habitId);
        if (currentStreak >= 3) {
          toast({
            title: `🔥 ${currentStreak} day streak!`,
            description: `Great job maintaining your "${habit.title}" habit!`,
          });
        } else {
          toast({
            title: "Habit completed! 🎉",
            description: `Great job completing "${habit.title}" today!`,
          });
        }
      }
    }
  };

  const calculateCurrentStreak = (habitId: string) => {
    const today = new Date();
    let streak = 0;
    let currentDate = new Date(today);
    
    while (true) {
      const dateStr = formatDateForStorage(currentDate);
      const completed = habitCompletions.some(c => 
        c.habitId === habitId && 
        c.date === dateStr && 
        c.completed
      );
      
      if (completed) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (streak === 0 && currentDate.toDateString() === today.toDateString()) {
        // If today doesn't have completion yet, check yesterday
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  };

  const handleEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsFormOpen(true);
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits(prev => prev.filter(habit => habit.id !== habitId));
    setHabitCompletions(prev => prev.filter(completion => completion.habitId !== habitId));
    toast({
      title: "Habit deleted",
      description: "Your habit and all its data have been deleted.",
      variant: "destructive"
    });
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Habit Tracker</h1>
          <p className="text-gray-600 dark:text-gray-400">Build consistent daily habits</p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4 sm:mt-0">
              <Plus className="w-4 h-4 mr-2" />
              Add Habit
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingHabit ? 'Edit Habit' : 'Create New Habit'}</DialogTitle>
            </DialogHeader>
            <HabitForm
              habit={editingHabit || undefined}
              onSubmit={handleSubmit}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingHabit(null);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Habit Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Today's Progress</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {todayStats.completed}/{todayStats.total}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <div className="mt-4">
              <Progress value={todayStats.percentage} className="h-2" />
              <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                {todayStats.percentage}% complete
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Best Streak</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{bestStreak}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-500" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-orange-600 dark:text-orange-400">
                days in a row
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">This Week</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {weekStats.completed}/{weekStats.total}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <div className="mt-4">
              <Progress value={weekStats.percentage} className="h-2" />
              <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">
                {weekStats.percentage}% complete
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Habit Calendar Grid */}
      <div className="mb-8">
        <HabitGrid
          habits={habits}
          completions={habitCompletions}
          currentDate={currentDate}
          onDateChange={setCurrentDate}
          onToggleCompletion={handleToggleCompletion}
          onEditHabit={handleEditHabit}
          onDeleteHabit={handleDeleteHabit}
        />
      </div>

      {/* Habit Management */}
      <Card>
        <CardHeader>
          <CardTitle>Manage Habits</CardTitle>
        </CardHeader>
        <CardContent>
          {habits.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No habits yet</p>
              <p className="text-sm mt-2">Create your first habit to start building consistency!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {habits.map((habit) => {
                const currentStreak = calculateCurrentStreak(habit.id);
                return (
                  <div key={habit.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-slate-700 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: habit.color }}
                      />
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">{habit.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {habit.frequency} • Current streak: {currentStreak} days
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditHabit(habit)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteHabit(habit.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
