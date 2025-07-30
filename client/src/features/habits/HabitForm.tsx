import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { habitSchema, HabitFormData } from '@/utils/validation';
import { Habit } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface HabitFormProps {
  habit?: Habit;
  onSubmit: (data: HabitFormData) => void;
  onCancel: () => void;
}

const habitColors = [
  '#3b82f6', // blue
  '#10b981', // green
  '#8b5cf6', // purple
  '#f59e0b', // orange
  '#ef4444', // red
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#6366f1', // indigo
];

export function HabitForm({ habit, onSubmit, onCancel }: HabitFormProps) {
  const form = useForm<HabitFormData>({
    resolver: zodResolver(habitSchema),
    defaultValues: {
      title: habit?.title || '',
      frequency: habit?.frequency || 'Daily',
      color: habit?.color || habitColors[0]
    }
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <Label htmlFor="title">Habit Name *</Label>
        <Input
          id="title"
          {...form.register('title')}
          placeholder="e.g., Morning Workout, Read 30 minutes"
          className="mt-1"
        />
        {form.formState.errors.title && (
          <p className="text-sm text-red-600 mt-1">{form.formState.errors.title.message}</p>
        )}
      </div>

      <div>
        <Label>Frequency *</Label>
        <RadioGroup
          value={form.watch('frequency')}
          onValueChange={(value) => form.setValue('frequency', value as 'Daily' | 'Weekly')}
          className="mt-1"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Daily" id="daily" />
            <Label htmlFor="daily">Daily</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Weekly" id="weekly" />
            <Label htmlFor="weekly">Weekly</Label>
          </div>
        </RadioGroup>
        {form.formState.errors.frequency && (
          <p className="text-sm text-red-600 mt-1">{form.formState.errors.frequency.message}</p>
        )}
      </div>

      <div>
        <Label>Color</Label>
        <div className="grid grid-cols-8 gap-2 mt-2">
          {habitColors.map((color) => (
            <button
              key={color}
              type="button"
              className={`w-8 h-8 rounded-full border-2 ${
                form.watch('color') === color 
                  ? 'border-gray-400 ring-2 ring-offset-2 ring-gray-400' 
                  : 'border-gray-200'
              }`}
              style={{ backgroundColor: color }}
              onClick={() => form.setValue('color', color)}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1">
          {habit ? 'Update Habit' : 'Create Habit'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
