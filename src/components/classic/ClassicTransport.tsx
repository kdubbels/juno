'use client';

import { useTransport } from '@/hooks/useTransport';
import type { TransportProps } from '@/themes/ThemeProvider';

export function ClassicTransport({}: TransportProps) {
  const { playing, recording, holdMode, play, stop, record, toggleHold } = useTransport();

  const ButtonStyle = ({ active, color = 'zinc' }: { active: boolean; color?: string }) => {
    const colors: Record<string, string> = {
      zinc: active ? 'bg-zinc-500 shadow-inner' : 'bg-gradient-to-b from-zinc-600 to-zinc-700',
      green: active ? 'bg-green-600 shadow-[0_0_8px_rgba(22,163,74,0.4)] shadow-inner' : 'bg-gradient-to-b from-zinc-600 to-zinc-700',
      red: active ? 'bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.4)] shadow-inner' : 'bg-gradient-to-b from-zinc-600 to-zinc-700',
      amber: active ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)] shadow-inner' : 'bg-gradient-to-b from-zinc-600 to-zinc-700',
    };
    return colors[color] || colors.zinc;
  };

  return (
    <div className="flex items-center gap-3">
      {/* Play */}
      <button
        onClick={playing ? stop : play}
        className={`
          w-10 h-10 rounded-md border border-zinc-600 flex items-center justify-center
          transition-all duration-75 select-none
          shadow-[0_2px_4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.05)]
          ${ButtonStyle({ active: playing, color: 'green' })}
        `}
      >
        {playing ? (
          <div className="w-3 h-3 bg-white rounded-sm" /> // Stop icon
        ) : (
          <div className="w-0 h-0 ml-0.5 border-l-[8px] border-l-white border-y-[5px] border-y-transparent" /> // Play icon
        )}
      </button>

      {/* Record */}
      <button
        onClick={record}
        className={`
          w-10 h-10 rounded-md border border-zinc-600 flex items-center justify-center
          transition-all duration-75 select-none
          shadow-[0_2px_4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.05)]
          ${ButtonStyle({ active: recording, color: 'red' })}
        `}
      >
        <div className={`w-3 h-3 rounded-full ${recording ? 'bg-white' : 'bg-red-400'}`} />
      </button>

      {/* Hold */}
      <button
        onClick={toggleHold}
        className={`
          w-10 h-10 rounded-md border border-zinc-600 flex items-center justify-center
          transition-all duration-75 select-none text-[10px] font-mono font-bold
          shadow-[0_2px_4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.05)]
          ${ButtonStyle({ active: holdMode, color: 'amber' })}
          ${holdMode ? 'text-white' : 'text-zinc-400'}
        `}
      >
        HOLD
      </button>
    </div>
  );
}
