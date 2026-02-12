'use client';

import { useTransport } from '@/hooks/useTransport';
import type { TransportProps } from '@/themes/ThemeProvider';

export function MinimalTransport({}: TransportProps) {
  const { playing, recording, holdMode, play, stop, record, toggleHold } = useTransport();

  return (
    <div className="flex items-center gap-2 font-mono text-sm">
      <button
        onClick={playing ? stop : play}
        className={`px-3 py-1.5 rounded border ${
          playing
            ? 'bg-green-900 border-green-700 text-green-300'
            : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500'
        }`}
      >
        {playing ? 'STOP' : 'PLAY'}
      </button>

      <button
        onClick={record}
        className={`px-3 py-1.5 rounded border ${
          recording
            ? 'bg-red-900 border-red-700 text-red-300'
            : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500'
        }`}
      >
        REC
      </button>

      <button
        onClick={toggleHold}
        className={`px-3 py-1.5 rounded border ${
          holdMode
            ? 'bg-amber-900 border-amber-700 text-amber-300'
            : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500'
        }`}
      >
        HOLD
      </button>
    </div>
  );
}
