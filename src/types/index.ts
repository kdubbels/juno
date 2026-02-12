// Musical types
export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export interface ChordVoicing {
  name: string;           // Display name e.g. "Cadd9", "Dm7"
  root: NoteName;
  quality: string;        // Raw quality string for display
  bass?: NoteName;        // For slash chords e.g. "C/E" -> bass = 'E'
  midiNotes: number[];    // MIDI note numbers for the voicing
  frequencies: number[];  // Pre-calculated frequencies for Web Audio
}

export interface ChordSet {
  id: number;             // 1-100
  genre: string;          // "Pop", "Jazz", "Blues", etc.
  chords: ChordVoicing[]; // Always 12 chords (one per pad)
}

// Synth parameter types
export interface SynthParams {
  preset: number;         // 0-63
  filterCutoff: number;   // 0-1 normalized
  filterResonance: number;// 0-1 normalized
  envAttack: number;      // 0-1 normalized
  envDecay: number;       // 0-1 normalized
  envSustain: number;     // 0-1 normalized
  envRelease: number;     // 0-1 normalized
  delayTime: number;      // 0-1 normalized
  delayFeedback: number;  // 0-1 normalized
  delayMix: number;       // 0-1 normalized
  reverbDecay: number;    // 0-1 normalized
  reverbMix: number;      // 0-1 normalized
}

// Sequencer types
export interface SequencerStep {
  chordIndex: number | null; // Index into current chord set (0-11), null = rest
  styleVariation?: number;   // Optional style override per step
  velocity: number;          // 0-1
  active: boolean;           // Whether this step plays
}

export interface Pattern {
  id: number;
  name: string;
  steps: SequencerStep[];    // Up to 64 steps
  length: number;            // Active step count (1-64)
  tempo: number;             // BPM
  swing: number;             // 0-1
}

export interface SequencerState {
  playing: boolean;
  recording: boolean;
  currentStep: number;
  currentPattern: number;    // 0-63
  patterns: Pattern[];
}

// Arpeggiator types
export interface ArpStyle {
  id: number;               // 1-9
  name: string;
  variations: ArpVariation[];
}

export interface ArpVariation {
  id: number;               // 1-12
  pattern: number[];        // Note indices within chord
  rhythm: number[];         // Duration ratios
  name: string;
}

// Theme type
export type ThemeName = 'classic' | 'modern' | 'minimal';

// App state
export interface AppState {
  activeChordSet: number;   // 1-100
  activeStyle: number;      // 0 = off, 1-9 = style
  activeVariation: number;  // 1-12
  synthParams: SynthParams;
  sequencer: SequencerState;
  holdMode: boolean;
  shuffleEnabled: boolean;
}
