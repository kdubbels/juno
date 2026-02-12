'use client';

import { useState, useRef, useCallback } from 'react';
import { useCurrentChordSet, useAppState, useAppDispatch } from '@/context/AppContext';
import { useProgression } from '@/context/ProgressionContext';
import { saveProgression, loadProgressions, deleteProgression, SavedProgression } from '@/lib/storage';

export function ProgressionBuilder() {
  const chordSet = useCurrentChordSet();
  const state = useAppState();
  const dispatch = useAppDispatch();
  const {
    progression,
    setProgression,
    isPlaying,
    currentStep,
    buildMode,
    removeChord,
    reorder,
    clear,
    play,
    stop,
    toggleBuildMode,
  } = useProgression();

  const [showSaved, setShowSaved] = useState(false);
  const [savedProgressions, setSavedProgressions] = useState<SavedProgression[]>([]);
  const [saveName, setSaveName] = useState('');

  // Drag state
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const handleDragStart = useCallback((index: number) => {
    dragItem.current = index;
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    dragOverItem.current = index;
  }, []);

  const handleDrop = useCallback(() => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      reorder(dragItem.current, dragOverItem.current);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  }, [reorder]);

  const handleSave = useCallback(() => {
    if (progression.length === 0 || !saveName.trim()) return;
    saveProgression(saveName.trim(), state.activeChordSet, progression, state.tempo);
    setSaveName('');
  }, [progression, saveName, state.activeChordSet, state.tempo]);

  const handleLoadList = useCallback(() => {
    setSavedProgressions(loadProgressions());
    setShowSaved(prev => !prev);
  }, []);

  const handleLoadProgression = useCallback((saved: SavedProgression) => {
    stop();
    if (saved.chordSetId !== state.activeChordSet) {
      dispatch({ type: 'SET_CHORD_SET', id: saved.chordSetId });
    }
    dispatch({ type: 'SET_TEMPO', tempo: saved.tempo });
    setProgression(saved.chordIndices);
    setShowSaved(false);
  }, [stop, state.activeChordSet, dispatch, setProgression]);

  const handleDelete = useCallback((id: string) => {
    deleteProgression(id);
    setSavedProgressions(loadProgressions());
  }, []);

  const handleTempoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_TEMPO', tempo: parseInt(e.target.value, 10) });
  }, [dispatch]);

  return (
    <div className="border border-zinc-800 rounded-lg p-3 bg-zinc-900/50">
      {/* Header row */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Progression</span>
          <button
            onClick={toggleBuildMode}
            className={`text-[10px] px-2 py-0.5 rounded-full font-medium transition-colors ${
              buildMode
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-zinc-800 text-zinc-500 border border-zinc-700 hover:text-zinc-300'
            }`}
          >
            {buildMode ? 'BUILD ON' : 'BUILD'}
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          {/* Tempo */}
          <label className="text-[10px] text-zinc-600 font-mono">BPM</label>
          <input
            type="range"
            min={40}
            max={300}
            value={state.tempo}
            onChange={handleTempoChange}
            className="w-16 h-1 accent-zinc-500"
          />
          <span className="text-[10px] font-mono text-zinc-400 w-7 text-right">{state.tempo}</span>
        </div>
      </div>

      {/* Chord chips */}
      <div className="flex flex-wrap gap-1.5 min-h-[2.5rem] p-2 rounded bg-zinc-950/50 border border-zinc-800 mb-2">
        {progression.length === 0 ? (
          <span className="text-[11px] text-zinc-600 italic">
            {buildMode ? 'Press pads to add chords...' : 'Enable BUILD to add chords'}
          </span>
        ) : (
          progression.map((chordIdx, i) => {
            const chord = chordSet.chords[chordIdx];
            if (!chord) return null;
            return (
              <div
                key={`${i}-${chordIdx}`}
                draggable
                onDragStart={() => handleDragStart(i)}
                onDragOver={(e) => handleDragOver(e, i)}
                onDrop={handleDrop}
                className={`
                  group flex items-center gap-1 px-2 py-1 rounded text-xs font-mono
                  cursor-grab active:cursor-grabbing select-none transition-all
                  ${currentStep === i
                    ? 'bg-violet-500/30 text-violet-200 border border-violet-500/40 ring-1 ring-violet-500/20'
                    : 'bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-zinc-500'
                  }
                `}
              >
                <span>{chord.name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeChord(i);
                  }}
                  className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity ml-0.5"
                >
                  x
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <button
            onClick={isPlaying ? stop : play}
            disabled={progression.length === 0}
            className={`text-[11px] px-3 py-1 rounded font-medium transition-colors ${
              isPlaying
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : progression.length > 0
                  ? 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:text-white hover:border-zinc-500'
                  : 'bg-zinc-800/50 text-zinc-600 border border-zinc-800 cursor-not-allowed'
            }`}
          >
            {isPlaying ? 'STOP' : 'PLAY'}
          </button>

          <button
            onClick={clear}
            disabled={progression.length === 0}
            className="text-[11px] px-3 py-1 rounded bg-zinc-800 text-zinc-500 border border-zinc-700 hover:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            CLEAR
          </button>
        </div>

        {/* Save/Load */}
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={saveName}
            onChange={e => setSaveName(e.target.value)}
            placeholder="Name..."
            className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-[11px] text-zinc-300 w-20 outline-none focus:border-zinc-600 placeholder-zinc-700"
          />
          <button
            onClick={handleSave}
            disabled={progression.length === 0 || !saveName.trim()}
            className="text-[11px] px-2 py-1 rounded bg-zinc-800 text-zinc-500 border border-zinc-700 hover:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            SAVE
          </button>
          <button
            onClick={handleLoadList}
            className="text-[11px] px-2 py-1 rounded bg-zinc-800 text-zinc-500 border border-zinc-700 hover:text-zinc-300"
          >
            LOAD
          </button>
        </div>
      </div>

      {/* Saved progressions panel */}
      {showSaved && (
        <div className="mt-2 border-t border-zinc-800 pt-2 max-h-32 overflow-y-auto">
          {savedProgressions.length === 0 ? (
            <span className="text-[11px] text-zinc-600 italic">No saved progressions</span>
          ) : (
            <div className="space-y-1">
              {savedProgressions.map(saved => (
                <div key={saved.id} className="flex items-center justify-between text-[11px] py-0.5">
                  <button
                    onClick={() => handleLoadProgression(saved)}
                    className="text-zinc-400 hover:text-white truncate max-w-[60%] text-left"
                  >
                    {saved.name} <span className="text-zinc-600">(Set {saved.chordSetId}, {saved.chordIndices.length} chords)</span>
                  </button>
                  <button
                    onClick={() => handleDelete(saved.id)}
                    className="text-zinc-600 hover:text-red-400 px-1"
                  >
                    del
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
