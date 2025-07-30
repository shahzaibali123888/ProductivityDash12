import React, { useEffect } from 'react';
import { useTimer } from '@/hooks/useTimer';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { TimerDisplay } from '@/features/timer/TimerDisplay';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { PomodoroSession } from '@/types';
import { Clock, Calendar, Flame, CheckCircle, Coffee } from 'lucide-react';
import { isToday, isThisWeek } from 'date-fns';

export default function Timer() {
  const [focusDuration, setFocusDuration] = useLocalStorage('focusDuration', 25);
  const [breakDuration, setBreakDuration] = useLocalStorage('breakDuration', 5);
  const [sessions, setSessions] = useLocalStorage<PomodoroSession[]>('pomodoroSessions', []);
  const { toast } = useToast();

  const handleTimerComplete = () => {
    const newSession: PomodoroSession = {
      id: crypto.randomUUID(),
      type: timer.mode,
      duration: timer.mode === 'focus' ? focusDuration : breakDuration,
      completed: true,
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString()
    };

    setSessions(prev => [...prev, newSession]);

    if (timer.mode === 'focus') {
      toast({
        title: "Focus session complete! 🎉",
        description: "Great job! Time for a well-deserved break.",
      });
      
      // Play notification sound
      try {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFAlGn+DyvmASBDiKzfPEa1gSBDSU2fHKdy');
        audio.play().catch(() => {}); // Ignore errors if audio can't play
      } catch (error) {
        // Audio API not available
      }
    } else {
      toast({
        title: "Break time over! 💪",
        description: "Ready to focus again? Let's get back to work!",
      });
    }
  };

  const timer = useTimer({
    focusDuration,
    breakDuration,
    onComplete: handleTimerComplete
  });

  const todaySessions = sessions.filter(session => 
    session.type === 'focus' && 
    session.completed && 
    isToday(new Date(session.startedAt))
  );

  const weekSessions = sessions.filter(session => 
    session.type === 'focus' && 
    session.completed && 
    isThisWeek(new Date(session.startedAt), { weekStartsOn: 1 })
  );

  const currentStreak = () => {
    const today = new Date();
    let streak = 0;
    let currentDate = new Date(today);
    
    while (true) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const hasSessionOnDate = sessions.some(session => 
        session.type === 'focus' && 
        session.completed && 
        session.startedAt.startsWith(dateStr)
      );
      
      if (hasSessionOnDate) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (streak === 0 && currentDate.toDateString() === today.toDateString()) {
        // If today doesn't have sessions yet, check yesterday
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  };

  const recentSessions = sessions
    .filter(session => session.completed)
    .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
    .slice(0, 5);

  const formatSessionTime = (startedAt: string) => {
    const date = new Date(startedAt);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Focus Timer</h1>
        <p className="text-gray-600 dark:text-gray-400">Use the Pomodoro technique to boost your productivity</p>
      </div>

      {/* Timer Display */}
      <Card className="mb-8">
        <CardContent className="p-8 lg:p-12">
          <TimerDisplay
            mode={timer.mode}
            timeLeft={timer.timeLeft}
            formattedTime={timer.formattedTime}
            progress={timer.progress}
            isRunning={timer.isRunning}
            onStart={timer.start}
            onPause={timer.pause}
            onReset={timer.reset}
            onSwitchMode={timer.switchMode}
          />

          {/* Settings */}
          <div className="flex justify-center space-x-8 text-sm mt-8">
            <div className="text-center">
              <Label className="block text-gray-600 dark:text-gray-400 mb-2">Focus Time</Label>
              <Select 
                value={focusDuration.toString()} 
                onValueChange={(value) => setFocusDuration(parseInt(value))}
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 min</SelectItem>
                  <SelectItem value="25">25 min</SelectItem>
                  <SelectItem value="30">30 min</SelectItem>
                  <SelectItem value="45">45 min</SelectItem>
                  <SelectItem value="60">60 min</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="text-center">
              <Label className="block text-gray-600 dark:text-gray-400 mb-2">Break Time</Label>
              <Select 
                value={breakDuration.toString()} 
                onValueChange={(value) => setBreakDuration(parseInt(value))}
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 min</SelectItem>
                  <SelectItem value="10">10 min</SelectItem>
                  <SelectItem value="15">15 min</SelectItem>
                  <SelectItem value="20">20 min</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Today's Sessions</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {todaySessions.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-500" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-blue-600 dark:text-blue-400">
                {todaySessions.reduce((total, session) => total + session.duration, 0)} minutes focused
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
                  {weekSessions.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-green-600 dark:text-green-400">
                {Math.floor(weekSessions.reduce((total, session) => total + session.duration, 0) / 60)}h {weekSessions.reduce((total, session) => total + session.duration, 0) % 60}m total
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Current Streak</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {currentStreak()}
                </p>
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
      </div>

      {/* Recent Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {recentSessions.length === 0 ? (
            <p className="text-center py-8 text-gray-500 dark:text-gray-400">
              No sessions yet. Start your first focus session!
            </p>
          ) : (
            <div className="space-y-3">
              {recentSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      session.type === 'focus' 
                        ? 'bg-green-100 dark:bg-green-900/20' 
                        : 'bg-blue-100 dark:bg-blue-900/20'
                    }`}>
                      {session.type === 'focus' ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <Coffee className="w-5 h-5 text-blue-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {session.type === 'focus' ? 'Focus Session' : 'Break Time'}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {session.duration} minutes • Completed
                      </p>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {formatSessionTime(session.startedAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
