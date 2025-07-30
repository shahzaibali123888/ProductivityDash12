import React from 'react';
import { Habit, HabitCompletion } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, Check, X, Edit, Trash2 } from 'lucide-react';
import { format, addDays, startOfWeek } from 'date-fns';
import { getWeekDates, formatDateForStorage } from '@/utils/dateUtils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface HabitGridProps {
  habits: Habit[];
  completions: HabitCompletion[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onToggleCompletion: (habitId: string, date: string) => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
}

export function HabitGrid({ 
  habits, 
  completions, 
  currentDate, 
  onDateChange, 
  onToggleCompletion,
  onEditHabit,
  onDeleteHabit 
}: HabitGridProps) {
  const weekDates = getWeekDates(currentDate);
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });

  const isCompleted = (habitId: string, date: Date) => {
    const dateStr = formatDateForStorage(date);
    return completions.some(c => 
      c.habitId === habitId && 
      c.date === dateStr && 
      c.completed
    );
  };

  const getHabitStreak = (habitId: string) => {
    const today = new Date();
    let streak = 0;
    let currentDate = new Date(today);
    
    while (true) {
      const dateStr = formatDateForStorage(currentDate);
      const completed = completions.some(c => 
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

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = addDays(currentDate, direction === 'next' ? 7 : -7);
    onDateChange(newDate);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Weekly Tracker</CardTitle>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={() => navigateWeek('prev')}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-[200px] text-center">
              {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
            </span>
            <Button variant="ghost" size="sm" onClick={() => navigateWeek('next')}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {habits.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p>No habits yet. Create your first habit to start tracking!</p>
          </div>
        ) : (
          <>
            {/* Calendar Header */}
            <div className="grid grid-cols-8 gap-2 mb-4">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400 text-center py-2">
                Habit
              </div>
              {weekDates.map((date) => (
                <div key={date.toISOString()} className="text-sm font-medium text-gray-600 dark:text-gray-400 text-center py-2">
                  {format(date, 'EEE')}
                  <div className="text-xs">{format(date, 'd')}</div>
                </div>
              ))}
            </div>

            {/* Habit Rows */}
            <div className="space-y-3">
              {habits.map((habit) => (
                <div key={habit.id} className="grid grid-cols-8 gap-2 items-center">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div 
                      className="w-3 h-3 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: habit.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-gray-900 dark:text-white truncate block">
                        {habit.title}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {getHabitStreak(habit.id)}🔥
                        </span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                              <Edit className="w-3 h-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEditHabit(habit)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => onDeleteHabit(habit.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                  
                  {weekDates.map((date) => {
                    const completed = isCompleted(habit.id, date);
                    const isToday = date.toDateString() === new Date().toDateString();
                    const isFuture = date > new Date();
                    
                    return (
                      <Button
                        key={date.toISOString()}
                        variant="ghost"
                        size="sm"
                        className={`w-8 h-8 p-0 rounded-lg transition-colors ${
                          completed 
                            ? 'bg-green-500 hover:bg-green-600 text-white' 
                            : isFuture
                            ? 'bg-gray-100 dark:bg-slate-800 text-gray-300 cursor-not-allowed'
                            : 'bg-gray-200 dark:bg-slate-700 hover:bg-green-500 hover:text-white'
                        } ${isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''}`}
                        onClick={() => !isFuture && onToggleCompletion(habit.id, formatDateForStorage(date))}
                        disabled={isFuture}
                      >
                        {completed ? (
                          <Check className="w-4 h-4" />
                        ) : isFuture ? (
                          <span className="text-gray-400 text-xs">○</span>
                        ) : (
                          <span className="text-gray-400 text-xs">○</span>
                        )}
                      </Button>
                    );
                  })}
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
