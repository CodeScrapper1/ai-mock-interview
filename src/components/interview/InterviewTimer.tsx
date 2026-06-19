"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";

interface InterviewTimerProps {
  isRunning: boolean;
  onTimeUpdate?: (seconds: number) => void;
}

export default function InterviewTimer({
  isRunning,
  onTimeUpdate,
}: InterviewTimerProps) {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const formatTime = useCallback((totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          const newSeconds = prev + 1;
          onTimeUpdate?.(newSeconds);
          return newSeconds;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, onTimeUpdate]);

  const mins = Math.floor(seconds / 60);

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors",
        mins >= 20
          ? "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
          : mins >= 15
            ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400"
            : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
      )}
    >
      <Clock className="h-4 w-4" />
      <span className="tabular-nums">{formatTime(seconds)}</span>
    </div>
  );
}
