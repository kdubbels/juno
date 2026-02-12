'use client';

import { createContext, useContext, useReducer, useMemo, type ReactNode } from 'react';
import { AppState, SynthParams, ChordSet } from '@/types';
import { chordSets, getChordSet } from '@/data/chord-sets';
import { useAudioEngine } from '@/hooks/useAudioEngine';

// ── Actions ──

type Action =
  | { type: 'SET_CHORD_SET'; id: number }
  | { type: 'SET_SYNTH_PARAM'; param: keyof SynthParams; value: number }
  | { type: 'SET_SYNTH_PARAMS'; params: Partial<SynthParams> }
  | { type: 'SET_ACTIVE_PAD'; index: number | null }
  | { type: 'SET_HOLD_MODE'; enabled: boolean }
  | { type: 'SET_STYLE'; style: number }
  | { type: 'SET_VARIATION'; variation: number }
  | { type: 'SET_PLAYING'; playing: boolean }
  | { type: 'SET_RECORDING'; recording: boolean }
  | { type: 'SET_TEMPO'; tempo: number };

// ── State ──

interface ExtendedState extends AppState {
  activePad: number | null;
  tempo: number;
}

const initialSynthParams: SynthParams = {
  preset: 0,
  filterCutoff: 0.7,
  filterResonance: 0.2,
  envAttack: 0.01,
  envDecay: 0.3,
  envSustain: 0.6,
  envRelease: 0.3,
  delayTime: 0.3,
  delayFeedback: 0.3,
  delayMix: 0.0,
  reverbDecay: 0.5,
  reverbMix: 0.0,
};

const initialState: ExtendedState = {
  activeChordSet: 1,
  activeStyle: 0,
  activeVariation: 1,
  synthParams: initialSynthParams,
  sequencer: {
    playing: false,
    recording: false,
    currentStep: 0,
    currentPattern: 0,
    patterns: [],
  },
  holdMode: false,
  shuffleEnabled: false,
  activePad: null,
  tempo: 120,
};

// ── Reducer ──

function appReducer(state: ExtendedState, action: Action): ExtendedState {
  switch (action.type) {
    case 'SET_CHORD_SET':
      return { ...state, activeChordSet: action.id };
    case 'SET_SYNTH_PARAM':
      return {
        ...state,
        synthParams: { ...state.synthParams, [action.param]: action.value },
      };
    case 'SET_SYNTH_PARAMS':
      return {
        ...state,
        synthParams: { ...state.synthParams, ...action.params },
      };
    case 'SET_ACTIVE_PAD':
      return { ...state, activePad: action.index };
    case 'SET_HOLD_MODE':
      return { ...state, holdMode: action.enabled };
    case 'SET_STYLE':
      return { ...state, activeStyle: action.style };
    case 'SET_VARIATION':
      return { ...state, activeVariation: action.variation };
    case 'SET_PLAYING':
      return {
        ...state,
        sequencer: { ...state.sequencer, playing: action.playing },
      };
    case 'SET_RECORDING':
      return {
        ...state,
        sequencer: { ...state.sequencer, recording: action.recording },
      };
    case 'SET_TEMPO':
      return { ...state, tempo: action.tempo };
    default:
      return state;
  }
}

// ── Context Type ──

interface AppContextType {
  state: ExtendedState;
  dispatch: React.Dispatch<Action>;
  currentChordSet: ChordSet;
  allChordSets: ChordSet[];
  audio: ReturnType<typeof useAudioEngine>;
}

const AppContext = createContext<AppContextType | null>(null);

// ── Provider ──

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const audio = useAudioEngine();

  const currentChordSet = useMemo(
    () => getChordSet(state.activeChordSet) ?? chordSets[0],
    [state.activeChordSet]
  );

  const value = useMemo(
    () => ({ state, dispatch, currentChordSet, allChordSets: chordSets, audio }),
    [state, currentChordSet, audio]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// ── Hook ──

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

// Convenience hooks
export function useAppState() {
  return useApp().state;
}

export function useAppDispatch() {
  return useApp().dispatch;
}

export function useCurrentChordSet() {
  return useApp().currentChordSet;
}

export function useAudio() {
  return useApp().audio;
}
