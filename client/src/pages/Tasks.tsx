import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Task } from '@/types';
import { TaskFormData } from '@/utils/validation';
import { TaskForm } from '@/features/tasks/TaskForm';
import { TaskList } from '@/features/tasks/TaskList';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, CalendarDays, Clock, CheckCircle } from 'lucide-react';
import { isToday, isFuture, format } from 'date-fns';

export default function Tasks() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', []);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const { toast } = useToast();

  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks.filter(task =>
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Apply status filter
    switch (filterStatus) {
      case 'today':
        filtered = filtered.filter(task => 
          task.status === 'Pending' && isToday(new Date(task.dueDate))
        );
        break;
      case 'completed':
        filtered = filtered.filter(task => task.status === 'Completed');
        break;
      case 'overdue':
        filtered = filtered.filter(task => 
          task.status === 'Pending' && new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0))
        );
        break;
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'status':
          return a.status.localeCompare(b.status);
        default: // date
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
    });

    return filtered;
  }, [tasks, searchTerm, filterStatus, sortBy]);

  const groupedTasks = useMemo(() => {
    const today = filteredAndSortedTasks.filter(task => 
      task.status === 'Pending' && isToday(new Date(task.dueDate))
    );
    
    const upcoming = filteredAndSortedTasks.filter(task => 
      task.status === 'Pending' && isFuture(new Date(task.dueDate)) && !isToday(new Date(task.dueDate))
    );
    
    const overdue = filteredAndSortedTasks.filter(task => 
      task.status === 'Pending' && new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0))
    );
    
    const completed = filteredAndSortedTasks.filter(task => task.status === 'Completed');

    return { today, upcoming, overdue, completed };
  }, [filteredAndSortedTasks]);

  const handleSubmit = (data: TaskFormData) => {
    const taskData = {
      ...data,
      id: editingTask?.id || crypto.randomUUID(),
      status: editingTask?.status || 'Pending' as const,
      createdAt: editingTask?.createdAt || new Date().toISOString(),
      completedAt: editingTask?.completedAt
    };

    if (editingTask) {
      setTasks(prev => prev.map(task => 
        task.id === editingTask.id ? taskData : task
      ));
      toast({
        title: "Task updated",
        description: "Your task has been updated successfully.",
      });
    } else {
      setTasks(prev => [...prev, taskData]);
      toast({
        title: "Task created",
        description: "Your new task has been created successfully.",
      });
    }

    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleToggleComplete = (id: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        const isCompleting = task.status === 'Pending';
        return {
          ...task,
          status: isCompleting ? 'Completed' : 'Pending',
          completedAt: isCompleting ? new Date().toISOString() : undefined
        };
      }
      return task;
    }));

    const task = tasks.find(t => t.id === id);
    if (task?.status === 'Pending') {
      toast({
        title: "Task completed! 🎉",
        description: "Great job on finishing your task.",
      });
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
    toast({
      title: "Task deleted",
      description: "Your task has been deleted.",
      variant: "destructive"
    });
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Tasks</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your daily and weekly tasks</p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4 sm:mt-0">
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingTask ? 'Edit Task' : 'Create New Task'}</DialogTitle>
            </DialogHeader>
            <TaskForm
              task={editingTask || undefined}
              onSubmit={handleSubmit}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingTask(null);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Search */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tasks</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Sort by Date</SelectItem>
                  <SelectItem value="priority">Sort by Priority</SelectItem>
                  <SelectItem value="status">Sort by Status</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Task Groups */}
      <div className="space-y-8">
        {groupedTasks.overdue.length > 0 && (
          <TaskList
            tasks={groupedTasks.overdue}
            title="Overdue"
            icon={<Clock className="mr-3 text-red-500 w-5 h-5" />}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEdit}
            onDelete={handleDelete}
            emptyMessage="No overdue tasks"
          />
        )}

        <TaskList
          tasks={groupedTasks.today}
          title="Today"
          icon={<CalendarDays className="mr-3 text-red-500 w-5 h-5" />}
          onToggleComplete={handleToggleComplete}
          onEdit={handleEdit}
          onDelete={handleDelete}
          emptyMessage="No tasks due today"
        />

        <TaskList
          tasks={groupedTasks.upcoming}
          title="Upcoming"
          icon={<CalendarDays className="mr-3 text-blue-500 w-5 h-5" />}
          onToggleComplete={handleToggleComplete}
          onEdit={handleEdit}
          onDelete={handleDelete}
          emptyMessage="No upcoming tasks"
        />

        <TaskList
          tasks={groupedTasks.completed}
          title="Completed"
          icon={<CheckCircle className="mr-3 text-green-500 w-5 h-5" />}
          onToggleComplete={handleToggleComplete}
          onEdit={handleEdit}
          onDelete={handleDelete}
          emptyMessage="No completed tasks"
        />
      </div>
    </div>
  );
}
