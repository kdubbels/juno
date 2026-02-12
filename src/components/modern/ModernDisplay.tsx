'use client';

import { useChordSetSelector } from '@/hooks/useChordSetSelector';
import { useAppState } from '@/context/AppContext';
import type { DisplayProps } from '@/themes/ThemeProvider';

export function ModernDisplay({}: DisplayProps) {
  const { currentSet, genre, activeId, nextSet, prevSet } = useChordSetSelector();
  const state = useAppState();
  const activeChord = state.activePad !== null ? currentSet.chords[state.activePad] : null;

  return (
    <div className="
      rounded-2xl overflow-hidden
      bg-white/5 backdrop-blur-md
      border border-white/10
      p-4
    ">
      {/* Chord set navigation */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={prevSet}
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M8 2L4 6L8 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <div className="text-center">
          <div className="text-xs text-zinc-500 font-medium">{genre}</div>
          <div className="text-lg font-semibold text-zinc-200">Set {activeId}</div>
        </div>

        <button
          onClick={nextSet}
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M4 2L8 6L4 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Active chord */}
      <div className="text-center min-h-[3rem] flex items-center justify-center">
        {activeChord ? (
          <div className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
            {activeChord.name}
          </div>
        ) : (
          <div className="text-zinc-600 text-sm">Press a pad to play</div>
        )}
      </div>

      {/* Status */}
      {(state.holdMode || state.activeStyle > 0) && (
        <div className="mt-2 flex items-center justify-center gap-2">
          {state.holdMode && (
            <span className="text-[10px] font-medium bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">
              HOLD
            </span>
          )}
          {state.activeStyle > 0 && (
            <span className="text-[10px] font-medium bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full">
              ARP {state.activeStyle}:{state.activeVariation}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
