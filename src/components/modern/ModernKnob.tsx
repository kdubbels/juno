'use client';

import { useCallback, useRef } from 'react';
import { useKnob } from '@/hooks/useKnob';
import type { KnobProps } from '@/themes/ThemeProvider';

export function ModernKnob({ param, label }: KnobProps) {
  const { value, displayValue, onDragStart, onDragMove, onDragEnd } = useKnob(param);
  const isDragging = useRef(false);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    isDragging.current = true;
    onDragStart(e.clientY);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [onDragStart]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging.current) return;
    onDragMove(e.clientY);
  }, [onDragMove]);

  const handlePointerUp = useCallback(() => {
    isDragging.current = false;
    onDragEnd();
  }, [onDragEnd]);

  // SVG arc for the value indicator
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const totalAngle = 270;
  const arcLength = (totalAngle / 360) * circumference;
  const filledLength = arcLength * value;

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
        {label}
      </span>

      <div
        className="relative w-14 h-14 cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Background arc */}
        <svg className="w-full h-full -rotate-[137.5deg]" viewBox="0 0 56 56">
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
          />
          {/* Value arc */}
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="url(#knobGradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${filledLength} ${circumference}`}
            className="transition-all duration-75"
          />
          <defs>
            <linearGradient id="knobGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
        </svg>

        {/* Center value */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-semibold text-zinc-200">{displayValue}</span>
        </div>
      </div>
    </div>
  );
}
