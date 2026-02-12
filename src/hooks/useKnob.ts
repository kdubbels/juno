'use client';

import { useCallback, useRef } from 'react';
import { SynthParams } from '@/types';
import { useApp } from '@/context/AppContext';

export function useKnob(param: keyof SynthParams) {
  const { state, dispatch, audio } = useApp();
  const value = state.synthParams[param];
  const dragging = useRef(false);
  const startY = useRef(0);
  const startValue = useRef(0);

  const onChange = useCallback((newValue: number) => {
    const clamped = Math.max(0, Math.min(1, newValue));
    dispatch({ type: 'SET_SYNTH_PARAM', param, value: clamped });
    audio.updateParams({ [param]: clamped });
  }, [dispatch, param, audio]);

  const onDragStart = useCallback((clientY: number) => {
    dragging.current = true;
    startY.current = clientY;
    startValue.current = value;
  }, [value]);

  const onDragMove = useCallback((clientY: number) => {
    if (!dragging.current) return;
    const delta = (startY.current - clientY) / 200; // 200px = full range
    onChange(startValue.current + delta);
  }, [onChange]);

  const onDragEnd = useCallback(() => {
    dragging.current = false;
  }, []);

  // Display value as percentage
  const displayValue = Math.round(value * 100);

  return {
    value,
    displayValue,
    onChange,
    onDragStart,
    onDragMove,
    onDragEnd,
  };
}
