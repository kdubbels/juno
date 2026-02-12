'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { SequencerStep } from '@/types';
import { SequencerEngine } from '@/audio/sequencer';
import { SynthEngine } from '@/audio/synth-engine';
import { useApp } from '@/context/AppContext';

export function useSequencer() {
  const { state, currentChordSet, audio } = useApp();

  const [playing, setPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [steps, setSteps] = useState<SequencerStep[]>(() =>
    Array.from({ length: 64 }, () => ({ chordIndex: null, velocity: 0.8, active: true }))
  );
  const [length, setLengthState] = useState(16);
  const [swing, setSwingState] = useState(0);

  const engineRef = useRef<SequencerEngine | null>(null);
  const synthEngineRef = useRef<SynthEngine | null>(null);

  // Keep refs to latest values for callbacks
  const stateRef = useRef(state);
  const chordSetRef = useRef(currentChordSet);

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { chordSetRef.current = currentChordSet; }, [currentChordSet]);

  // Get reference to the underlying SynthEngine from the audio hook
  // We need to access it via the hook's ensureEngine pattern
  const audioRef = useRef(audio);
  useEffect(() => { audioRef.current = audio; }, [audio]);

  const getOrCreateEngine = useCallback(async (): Promise<SequencerEngine> => {
    if (engineRef.current) return engineRef.current;

    // We need to get the SynthEngine. We'll create a temporary one via ensureEngine pattern.
    // The audio hook's playChord triggers init, so let's make a dummy call to ensure init
    const dummyChord = chordSetRef.current.chords[0];
    if (dummyChord && !audioRef.current.isReady()) {
      // This will init the engine
      await audioRef.current.playChord(dummyChord);
      await audioRef.current.stopChord();
    }

    // Access the SynthEngine directly - we need the internal reference
    // Since we can't access it directly, we'll create our own SynthEngine for the sequencer
    // Actually, let's use a different approach: store the SynthEngine when it's created
    if (!synthEngineRef.current) {
      synthEngineRef.current = new SynthEngine();
      await synthEngineRef.current.init();
    }

    const seq = new SequencerEngine();
    seq.init(synthEngineRef.current, {
      onStepChange: (step: number) => {
        setCurrentStep(step);
      },
      getChord: (chordIndex: number) => {
        return chordSetRef.current.chords[chordIndex];
      },
      getParams: () => {
        return stateRef.current.synthParams;
      },
      getActiveStyle: () => {
        return stateRef.current.activeStyle;
      },
      getActiveVariation: () => {
        return stateRef.current.activeVariation;
      },
    });

    engineRef.current = seq;
    return seq;
  }, []);

  const play = useCallback(async () => {
    const seq = await getOrCreateEngine();
    seq.setTempo(stateRef.current.tempo);
    seq.start();
    setPlaying(true);
  }, [getOrCreateEngine]);

  const stop = useCallback(() => {
    engineRef.current?.stop();
    setPlaying(false);
    setRecording(false);
    setCurrentStep(-1);
  }, []);

  const startRecording = useCallback(async () => {
    const seq = await getOrCreateEngine();
    seq.setTempo(stateRef.current.tempo);
    seq.startRecording();
    setPlaying(true);
    setRecording(true);
  }, [getOrCreateEngine]);

  const stopRecording = useCallback(() => {
    engineRef.current?.stopRecording();
    setRecording(false);
    // Refresh steps from engine
    if (engineRef.current) {
      setSteps(engineRef.current.getSteps());
    }
  }, []);

  const recordChord = useCallback((chordIndex: number) => {
    engineRef.current?.recordChord(chordIndex);
    // Refresh steps
    if (engineRef.current) {
      setSteps(engineRef.current.getSteps());
    }
  }, []);

  const setStep = useCallback((index: number, chordIndex: number | null) => {
    if (engineRef.current) {
      engineRef.current.setStep(index, chordIndex);
      setSteps(engineRef.current.getSteps());
    } else {
      setSteps(prev => {
        const next = [...prev];
        next[index] = { chordIndex, velocity: 0.8, active: chordIndex !== null };
        return next;
      });
    }
  }, []);

  const clearStep = useCallback((index: number) => {
    if (engineRef.current) {
      engineRef.current.clearStep(index);
      setSteps(engineRef.current.getSteps());
    } else {
      setSteps(prev => {
        const next = [...prev];
        next[index] = { chordIndex: null, velocity: 0.8, active: true };
        return next;
      });
    }
  }, []);

  const setLength = useCallback((len: number) => {
    const clamped = Math.max(1, Math.min(64, len));
    setLengthState(clamped);
    engineRef.current?.setLength(clamped);
  }, []);

  const setSwing = useCallback((amount: number) => {
    const clamped = Math.max(0, Math.min(1, amount));
    setSwingState(clamped);
    engineRef.current?.setSwing(clamped);
  }, []);

  const clearAll = useCallback(() => {
    engineRef.current?.clearAllSteps();
    setSteps(Array.from({ length: 64 }, () => ({ chordIndex: null, velocity: 0.8, active: true })));
  }, []);

  // Sync tempo changes to the sequencer engine
  useEffect(() => {
    engineRef.current?.setTempo(state.tempo);
  }, [state.tempo]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      synthEngineRef.current?.dispose();
    };
  }, []);

  return {
    playing,
    recording,
    currentStep,
    steps,
    length,
    swing,
    play,
    stop,
    startRecording,
    stopRecording,
    recordChord,
    setStep,
    clearStep,
    setLength,
    setSwing,
    clearAll,
  };
}
