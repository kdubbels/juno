'use client';

import { useChordSetSelector } from '@/hooks/useChordSetSelector';
import { useAppState } from '@/context/AppContext';
import type { DisplayProps } from '@/themes/ThemeProvider';

export function MinimalDisplay({}: DisplayProps) {
  const { currentSet, genre, activeId, nextSet, prevSet } = useChordSetSelector();
  const state = useAppState();
  const activeChord = state.activePad !== null ? currentSet.chords[state.activePad] : null;

  return (
    <div className="border border-zinc-800 rounded p-3 bg-zinc-950 font-mono">
      <div className="flex items-center justify-between mb-2">
        <button onClick={prevSet} className="text-zinc-500 hover:text-white px-2">&larr;</button>
        <span className="text-sm text-zinc-400">
          Set {activeId} / {genre}
        </span>
        <button onClick={nextSet} className="text-zinc-500 hover:text-white px-2">&rarr;</button>
      </div>
      <div className="text-center text-xl font-bold text-white min-h-[2rem]">
        {activeChord ? activeChord.name : '---'}
      </div>
      <div className="flex items-center justify-center gap-3 mt-1 text-xs">
        {state.holdMode && <span className="text-amber-500">HOLD</span>}
        {state.activeStyle > 0 && (
          <span className="text-violet-400">ARP {state.activeStyle}:{state.activeVariation} {state.tempo}BPM</span>
        )}
      </div>
    </div>
  );
}
