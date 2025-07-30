import React from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Play, Pause, RotateCcw, Coffee } from 'lucide-react';
import { TimerMode } from '@/types';

interface TimerDisplayProps {
  mode: TimerMode;
  timeLeft: number;
  formattedTime: string;
  progress: number;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSwitchMode: () => void;
}

export function TimerDisplay({
  mode,
  formattedTime,
  progress,
  isRunning,
  onStart,
  onPause,
  onReset,
  onSwitchMode
}: TimerDisplayProps) {
  const getModeText = () => {
    switch (mode) {
      case 'focus': return 'Focus Time';
      case 'break': return 'Break Time';
      default: return 'Ready to Focus';
    }
  };

  const getModeColor = () => {
    switch (mode) {
      case 'focus': return 'text-primary-500';
      case 'break': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="text-center">
      {/* Timer Circle */}
      <div className="relative w-64 h-64 mx-auto mb-8">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle 
            cx="50" 
            cy="50" 
            r="45" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            className="text-gray-200 dark:text-slate-700"
          />
          {/* Progress circle */}
          <circle 
            cx="50" 
            cy="50" 
            r="45" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round"
            className={mode === 'focus' ? 'text-primary-500' : 'text-green-500'}
            style={{
              strokeDasharray: 283,
              strokeDashoffset: 283 - (283 * progress) / 100,
              transition: 'stroke-dashoffset 1s ease-in-out'
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl font-bold text-gray-900 dark:text-white font-mono">
              {formattedTime}
            </div>
            <div className={`text-lg mt-2 ${getModeColor()}`}>
              {getModeText()}
            </div>
          </div>
        </div>
      </div>

      {/* Timer Controls */}
      <div className="flex justify-center space-x-4 mb-8">
        {!isRunning ? (
          <Button onClick={onStart} size="lg" className="px-8">
            <Play className="w-5 h-5 mr-2" />
            Start
          </Button>
        ) : (
          <Button onClick={onPause} variant="secondary" size="lg" className="px-8">
            <Pause className="w-5 h-5 mr-2" />
            Pause
          </Button>
        )}
        
        <Button onClick={onReset} variant="outline" size="lg" className="px-8">
          <RotateCcw className="w-5 h-5 mr-2" />
          Reset
        </Button>

        {mode !== 'idle' && (
          <Button onClick={onSwitchMode} variant="outline" size="lg" className="px-8">
            <Coffee className="w-5 h-5 mr-2" />
            Switch Mode
          </Button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="max-w-xs mx-auto">
        <Progress value={progress} className="h-2" />
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          {Math.round(progress)}% complete
        </p>
      </div>
    </div>
  );
}
