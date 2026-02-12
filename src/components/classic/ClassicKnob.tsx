'use client';

import { useCallback, useRef } from 'react';
import { useKnob } from '@/hooks/useKnob';
import type { KnobProps } from '@/themes/ThemeProvider';

export function ClassicKnob({ param, label }: KnobProps) {
  const { value, displayValue, onDragStart, onDragMove, onDragEnd } = useKnob(param);
  const knobRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  // Rotation: -135deg (min) to +135deg (max)
  const rotation = -135 + value * 270;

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

  return (
    <div className="flex flex-col items-center gap-1.5">
      {/* Label */}
      <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
        {label}
      </span>

      {/* Knob body */}
      <div
        ref={knobRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="
          relative w-12 h-12 rounded-full cursor-grab active:cursor-grabbing
          bg-gradient-to-b from-zinc-600 to-zinc-800
          border border-zinc-600
          shadow-[0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)]
        "
      >
        {/* Knob cap with pointer */}
        <div
          className="absolute inset-1 rounded-full bg-gradient-to-b from-zinc-500 to-zinc-700 shadow-inner"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          {/* Pointer line */}
          <div className="absolute top-1 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-white rounded-full" />
        </div>

        {/* Tick marks around the knob */}
        <div className="absolute inset-0">
          {[0, 0.25, 0.5, 0.75, 1].map((tick, i) => {
            const angle = -135 + tick * 270;
            return (
              <div
                key={i}
                className="absolute w-full h-full"
                style={{ transform: `rotate(${angle}deg)` }}
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-px h-1.5 bg-zinc-500" />
              </div>
            );
          })}
        </div>
      </div>

      {/* Value */}
      <span className="text-[10px] font-mono text-zinc-400">
        {displayValue}
      </span>
    </div>
  );
}
