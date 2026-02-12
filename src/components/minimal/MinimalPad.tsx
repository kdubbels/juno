'use client';

import { usePad } from '@/hooks/usePad';
import type { PadProps } from '@/themes/ThemeProvider';

export function MinimalPad({ index }: PadProps) {
  const { chord, isActive, onPress, onRelease } = usePad(index);

  if (!chord) return null;

  return (
    <button
      onPointerDown={onPress}
      onPointerUp={onRelease}
      onPointerLeave={onRelease}
      className={`
        w-full py-3 px-2 text-center rounded border select-none
        transition-colors duration-100
        ${isActive
          ? 'bg-blue-600 border-blue-500 text-white'
          : 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:border-zinc-600'
        }
      `}
    >
      <div className="text-sm font-mono font-bold">{chord.name}</div>
      <div className="text-[10px] text-zinc-500 mt-0.5">{index + 1}</div>
    </button>
  );
}
