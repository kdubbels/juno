'use client';

import { useRef, useCallback, useEffect } from 'react';
import { ChordVoicing, SynthParams } from '@/types';
import { SynthEngine } from '@/audio/synth-engine';
import { getPreset } from '@/data/synth-presets';

export function useAudioEngine() {
  const engineRef = useRef<SynthEngine | null>(null);
  const initializedRef = useRef(false);

  const ensureEngine = useCallback(async () => {
    if (!engineRef.current) {
      engineRef.current = new SynthEngine();
    }
    if (!initializedRef.current) {
      await engineRef.current.init();
      initializedRef.current = true;
    }
    return engineRef.current;
  }, []);

  const playChord = useCallback(async (voicing: ChordVoicing, params?: Partial<SynthParams>) => {
    const engine = await ensureEngine();
    engine.playChord(voicing, params);
  }, [ensureEngine]);

  const stopChord = useCallback(async () => {
    if (engineRef.current?.isReady()) {
      engineRef.current.stopChord();
    }
  }, []);

  const updateParams = useCallback(async (params: Partial<SynthParams>) => {
    if (engineRef.current?.isReady()) {
      engineRef.current.updateParams(params);
    }
  }, []);

  const setPreset = useCallback(async (presetId: number) => {
    const preset = getPreset(presetId);
    const params: Partial<SynthParams> = {
      preset: preset.id,
      filterCutoff: preset.filterCutoff,
      filterResonance: preset.filterResonance,
      envAttack: preset.envAttack,
      envDecay: preset.envDecay,
      envSustain: preset.envSustain,
      envRelease: preset.envRelease,
    };
    if (engineRef.current?.isReady()) {
      engineRef.current.updateParams(params);
    }
    return params;
  }, []);

  const setDelay = useCallback((time: number, feedback: number, mix: number) => {
    if (engineRef.current?.isReady()) {
      engineRef.current.setDelay(time, feedback, mix);
    }
  }, []);

  const setReverb = useCallback((decay: number, mix: number) => {
    if (engineRef.current?.isReady()) {
      engineRef.current.setReverb(decay, mix);
    }
  }, []);

  const getParams = useCallback((): SynthParams | null => {
    return engineRef.current?.getParams() ?? null;
  }, []);

  const isReady = useCallback((): boolean => {
    return engineRef.current?.isReady() ?? false;
  }, []);

  const startArp = useCallback(async (
    voicing: ChordVoicing,
    styleId: number,
    variationId: number,
    tempo: number
  ) => {
    const engine = await ensureEngine();
    engine.startArp(voicing, styleId, variationId, tempo);
  }, [ensureEngine]);

  const stopArp = useCallback(() => {
    if (engineRef.current?.isReady()) {
      engineRef.current.stopArp();
    }
  }, []);

  const setArpTempo = useCallback((bpm: number) => {
    if (engineRef.current?.isReady()) {
      engineRef.current.setArpTempo(bpm);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
        initializedRef.current = false;
      }
    };
  }, []);

  return {
    playChord,
    stopChord,
    updateParams,
    setPreset,
    setDelay,
    setReverb,
    getParams,
    isReady,
    startArp,
    stopArp,
    setArpTempo,
  };
}
