'use client';

import { usePad } from '@/hooks/usePad';
import type { PadProps } from '@/themes/ThemeProvider';

export function ClassicPad({ index }: PadProps) {
  const { chord, isActive, onPress, onRelease } = usePad(index);

  if (!chord) return null;

  return (
    <button
      onPointerDown={onPress}
      onPointerUp={onRelease}
      onPointerLeave={onRelease}
      className={`
        relative w-full aspect-square rounded-md select-none cursor-pointer
        transition-all duration-75
        border border-zinc-700
        ${isActive
          ? 'bg-gradient-to-b from-zinc-600 to-zinc-700 shadow-inner translate-y-[1px]'
          : 'bg-gradient-to-b from-zinc-700 to-zinc-800 shadow-[0_3px_6px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)] hover:from-zinc-650 hover:to-zinc-750'
        }
      `}
      style={{
        // Rubber texture feel
        backgroundImage: isActive
          ? undefined
          : 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.03) 0%, transparent 60%)',
      }}
    >
      {/* LED indicator */}
      <div className={`
        absolute top-1.5 right-1.5 w-2 h-2 rounded-full
        transition-all duration-100
        ${isActive
          ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.6)]'
          : 'bg-zinc-600'
        }
      `} />

      {/* Pad number */}
      <div className="absolute top-1.5 left-2 text-[10px] text-zinc-500 font-mono">
        {index + 1}
      </div>

      {/* Chord name */}
      <div className="flex items-center justify-center h-full">
        <span className={`
          text-sm font-bold tracking-tight
          ${isActive ? 'text-white' : 'text-zinc-300'}
        `}>
          {chord.name}
        </span>
      </div>
    </button>
  );
}
