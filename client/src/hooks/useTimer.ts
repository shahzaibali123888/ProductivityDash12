import { useState, useEffect, useRef, useCallback } from 'react';
import { TimerMode } from '@/types';

interface UseTimerProps {
  focusDuration?: number;
  breakDuration?: number;
  onComplete?: () => void;
  alarmSoundUrl?: string;
}

export function useTimer({ 
  focusDuration = 25, 
  breakDuration = 5, 
  onComplete,
  alarmSoundUrl = '/alarm.mp3',
}: UseTimerProps = {}) {
  const [mode, setMode] = useState<TimerMode>('idle');
  const [timeLeft, setTimeLeft] = useState(focusDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio element
  useEffect(() => {
    audioRef.current = new Audio(alarmSoundUrl);
  }, [alarmSoundUrl]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const start = useCallback(() => {
    if (mode === 'idle') {
      setMode('focus');
      setTimeLeft(focusDuration * 60);
    }
    setIsRunning(true);
  }, [mode, focusDuration]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setMode('idle');
    setTimeLeft(focusDuration * 60);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, [focusDuration]);

  const switchMode = useCallback(() => {
    if (mode === 'focus') {
      setMode('break');
      setTimeLeft(breakDuration * 60);
    } else {
      setMode('focus');
      setTimeLeft(focusDuration * 60);
    }
    setIsRunning(false);
  }, [mode, focusDuration, breakDuration]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (audioRef.current) {
              audioRef.current.play().catch(() => {});
            }
            onComplete?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft, onComplete]);

  const progress = mode === 'focus' 
    ? ((focusDuration * 60 - timeLeft) / (focusDuration * 60)) * 100
    : ((breakDuration * 60 - timeLeft) / (breakDuration * 60)) * 100;

  return {
    mode,
    timeLeft,
    isRunning,
    progress,
    formattedTime: formatTime(timeLeft),
    start,
    pause,
    reset,
    switchMode
  };
}
