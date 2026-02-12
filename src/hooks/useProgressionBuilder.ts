'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';

export function useProgressionBuilder() {
  const { state, currentChordSet, audio } = useApp();

  const [progression, setProgression] = useState<number[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [buildMode, setBuildMode] = useState(false);

  const playIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentStepRef = useRef(-1);
  const isPlayingRef = useRef(false);
  const progressionRef = useRef<number[]>([]);

  // Keep refs in sync
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    progressionRef.current = progression;
  }, [progression]);

  const addChord = useCallback((padIndex: number) => {
    setProgression(prev => [...prev, padIndex]);
  }, []);

  const removeChord = useCallback((index: number) => {
    setProgression(prev => prev.filter((_, i) => i !== index));
  }, []);

  const reorder = useCallback((fromIndex: number, toIndex: number) => {
    setProgression(prev => {
      const next = [...prev];
      const [item] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, item);
      return next;
    });
  }, []);

  // Store latest deps in refs so the recursive scheduler can access them
  const stateRef = useRef(state);
  const chordSetRef = useRef(currentChordSet);
  const audioRef = useRef(audio);

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { chordSetRef.current = currentChordSet; }, [currentChordSet]);
  useEffect(() => { audioRef.current = audio; }, [audio]);

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    setCurrentStep(-1);
    currentStepRef.current = -1;

    if (playIntervalRef.current) {
      clearTimeout(playIntervalRef.current);
      playIntervalRef.current = null;
    }

    audioRef.current.stopChord();
    audioRef.current.stopArp();
  }, []);

  const clear = useCallback(() => {
    stopPlayback();
    setProgression([]);
  }, [stopPlayback]);

  const playStep = useCallback((stepIndex: number) => {
    const prog = progressionRef.current;
    const s = stateRef.current;
    const cs = chordSetRef.current;
    const a = audioRef.current;

    if (prog.length === 0 || !isPlayingRef.current) return;

    const chordIndex = prog[stepIndex];
    const chord = cs.chords[chordIndex];
    if (chord) {
      if (s.activeStyle > 0) {
        a.startArp(chord, s.activeStyle, s.activeVariation, s.tempo);
      } else {
        a.playChord(chord, s.synthParams);
      }
    }

    currentStepRef.current = stepIndex;
    setCurrentStep(stepIndex);
  }, []);

  // Use a ref for the schedule function to allow recursive calls without
  // violating the hooks immutability rule
  const scheduleLoopRef = useRef<() => void>(() => {});

  useEffect(() => {
    scheduleLoopRef.current = () => {
      if (!isPlayingRef.current) return;

      const s = stateRef.current;
      const stepDuration = (60 / s.tempo) * 1000;

      playIntervalRef.current = setTimeout(() => {
        if (!isPlayingRef.current) return;

        const prog = progressionRef.current;
        if (prog.length === 0) {
          stopPlayback();
          return;
        }

        const nextStep = (currentStepRef.current + 1) % prog.length;
        playStep(nextStep);
        scheduleLoopRef.current();
      }, stepDuration);
    };
  }, [stopPlayback, playStep]);

  const play = useCallback(() => {
    if (progression.length === 0) return;

    setIsPlaying(true);
    isPlayingRef.current = true;

    // Play first step immediately
    playStep(0);
    scheduleLoopRef.current();
  }, [progression.length, playStep]);

  const toggleBuildMode = useCallback(() => {
    setBuildMode(prev => !prev);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (playIntervalRef.current) {
        clearTimeout(playIntervalRef.current);
      }
    };
  }, []);

  return {
    progression,
    setProgression,
    isPlaying,
    currentStep,
    buildMode,
    addChord,
    removeChord,
    reorder,
    clear,
    play,
    stop: stopPlayback,
    toggleBuildMode,
  };
}
