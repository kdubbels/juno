'use client';

import { useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import { synthPresets } from '@/data/synth-presets';

export function PresetSelector() {
  const { state, dispatch, audio } = useApp();

  const handleChange = useCallback(async (presetId: number) => {
    const params = await audio.setPreset(presetId);
    if (params) {
      dispatch({ type: 'SET_SYNTH_PARAMS', params });
    }
  }, [audio, dispatch]);

  return (
    <select
      value={state.synthParams.preset}
      onChange={(e) => handleChange(Number(e.target.value))}
      className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-sm text-zinc-300 font-mono"
    >
      {synthPresets.map(p => (
        <option key={p.id} value={p.id}>
          {p.id}. {p.name}
        </option>
      ))}
    </select>
  );
}
