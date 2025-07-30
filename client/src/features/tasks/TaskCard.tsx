import React from 'react';
import { Task } from '@/types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { MoreVertical, Edit, Trash2, Calendar, Clock } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatTaskDate, getRelativeTime } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400';
      case 'Medium': return 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'Low': return 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400';
    }
  };

  const isCompleted = task.status === 'Completed';

  return (
    <Card className={cn(
      'hover:shadow-md transition-shadow',
      isCompleted && 'opacity-75'
    )}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-4">
          <div className="mt-1">
            <Checkbox
              checked={isCompleted}
              onCheckedChange={() => onToggleComplete(task.id)}
              className="w-5 h-5"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className={cn(
                'font-medium text-gray-900 dark:text-white',
                isCompleted && 'line-through text-gray-500 dark:text-gray-400'
              )}>
                {task.title}
              </h4>
              <div className="flex items-center space-x-2">
                <Badge className={getPriorityColor(task.priority)}>
                  {task.priority}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(task)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onDelete(task.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            {task.description && (
              <p className={cn(
                'text-sm text-gray-600 dark:text-gray-400 mt-1',
                isCompleted && 'line-through'
              )}>
                {task.description}
              </p>
            )}
            <div className="flex items-center space-x-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center">
                <Calendar className="mr-1 h-3 w-3" />
                Due {formatTaskDate(task.dueDate)}
              </span>
              <span className="flex items-center">
                <Clock className="mr-1 h-3 w-3" />
                {isCompleted ? `Completed ${getRelativeTime(task.completedAt!)}` : `Created ${getRelativeTime(task.createdAt)}`}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
