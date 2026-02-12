'use client';

import { useAppState, useAppDispatch, useAudio } from '@/context/AppContext';
import { arpStyles } from '@/data/arp-styles';

export function StyleSelector() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const audio = useAudio();

  const handleStyleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const styleId = parseInt(e.target.value, 10);
    dispatch({ type: 'SET_STYLE', style: styleId });

    // Stop any running arpeggiator when changing style
    audio.stopArp();
  };

  const handleVariationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const variation = parseInt(e.target.value, 10);
    dispatch({ type: 'SET_VARIATION', variation });
  };

  const handleTempoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tempo = parseInt(e.target.value, 10);
    dispatch({ type: 'SET_TEMPO', tempo });
    audio.setArpTempo(tempo);
  };

  const activeStyle = arpStyles.find(s => s.id === state.activeStyle);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Style selector */}
      <select
        value={state.activeStyle}
        onChange={handleStyleChange}
        className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-300 outline-none focus:border-zinc-500"
      >
        <option value={0}>Style: OFF</option>
        {arpStyles.map(style => (
          <option key={style.id} value={style.id}>
            {style.id}. {style.name}
          </option>
        ))}
      </select>

      {/* Variation selector - only shown when a style is active */}
      {state.activeStyle > 0 && activeStyle && (
        <select
          value={state.activeVariation}
          onChange={handleVariationChange}
          className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-300 outline-none focus:border-zinc-500"
        >
          {activeStyle.variations.map(v => (
            <option key={v.id} value={v.id}>
              Var {v.id}
            </option>
          ))}
        </select>
      )}

      {/* Tempo control - only shown when a style is active */}
      {state.activeStyle > 0 && (
        <div className="flex items-center gap-1.5">
          <label className="text-xs text-zinc-500 font-mono">BPM</label>
          <input
            type="number"
            min={40}
            max={300}
            value={state.tempo}
            onChange={handleTempoChange}
            className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-300 w-16 outline-none focus:border-zinc-500 font-mono"
          />
        </div>
      )}
    </div>
  );
}
