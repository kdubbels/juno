'use client';

import { useCallback, useContext } from 'react';
import { useApp } from '@/context/AppContext';
import { useProgression } from '@/context/ProgressionContext';
import { createContext } from 'react';

// Optional sequencer recording callback - set by SequencerProvider
// Using a simple context to avoid circular dependency
export const SeqRecordContext = createContext<((chordIndex: number) => void) | null>(null);

export function usePad(padIndex: number) {
  const { state, dispatch, currentChordSet, audio } = useApp();
  const { buildMode, addChord } = useProgression();
  const seqRecord = useContext(SeqRecordContext);

  const chord = currentChordSet.chords[padIndex];
  const isActive = state.activePad === padIndex;

  const onPress = useCallback(async () => {
    if (!chord) return;

    // If build mode is on, add this chord to the progression
    if (buildMode) {
      addChord(padIndex);
    }

    // If sequencer is recording, record this chord
    if (seqRecord) {
      seqRecord(padIndex);
    }

    if (state.activeStyle > 0) {
      await audio.startArp(chord, state.activeStyle, state.activeVariation, state.tempo);
    } else {
      await audio.playChord(chord, state.synthParams);
    }

    dispatch({ type: 'SET_ACTIVE_PAD', index: padIndex });
  }, [chord, audio, state.synthParams, state.activeStyle, state.activeVariation, state.tempo, dispatch, padIndex, buildMode, addChord, seqRecord]);

  const onRelease = useCallback(async () => {
    if (state.holdMode) return;

    if (state.activeStyle > 0) {
      audio.stopArp();
    } else {
      await audio.stopChord();
    }

    dispatch({ type: 'SET_ACTIVE_PAD', index: null });
  }, [audio, state.holdMode, state.activeStyle, dispatch]);

  return { chord, isActive, onPress, onRelease };
}
