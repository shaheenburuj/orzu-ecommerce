'use client';

import React, { useState, useEffect } from 'react';
import { getTimeRemaining } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface CountdownTimerProps {
  /** Target date/time for the countdown */
  targetDate: Date | string | number;
  /** Called when the countdown reaches zero */
  onExpire?: () => void;
  /** Additional class names */
  className?: string;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
}

interface TimeBlock {
  value: number;
  label: string;
}

function useCountdown(targetDate: Date | string | number) {
  const [time, setTime] = useState(() => getTimeRemaining(targetDate));

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = getTimeRemaining(targetDate);
      setTime(remaining);

      if (remaining.total <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return time;
}

const sizeConfig = {
  sm: {
    box: 'h-8 w-8 min-w-[2rem]',
    text: 'text-xs',
    label: 'text-[10px]',
    gap: 'gap-1',
  },
  md: {
    box: 'h-10 w-10 min-w-[2.5rem]',
    text: 'text-sm',
    label: 'text-xs',
    gap: 'gap-1.5',
  },
  lg: {
    box: 'h-14 w-14 min-w-[3.5rem]',
    text: 'text-lg font-bold',
    label: 'text-xs',
    gap: 'gap-2',
  },
};

const CountdownTimer: React.FC<CountdownTimerProps> = ({
  targetDate,
  onExpire,
  className,
  size = 'md',
}) => {
  const time = useCountdown(targetDate);

  // Fire onExpire when timer hits zero
  useEffect(() => {
    if (time.total <= 0 && onExpire) {
      onExpire();
    }
  }, [time.total, onExpire]);

  if (time.total <= 0) {
    return (
      <span className={cn('text-sm font-medium text-neutral-500', className)}>
        Offer ended
      </span>
    );
  }

  const blocks: TimeBlock[] = [
    { value: time.days, label: 'Days' },
    { value: time.hours, label: 'Hrs' },
    { value: time.minutes, label: 'Min' },
    { value: time.seconds, label: 'Sec' },
  ];

  const cfg = sizeConfig[size];

  return (
    <div className={cn('inline-flex items-center', cfg.gap, className)} role="timer" aria-label="Countdown timer">
      {blocks.map((block, i) => (
        <React.Fragment key={block.label}>
          <div className="flex flex-col items-center gap-0.5">
            <div
              className={cn(
                'flex items-center justify-center rounded-lg border border-neutral-200 bg-white font-mono font-semibold text-neutral-900',
                cfg.box,
                cfg.text,
              )}
            >
              {String(block.value).padStart(2, '0')}
            </div>
            <span className={cn('text-neutral-500', cfg.label)}>{block.label}</span>
          </div>
          {i < blocks.length - 1 && (
            <span className={cn('mt-[-1.25rem] font-mono font-bold text-neutral-300', cfg.text)}>
              :
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

CountdownTimer.displayName = 'CountdownTimer';

export default CountdownTimer;
export { CountdownTimer };
