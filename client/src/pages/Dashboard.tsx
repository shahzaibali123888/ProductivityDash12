import React from 'react';
import { Link } from 'wouter';
import { useStatsContext } from '@/contexts/StatsContext';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Task, PomodoroSession } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Calendar,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { isToday, isThisWeek } from 'date-fns';
import { formatTaskDate, getRelativeTime } from '@/utils/dateUtils';

export default function Dashboard() {
  const { dashboardStats } = useStatsContext();
  const [tasks] = useLocalStorage<Task[]>('tasks', []);
  const [pomodoroSessions] = useLocalStorage<PomodoroSession[]>('pomodoroSessions', []);

  const recentTasks = tasks
    .filter(task => task.status === 'Pending')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  const completedTasksThisWeek = tasks.filter(task => 
    task.status === 'Completed' && 
    task.completedAt && 
    isThisWeek(new Date(task.completedAt), { weekStartsOn: 1 })
  );

  const totalFocusTimeToday = pomodoroSessions
    .filter(session => session.type === 'focus' && session.completed && isToday(new Date(session.startedAt)))
    .reduce((total, session) => total + session.duration, 0);

  const formatFocusTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins} minutes`;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-600 border-red-400';
      case 'Medium': return 'text-yellow-600 border-yellow-400';
      case 'Low': return 'text-green-600 border-green-400';
      default: return 'text-gray-600 border-gray-400';
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Welcome back! Here's your productivity overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Tasks Due Today</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardStats.tasksDueToday}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <div className="mt-4">
              {dashboardStats.tasksDueToday > 0 && (
                <span className="text-sm text-red-600 dark:text-red-400">
                  Don't forget to complete them!
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed This Week</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardStats.completedThisWeek}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-green-600 dark:text-green-400">
                Great progress this week!
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Focus Sessions Today</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardStats.focusSessionsToday}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-500" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-blue-600 dark:text-blue-400">
                {formatFocusTime(totalFocusTimeToday)} focused
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Habits Today</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardStats.habitsToday.completed}/{dashboardStats.habitsToday.total}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <div className="mt-4">
              {dashboardStats.habitsToday.total > 0 && (
                <Progress 
                  value={(dashboardStats.habitsToday.completed / dashboardStats.habitsToday.total) * 100} 
                  className="h-2"
                />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Tasks */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Tasks</CardTitle>
              <Link href="/tasks">
                <Button variant="ghost" size="sm">
                  View all <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentTasks.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No pending tasks. Great job!
              </p>
            ) : (
              <div className="space-y-3">
                {recentTasks.map((task) => (
                  <div key={task.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                    <div className={`w-4 h-4 border-2 rounded ${getPriorityColor(task.priority)}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Due {formatTaskDate(task.dueDate)} • {task.priority} priority
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekly Progress */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Weekly Progress</CardTitle>
              <span className="text-sm text-gray-500 dark:text-gray-400">This week</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">Tasks Completed</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {completedTasksThisWeek.length}
                  </span>
                </div>
                <Progress value={Math.min((completedTasksThisWeek.length / 10) * 100, 100)} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">Focus Sessions</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {dashboardStats.focusSessionsToday}
                  </span>
                </div>
                <Progress value={Math.min((dashboardStats.focusSessionsToday / 5) * 100, 100)} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">Habits Maintained</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {dashboardStats.habitsToday.completed}/{dashboardStats.habitsToday.total}
                  </span>
                </div>
                {dashboardStats.habitsToday.total > 0 && (
                  <Progress 
                    value={(dashboardStats.habitsToday.completed / dashboardStats.habitsToday.total) * 100} 
                    className="h-2" 
                  />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
