'use client';

import { useCallback } from 'react';
import { useApp } from '@/context/AppContext';

export function useTransport() {
  const { state, dispatch } = useApp();

  const playing = state.sequencer.playing;
  const recording = state.sequencer.recording;

  const play = useCallback(() => {
    dispatch({ type: 'SET_PLAYING', playing: true });
  }, [dispatch]);

  const stop = useCallback(() => {
    dispatch({ type: 'SET_PLAYING', playing: false });
    dispatch({ type: 'SET_RECORDING', recording: false });
  }, [dispatch]);

  const record = useCallback(() => {
    dispatch({ type: 'SET_RECORDING', recording: !recording });
    if (!playing) {
      dispatch({ type: 'SET_PLAYING', playing: true });
    }
  }, [dispatch, playing, recording]);

  const toggleHold = useCallback(() => {
    dispatch({ type: 'SET_HOLD_MODE', enabled: !state.holdMode });
  }, [dispatch, state.holdMode]);

  return {
    playing,
    recording,
    holdMode: state.holdMode,
    play,
    stop,
    record,
    toggleHold,
  };
}
