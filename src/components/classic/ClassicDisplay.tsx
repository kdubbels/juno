'use client';

import { useChordSetSelector } from '@/hooks/useChordSetSelector';
import { useAppState } from '@/context/AppContext';
import type { DisplayProps } from '@/themes/ThemeProvider';

export function ClassicDisplay({}: DisplayProps) {
  const { currentSet, genre, activeId, nextSet, prevSet } = useChordSetSelector();
  const state = useAppState();
  const activeChord = state.activePad !== null ? currentSet.chords[state.activePad] : null;

  return (
    <div className="
      relative rounded-md overflow-hidden
      bg-gradient-to-b from-[#1a2a1a] to-[#0d1a0d]
      border border-zinc-700
      shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)]
      p-3 font-mono
    ">
      {/* LCD scanline overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 4px)',
        }}
      />

      {/* Top row: set number and genre */}
      <div className="flex justify-between items-center mb-2">
        <button onClick={prevSet} className="text-green-500/60 hover:text-green-400 text-lg px-1">&lt;</button>
        <div className="text-green-400 text-xs tracking-wider">
          <span className="text-green-500">{String(activeId).padStart(3, '0')}</span>
          <span className="mx-2 text-green-600">|</span>
          <span className="text-green-400/80">{genre}</span>
        </div>
        <button onClick={nextSet} className="text-green-500/60 hover:text-green-400 text-lg px-1">&gt;</button>
      </div>

      {/* Active chord display */}
      <div className="text-center min-h-[2rem]">
        {activeChord ? (
          <div className="text-green-400 text-2xl font-bold tracking-wide drop-shadow-[0_0_4px_rgba(74,222,128,0.3)]">
            {activeChord.name}
          </div>
        ) : (
          <div className="text-green-600/40 text-sm tracking-widest">
            CHORD PLAYER
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex justify-between text-[10px] text-green-600/50 mt-2">
        <span>{state.holdMode ? 'HOLD' : ''}</span>
        <span>{state.activeStyle > 0 ? `STY ${state.activeStyle} VAR ${state.activeVariation}` : 'J-6'}</span>
      </div>
    </div>
  );
}
