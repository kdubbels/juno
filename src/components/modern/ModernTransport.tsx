'use client';

import { useTransport } from '@/hooks/useTransport';
import type { TransportProps } from '@/themes/ThemeProvider';

export function ModernTransport({}: TransportProps) {
  const { playing, recording, holdMode, play, stop, record, toggleHold } = useTransport();

  return (
    <div className="flex items-center gap-2">
      {/* Play/Stop */}
      <button
        onClick={playing ? stop : play}
        className={`
          w-10 h-10 rounded-xl flex items-center justify-center
          transition-all duration-150
          ${playing
            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
            : 'bg-white/5 text-zinc-400 border border-white/10 hover:bg-white/10 hover:text-white'
          }
        `}
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <rect x="2" y="2" width="10" height="10" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <path d="M3 1.5L12 7L3 12.5V1.5Z" />
          </svg>
        )}
      </button>

      {/* Record */}
      <button
        onClick={record}
        className={`
          w-10 h-10 rounded-xl flex items-center justify-center
          transition-all duration-150
          ${recording
            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
            : 'bg-white/5 text-zinc-400 border border-white/10 hover:bg-white/10 hover:text-white'
          }
        `}
      >
        <div className={`w-3 h-3 rounded-full ${recording ? 'bg-red-400 animate-pulse' : 'bg-current'}`} />
      </button>

      {/* Hold */}
      <button
        onClick={toggleHold}
        className={`
          h-10 px-4 rounded-xl flex items-center justify-center
          text-xs font-semibold tracking-wider
          transition-all duration-150
          ${holdMode
            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            : 'bg-white/5 text-zinc-400 border border-white/10 hover:bg-white/10 hover:text-white'
          }
        `}
      >
        HOLD
      </button>
    </div>
  );
}
