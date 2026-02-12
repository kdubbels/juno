'use client';

import { useKnob } from '@/hooks/useKnob';
import type { KnobProps } from '@/themes/ThemeProvider';

export function MinimalKnob({ param, label }: KnobProps) {
  const { value, displayValue, onChange } = useKnob(param);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-baseline">
        <label className="text-xs text-zinc-500 font-mono uppercase">{label}</label>
        <span className="text-xs text-zinc-400 font-mono">{displayValue}</span>
      </div>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-zinc-300"
      />
    </div>
  );
}
