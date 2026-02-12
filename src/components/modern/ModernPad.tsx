'use client';

import { usePad } from '@/hooks/usePad';
import type { PadProps } from '@/themes/ThemeProvider';

// Color palette for pads
const PAD_COLORS = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-indigo-600',
  'from-cyan-500 to-blue-600',
  'from-teal-500 to-cyan-600',
  'from-emerald-500 to-teal-600',
  'from-green-500 to-emerald-600',
  'from-lime-500 to-green-600',
  'from-yellow-500 to-lime-600',
  'from-amber-500 to-yellow-600',
  'from-orange-500 to-amber-600',
  'from-red-500 to-orange-600',
  'from-pink-500 to-red-600',
];

export function ModernPad({ index }: PadProps) {
  const { chord, isActive, onPress, onRelease } = usePad(index);

  if (!chord) return null;

  return (
    <button
      onPointerDown={onPress}
      onPointerUp={onRelease}
      onPointerLeave={onRelease}
      className={`
        relative w-full aspect-square rounded-2xl select-none cursor-pointer
        transition-all duration-150 ease-out
        flex flex-col items-center justify-center gap-1
        ${isActive
          ? `bg-gradient-to-br ${PAD_COLORS[index]} scale-95 shadow-lg`
          : 'bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/10 hover:border-white/20 shadow-md hover:shadow-lg hover:scale-[1.02]'
        }
      `}
    >
      {/* Chord name */}
      <span className={`
        text-sm font-semibold
        ${isActive ? 'text-white' : 'text-zinc-200'}
      `}>
        {chord.name}
      </span>

      {/* Pad number badge */}
      <span className={`
        text-[10px] font-medium
        ${isActive ? 'text-white/70' : 'text-zinc-500'}
      `}>
        {index + 1}
      </span>
    </button>
  );
}
