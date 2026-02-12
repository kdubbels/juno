'use client';

import { useCallback } from 'react';
import { useCurrentChordSet, useAppState, useAppDispatch } from '@/context/AppContext';
import { useSequencerContext } from '@/context/SequencerContext';

export function StepGrid() {
  const chordSet = useCurrentChordSet();
  const state = useAppState();
  const dispatch = useAppDispatch();
  const {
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
    setStep,
    clearStep,
    setLength,
    setSwing,
    clearAll,
  } = useSequencerContext();

  const handleStepClick = useCallback((index: number) => {
    const step = steps[index];
    if (step.chordIndex !== null) {
      // Clear the step
      clearStep(index);
    } else if (state.activePad !== null) {
      // Assign the currently selected pad's chord
      setStep(index, state.activePad);
    }
  }, [steps, state.activePad, clearStep, setStep]);

  const handleLengthChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setLength(parseInt(e.target.value, 10));
  }, [setLength]);

  const handleSwingChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSwing(parseFloat(e.target.value));
  }, [setSwing]);

  const handleTempoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_TEMPO', tempo: parseInt(e.target.value, 10) });
  }, [dispatch]);

  // Display steps in rows of 16
  const rows = [];
  for (let row = 0; row < Math.ceil(length / 16); row++) {
    const rowSteps = [];
    for (let col = 0; col < 16; col++) {
      const idx = row * 16 + col;
      if (idx >= length) break;
      rowSteps.push(idx);
    }
    rows.push(rowSteps);
  }

  return (
    <div className="border border-zinc-800 rounded-lg p-3 bg-zinc-900/50">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Sequencer</span>
        <div className="flex items-center gap-3">
          {/* Length */}
          <div className="flex items-center gap-1">
            <label className="text-[10px] text-zinc-600 font-mono">LEN</label>
            <select
              value={length}
              onChange={handleLengthChange}
              className="bg-zinc-950 border border-zinc-800 rounded px-1.5 py-0.5 text-[11px] text-zinc-300 font-mono outline-none"
            >
              {[4, 8, 16, 32, 64].map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          {/* Tempo */}
          <div className="flex items-center gap-1">
            <label className="text-[10px] text-zinc-600 font-mono">BPM</label>
            <input
              type="number"
              min={40}
              max={300}
              value={state.tempo}
              onChange={handleTempoChange}
              className="bg-zinc-950 border border-zinc-800 rounded px-1.5 py-0.5 text-[11px] text-zinc-300 font-mono w-12 outline-none"
            />
          </div>

          {/* Swing */}
          <div className="flex items-center gap-1">
            <label className="text-[10px] text-zinc-600 font-mono">SWG</label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={swing}
              onChange={handleSwingChange}
              className="w-12 h-1 accent-zinc-500"
            />
            <span className="text-[10px] text-zinc-500 font-mono w-6">{Math.round(swing * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Step grid */}
      <div className="space-y-1 mb-3">
        {rows.map((rowSteps, rowIdx) => (
          <div key={rowIdx} className="flex gap-0.5">
            {rowSteps.map(idx => {
              const step = steps[idx];
              const isActive = currentStep === idx;
              const hasChord = step.chordIndex !== null;
              const chordName = hasChord ? chordSet.chords[step.chordIndex!]?.name : null;

              // Color groups of 4 for visual orientation
              const groupShade = Math.floor(idx % 16 / 4) % 2 === 0;

              return (
                <button
                  key={idx}
                  onClick={() => handleStepClick(idx)}
                  title={chordName ?? `Step ${idx + 1} (empty - select a pad first)`}
                  className={`
                    relative flex-1 h-8 min-w-0 rounded text-[8px] font-mono leading-tight
                    transition-all duration-75 select-none overflow-hidden
                    ${isActive
                      ? 'ring-1 ring-cyan-400 z-10'
                      : ''
                    }
                    ${hasChord
                      ? isActive
                        ? 'bg-cyan-500/40 text-cyan-100 border border-cyan-500/50'
                        : 'bg-violet-500/25 text-violet-200 border border-violet-500/30 hover:border-violet-400/50'
                      : isActive
                        ? 'bg-cyan-500/15 border border-cyan-500/30'
                        : groupShade
                          ? 'bg-zinc-800/60 border border-zinc-800 hover:border-zinc-600'
                          : 'bg-zinc-850/40 border border-zinc-800/60 hover:border-zinc-600'
                    }
                  `}
                >
                  {/* Step number indicator */}
                  {!hasChord && (
                    <span className="absolute inset-0 flex items-center justify-center text-zinc-700 text-[7px]">
                      {idx + 1}
                    </span>
                  )}
                  {/* Chord name */}
                  {hasChord && (
                    <span className="absolute inset-0 flex items-center justify-center px-0.5 truncate">
                      {chordName}
                    </span>
                  )}
                  {/* Playhead indicator */}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <button
            onClick={playing ? stop : play}
            className={`text-[11px] px-3 py-1 rounded font-medium transition-colors ${
              playing
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:text-white hover:border-zinc-500'
            }`}
          >
            {playing ? 'STOP' : 'PLAY'}
          </button>

          <button
            onClick={recording ? stopRecording : startRecording}
            className={`text-[11px] px-3 py-1 rounded font-medium transition-colors ${
              recording
                ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse'
                : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:text-white hover:border-zinc-500'
            }`}
          >
            {recording ? 'STOP REC' : 'REC'}
          </button>

          <button
            onClick={clearAll}
            className="text-[11px] px-3 py-1 rounded bg-zinc-800 text-zinc-500 border border-zinc-700 hover:text-zinc-300"
          >
            CLEAR
          </button>
        </div>

        <div className="text-[10px] font-mono text-zinc-600">
          {state.activePad !== null ? (
            <span className="text-zinc-400">
              Click step to assign: <span className="text-violet-400">{chordSet.chords[state.activePad]?.name}</span>
            </span>
          ) : (
            <span>Press a pad first, then click a step</span>
          )}
        </div>
      </div>
    </div>
  );
}
