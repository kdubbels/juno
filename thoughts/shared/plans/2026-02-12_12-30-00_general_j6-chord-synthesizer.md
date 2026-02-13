# Roland J-6 Chord Synthesizer Web App - Implementation Plan

## Overview

Build a Next.js/TypeScript/Tailwind web application that reproduces the functionality and UX of the Roland AIRA Compact J-6 Chord Synthesizer. The app generates chord progressions from the J-6's 100 predefined chord sets, features full Web Audio API synthesis with JUNO-60-style sound, and offers three visual themes on separate routes: skeuomorphic (`/classic`), modern (`/modern`), and functional (`/minimal`).

## Current State Analysis

- Empty project directory at `/Users/kristofer.dubbels/Sites/chord-generator/`
- No existing code or dependencies
- All 100 chord sets have been extracted from the official Roland manual

## Desired End State

A fully functional web synthesizer that:
- Plays chords from 100 preset chord sets via 12 interactive pads
- Generates audio using Web Audio API (JUNO-60-style subtractive synthesis)
- Provides real-time filter, envelope, delay, and reverb controls via knobs
- Offers 9 arpeggiator styles with 12 variations each
- Includes a simple chord progression builder (Phase 1) and full 64-step sequencer (Phase 2)
- Three visual themes accessible via `/classic`, `/modern`, `/minimal` routes
- All themes share the same audio engine and chord data

### Verification:
- All 100 chord sets load and display correctly
- Pressing any pad produces audible synthesized chord
- Knob controls audibly affect the sound in real-time
- Chord progressions can be built and played back in a loop
- All three routes render with distinct visual themes
- The app is responsive and performs well (no audio glitches)

## What We're NOT Doing

- MIDI I/O (no physical MIDI connectivity)
- Audio chaining / sync I/O
- DAW integration / USB audio interface mode
- Exact JUNO-60 ACB modeling (we'll approximate with Web Audio API)
- Mobile app / PWA (web-only for now)
- User accounts or cloud storage (local storage only)
- Pattern export to audio files

## Implementation Approach

**Architecture**: Shared headless logic layer (audio engine, chord data, sequencer state) with a theme provider that swaps visual components per route. React Context for global state (active chord set, synth params, sequencer state). Web Audio API graph for synthesis.

**Component Pattern**: Each interactive element (Pad, Knob, Transport, Display) has a `use[Component]` hook for logic and three themed visual components that consume it.

---

## Phase 1: Project Setup, Data Layer & Types

### Overview
Bootstrap the Next.js project with TypeScript and Tailwind. Define all TypeScript types and create the chord set data module containing all 100 chord sets.

### Changes Required:

#### 1. Project Initialization
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

#### 2. TypeScript Types
**File**: `src/types/index.ts`

```typescript
// Musical types
export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export type ChordQuality =
  | 'major' | 'minor' | 'dim' | 'aug' | 'sus2' | 'sus4'
  | 'maj7' | 'min7' | 'dom7' | '7#9' | 'dim7' | 'aug7'
  | 'maj9' | 'min9' | 'dom9' | 'add9' | 'madd9'
  | '6' | 'min6' | '5' | 'm7b5'
  | 'maj7#11' | 'min11' | 'dom13' | 'maj13'
  // ... extend as needed for J-6's chord vocabulary

export interface ChordVoicing {
  name: string;           // Display name e.g. "Cadd9", "Dm7"
  root: NoteName;
  quality: string;        // Raw quality string for display
  bass?: NoteName;        // For slash chords e.g. "C/E" -> bass = 'E'
  midiNotes: number[];    // MIDI note numbers for the voicing (4 voices)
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
  pattern: number[];        // Note indices within chord (e.g., [0,1,2,3,2,1])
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
```

#### 3. Chord Set Data
**File**: `src/data/chord-sets.ts`

This file contains all 100 chord sets extracted from the Roland manual. Each chord name will be parsed into a `ChordVoicing` with MIDI notes calculated from the chord name.

```typescript
import { ChordSet } from '@/types';

// Raw chord set definitions - chord names as strings
const rawChordSets: Array<{ id: number; genre: string; chords: string[] }> = [
  { id: 1, genre: 'Pop', chords: ['Cadd9', 'C#M9/C', 'Dm7', 'D#M7', 'Cadd9/E', 'FM9', 'Dadd9/F#', 'Em7/G', 'Fm6/G#', 'FM/A', 'Gm/A#', 'G/B'] },
  { id: 2, genre: 'Pop', chords: ['CM9', 'C#dim7', 'Dm9', 'D#dim7', 'Em7', 'FM9', 'F#m7b5', 'F/A', 'G#dim7', 'Am9', 'C/A#', 'Bm7b5'] },
  // ... all 100 chord sets (full data will be populated from the extracted manual data)
  { id: 100, genre: 'Modern', chords: ['CM9', 'Cm9', 'Dm9', 'Dm6/9', 'CM9/E', 'Dm9/F', 'D9/F#', 'Gsus13', 'G13b9', 'AbMaj13', 'AbDimM7', 'BbM13'] },
];

export const chordSets: ChordSet[] = rawChordSets.map(parseChordSet);
```

#### 4. Chord Parser Utility
**File**: `src/lib/chord-parser.ts`

Parses chord name strings (e.g., "Cadd9", "F#m7b5", "Dm9/F") into structured `ChordVoicing` objects with correct MIDI note numbers.

```typescript
export function parseChordName(name: string): ChordVoicing { ... }
export function chordToMidiNotes(root: NoteName, quality: string, bass?: NoteName): number[] { ... }
export function midiToFrequency(midi: number): number { ... }
```

Key logic:
- Parse root note from chord name (C, C#, D, etc.)
- Extract quality (maj7, m7, dim7, add9, sus2, etc.)
- Detect slash chord bass note (after "/")
- Calculate 4-voice MIDI voicing based on chord quality
- Convert MIDI notes to frequencies using `440 * 2^((n-69)/12)`

#### 5. Genre Data
**File**: `src/data/genres.ts`

```typescript
export const genres = [
  'Pop', 'Jazz', 'Blues', 'Trad Maj', 'Trad Min', 'Trad Min 2',
  'Pop Min', 'Jazz Min', 'Oct Stack', '4th Stack', '5th Stack',
  'Utility', 'Pop/Synth', 'Cinematic', 'Cinematic/Synthwave',
  'Cinematic/House', 'New Age/Cinematic', 'Synthwave', 'Synthwave/House',
  'Trance', 'House', 'Jazz House', 'House/Techno', 'Techno',
  'EDM', 'Gospel/R&B', 'Lofi R&B', 'Funk', 'Neo Soul', 'Neo-Soul',
  'Jazz/Bossa', 'Bossa Nova', 'Classical', 'Modern'
] as const;

export function getChordSetsByGenre(genre: string): ChordSet[] { ... }
```

### Success Criteria:

#### Automated Verification:
- [x] Project builds successfully: `npm run build`
- [x] TypeScript compiles with no errors: `npx tsc --noEmit`
- [x] All 100 chord sets are defined in the data module
- [x] Chord parser correctly parses all chord name formats found in the data
- [x] Unit tests pass for chord parser: `npm test`

#### Manual Verification:
- [ ] `npm run dev` starts the development server
- [ ] Navigating to localhost shows the Next.js default page

**Implementation Note**: After completing this phase, pause for manual confirmation before proceeding.

---

## Phase 2: Web Audio Engine

### Overview
Build the core audio synthesis engine using Web Audio API. Implements a JUNO-60-inspired subtractive synthesizer with 4-voice polyphony, filter, ADSR envelope, delay, and reverb.

### Changes Required:

#### 1. Audio Context Manager
**File**: `src/audio/context.ts`

Singleton AudioContext manager with lazy initialization (requires user gesture).

```typescript
export class AudioContextManager {
  private static instance: AudioContext | null = null;

  static get(): AudioContext {
    if (!this.instance) {
      this.instance = new AudioContext();
    }
    return this.instance;
  }

  static async resume(): Promise<void> {
    const ctx = this.get();
    if (ctx.state === 'suspended') await ctx.resume();
  }
}
```

#### 2. JUNO-60 Style Voice
**File**: `src/audio/voice.ts`

Single voice consisting of:
- **2 oscillators**: Saw + Pulse (with PWM) - classic JUNO-60 architecture
- **Low-pass filter**: 24dB/oct (2-pole cascaded) with resonance
- **ADSR envelope**: Controls both amplitude and filter cutoff
- **VCA**: Final amplitude control

```typescript
export class SynthVoice {
  private osc1: OscillatorNode;    // Sawtooth
  private osc2: OscillatorNode;    // Pulse (via PeriodicWave)
  private filter: BiquadFilterNode;
  private vca: GainNode;
  private envelope: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) { ... }

  noteOn(frequency: number, velocity: number, params: SynthParams): void { ... }
  noteOff(): void { ... }
  updateParams(params: SynthParams): void { ... }
  dispose(): void { ... }
}
```

#### 3. Polyphonic Synth Engine
**File**: `src/audio/synth-engine.ts`

Manages 4 voices for chord playback, plus effects chain.

```typescript
export class SynthEngine {
  private voices: SynthVoice[];
  private delayNode: DelayNode;
  private delayFeedback: GainNode;
  private delayMix: GainNode;
  private convolver: ConvolverNode;  // Reverb
  private reverbMix: GainNode;
  private masterGain: GainNode;

  constructor() { ... }

  playChord(voicing: ChordVoicing, params: SynthParams): void { ... }
  stopChord(): void { ... }
  updateParams(params: SynthParams): void { ... }
  setDelay(time: number, feedback: number, mix: number): void { ... }
  setReverb(decay: number, mix: number): void { ... }
}
```

Audio signal chain:
```
Voices (x4) → Filter → Envelope → VCA → Dry/Wet Split
                                          ├→ Delay → Delay Mix
                                          ├→ Reverb → Reverb Mix
                                          └→ Dry
                                          All → Master Gain → Destination
```

#### 4. Reverb Impulse Generator
**File**: `src/audio/reverb.ts`

Generate reverb impulse response programmatically (no sample files needed).

```typescript
export function createReverbImpulse(
  ctx: AudioContext,
  duration: number,
  decay: number
): AudioBuffer { ... }
```

#### 5. Synth Presets
**File**: `src/data/synth-presets.ts`

64 presets with different oscillator mix, filter, and envelope settings inspired by classic JUNO-60 patches.

```typescript
export interface SynthPreset {
  id: number;
  name: string;
  osc1Type: 'sawtooth' | 'square';
  osc2Type: 'sawtooth' | 'square';
  oscMix: number;
  pulseWidth: number;
  filterCutoff: number;
  filterResonance: number;
  envAttack: number;
  envDecay: number;
  envSustain: number;
  envRelease: number;
  filterEnvAmount: number;
}

export const synthPresets: SynthPreset[] = [
  { id: 0, name: 'Warm Pad', ... },
  { id: 1, name: 'Bright Strings', ... },
  // ... 64 presets
];
```

#### 6. Audio Engine React Hook
**File**: `src/hooks/useAudioEngine.ts`

```typescript
export function useAudioEngine() {
  // Lazy init AudioContext on first user interaction
  // Expose: playChord, stopChord, updateParams, setPreset
  // Handle cleanup on unmount
}
```

### Success Criteria:

#### Automated Verification:
- [x] TypeScript compiles with no errors: `npx tsc --noEmit`
- [x] Build succeeds: `npm run build`
- [x] Unit tests for frequency calculation pass
- [x] Unit tests for chord-to-MIDI conversion pass

#### Manual Verification:
- [ ] Creating a temporary test page that plays a chord produces audible sound
- [ ] Changing filter cutoff audibly changes the tone
- [ ] Delay effect produces echoes
- [ ] Reverb effect adds spaciousness
- [ ] No audio clicks or pops during chord transitions

**Implementation Note**: Pause here for manual audio testing before proceeding.

---

## Phase 3: Core UI Components & State Management

### Overview
Build theme-agnostic logic hooks and the three themed component sets (classic/modern/minimal). All themes share the same state management and audio engine.

### Changes Required:

#### 1. App State Management
**File**: `src/context/AppContext.tsx`

React Context + useReducer for global app state.

```typescript
export const AppContext = createContext<AppContextType>(/*...*/);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const audioEngine = useAudioEngine();

  // Memoized value with state + dispatch + audio
  return <AppContext.Provider value={...}>{children}</AppContext.Provider>;
}
```

#### 2. Logic Hooks (Theme-Agnostic)

**File**: `src/hooks/usePad.ts`
```typescript
export function usePad(padIndex: number) {
  // Returns: { chord, isActive, onPress, onRelease }
  // Handles: chord lookup, audio trigger, hold mode, active state
}
```

**File**: `src/hooks/useKnob.ts`
```typescript
export function useKnob(param: keyof SynthParams, min: number, max: number) {
  // Returns: { value, onChange, displayValue }
  // Handles: drag interaction, value mapping, parameter updates
}
```

**File**: `src/hooks/useTransport.ts`
```typescript
export function useTransport() {
  // Returns: { playing, recording, play, stop, record, tempo, setTempo }
}
```

**File**: `src/hooks/useChordSetSelector.ts`
```typescript
export function useChordSetSelector() {
  // Returns: { currentSet, genre, setChordSet, nextSet, prevSet, setsByGenre }
}
```

#### 3. Theme System
**File**: `src/themes/ThemeProvider.tsx`

```typescript
type ThemeName = 'classic' | 'modern' | 'minimal';

interface ThemeComponents {
  Pad: React.ComponentType<PadProps>;
  Knob: React.ComponentType<KnobProps>;
  Display: React.ComponentType<DisplayProps>;
  Transport: React.ComponentType<TransportProps>;
  Layout: React.ComponentType<LayoutProps>;
}

const themes: Record<ThemeName, ThemeComponents> = {
  classic: { Pad: ClassicPad, Knob: ClassicKnob, ... },
  modern: { Pad: ModernPad, Knob: ModernKnob, ... },
  minimal: { Pad: MinimalPad, Knob: MinimalKnob, ... },
};
```

#### 4. Classic Theme Components (Skeuomorphic)
**Directory**: `src/components/classic/`

- `ClassicPad.tsx` - Rubber-textured pads with realistic press animation, LED indicators
- `ClassicKnob.tsx` - Photorealistic rotary knob with pointer, shadow, rotation
- `ClassicDisplay.tsx` - LCD-style green/amber display with dot-matrix font
- `ClassicTransport.tsx` - Hardware-style play/stop/rec buttons
- `ClassicLayout.tsx` - Dark panel with hardware-like grid layout, metallic accents

Visual approach: CSS gradients, box-shadows, transforms for 3D depth. Dark gray/black chassis with ROLAND branding feel.

#### 5. Modern Theme Components
**Directory**: `src/components/modern/`

- `ModernPad.tsx` - Clean rounded rectangles with gradient fills, smooth hover/press states
- `ModernKnob.tsx` - Minimal arc/ring control with value indicator
- `ModernDisplay.tsx` - Clean typography with subtle glass-morphism
- `ModernTransport.tsx` - Minimal icon buttons with micro-interactions
- `ModernLayout.tsx` - Card-based layout with subtle shadows, light/dark mode support

Visual approach: Tailwind utilities, subtle animations, glass-morphism, modern color palette.

#### 6. Minimal Theme Components
**Directory**: `src/components/minimal/`

- `MinimalPad.tsx` - Simple bordered buttons with chord name labels
- `MinimalKnob.tsx` - Range slider or simple number input
- `MinimalDisplay.tsx` - Plain text readout
- `MinimalTransport.tsx` - Standard HTML buttons with icons
- `MinimalLayout.tsx` - Clean grid layout, standard web app feel

Visual approach: Functional, accessible, minimal styling. Focus on information density.

#### 7. Shared UI Components
**Directory**: `src/components/shared/`

- `ChordDisplay.tsx` - Shows chord name, notes, optional piano/guitar diagram
- `SequencerGrid.tsx` - Step grid display (used across themes with theme-specific styling)
- `GenreSelector.tsx` - Dropdown/list for browsing chord sets by genre
- `PresetSelector.tsx` - Synth preset browser

#### 8. Page Routes
**File**: `src/app/classic/page.tsx`
```typescript
export default function ClassicPage() {
  return (
    <AppProvider>
      <ThemeProvider theme="classic">
        <Synthesizer />
      </ThemeProvider>
    </AppProvider>
  );
}
```

**File**: `src/app/modern/page.tsx` - Same pattern with "modern" theme
**File**: `src/app/minimal/page.tsx` - Same pattern with "minimal" theme
**File**: `src/app/page.tsx` - Landing page with links to all three themes

#### 9. Main Synthesizer Component
**File**: `src/components/Synthesizer.tsx`

Theme-agnostic orchestrator that uses the theme context to render the correct components:

```typescript
export function Synthesizer() {
  const { Pad, Knob, Display, Transport, Layout } = useTheme();
  const chordSet = useChordSetSelector();

  return (
    <Layout>
      <Display chordSet={chordSet} />
      <div className="pad-grid">
        {Array.from({ length: 12 }, (_, i) => (
          <Pad key={i} index={i} />
        ))}
      </div>
      <div className="controls">
        <Knob param="filterCutoff" label="FILTER" />
        <Knob param="envAttack" label="ENVELOPE" />
        <Knob param="delayMix" label="DELAY" />
        <Knob param="reverbMix" label="REVERB" />
      </div>
      <Transport />
    </Layout>
  );
}
```

### Success Criteria:

#### Automated Verification:
- [x] TypeScript compiles: `npx tsc --noEmit`
- [x] Build succeeds: `npm run build`
- [x] ESLint passes: `npm run lint`
- [x] All three routes resolve without errors

#### Manual Verification:
- [ ] `/classic` renders skeuomorphic UI with all controls
- [ ] `/modern` renders clean modern UI with all controls
- [ ] `/minimal` renders functional UI with all controls
- [ ] Pressing pads plays chords on all three themes
- [ ] Knobs respond to mouse drag and affect sound
- [ ] Chord set can be changed and pads update accordingly
- [ ] Genre filtering works to browse chord sets
- [ ] Hold mode keeps chord playing after pad release

**Implementation Note**: This is the largest phase. Pause for thorough manual testing across all three themes.

---

## Phase 4: Arpeggiator / Style System

### Overview
Implement the 9 arpeggiator styles with 12 variations each. When a style is active, pressing a pad triggers a rhythmic pattern of the chord's notes instead of a static chord.

### Changes Required:

#### 1. Arpeggiator Engine
**File**: `src/audio/arpeggiator.ts`

```typescript
export class Arpeggiator {
  private intervalId: number | null = null;
  private currentNoteIndex: number = 0;

  start(chord: ChordVoicing, style: ArpStyle, variation: number, tempo: number): void { ... }
  stop(): void { ... }
  setTempo(bpm: number): void { ... }
}
```

#### 2. Style Definitions
**File**: `src/data/arp-styles.ts`

9 styles approximating the J-6's arpeggiator modes:

```typescript
export const arpStyles: ArpStyle[] = [
  { id: 1, name: 'Up', variations: [...] },           // Notes ascending
  { id: 2, name: 'Down', variations: [...] },         // Notes descending
  { id: 3, name: 'Up-Down', variations: [...] },      // Bounce
  { id: 4, name: 'Random', variations: [...] },       // Random note order
  { id: 5, name: 'Chord Strum', variations: [...] },  // Quick strum effect
  { id: 6, name: 'Rhythmic', variations: [...] },     // Rhythmic chord hits
  { id: 7, name: 'Bass + Chord', variations: [...] }, // Bass note then chord
  { id: 8, name: 'Broken', variations: [...] },       // Broken chord patterns
  { id: 9, name: 'Sequence', variations: [...] },     // Melodic sequence
];
```

Each style has 12 variations with different rhythmic subdivisions, note patterns, and accent patterns.

#### 3. Style/Variation Knob Integration
Update the knob controls and state to include style and variation selection.

### Success Criteria:

#### Automated Verification:
- [x] TypeScript compiles: `npx tsc --noEmit`
- [x] Build succeeds: `npm run build`

#### Manual Verification:
- [ ] Selecting a style and pressing a pad plays an arpeggiated pattern
- [ ] All 9 styles produce distinct patterns
- [ ] Changing variation within a style changes the rhythmic feel
- [ ] Style follows tempo changes in real-time
- [ ] Turning style off returns to static chord playback

**Implementation Note**: Pause for manual testing of all arpeggiator styles.

---

## Phase 5: Simple Progression Builder

### Overview
Allow users to select chords from a chord set and arrange them into a progression that loops. This is the simplified sequencer mode.

### Changes Required:

#### 1. Progression Builder Hook
**File**: `src/hooks/useProgressionBuilder.ts`

```typescript
export function useProgressionBuilder() {
  // Returns: { progression, addChord, removeChord, reorder, clear, play, stop, isPlaying, tempo, setTempo }
  // Progression: array of chord indices from current chord set
  // Playback: loops through progression at set tempo
}
```

#### 2. Progression Builder UI Component
**File**: `src/components/shared/ProgressionBuilder.tsx`

- Horizontal list of selected chords with drag-to-reorder
- Add chord by pressing a pad while in "build" mode
- Remove chord by clicking X on a chord chip
- Play/Stop button to loop the progression
- Tempo slider
- Clear button

Each theme will style this differently using the theme system.

#### 3. Progression Storage
**File**: `src/lib/storage.ts`

Local storage persistence for saved progressions:

```typescript
export function saveProgression(name: string, chordSetId: number, chordIndices: number[]): void { ... }
export function loadProgressions(): SavedProgression[] { ... }
export function deleteProgression(id: string): void { ... }
```

### Success Criteria:

#### Automated Verification:
- [x] TypeScript compiles: `npx tsc --noEmit`
- [x] Build succeeds: `npm run build`

#### Manual Verification:
- [ ] Can add chords to progression by pressing pads
- [ ] Progression displays as ordered chord chips
- [ ] Play button loops through the chord progression
- [ ] Tempo control changes playback speed
- [ ] Can reorder chords via drag-and-drop
- [ ] Can remove individual chords
- [ ] Progressions persist across page reloads (localStorage)

**Implementation Note**: Pause for manual testing of the progression builder.

---

## Phase 6: Full 64-Step Sequencer

### Overview
Add the complete step sequencer with 64 steps, step editing, pattern storage, and recording mode.

### Changes Required:

#### 1. Sequencer Engine
**File**: `src/audio/sequencer.ts`

```typescript
export class SequencerEngine {
  private schedulerInterval: number | null = null;
  private nextStepTime: number = 0;
  private currentStep: number = 0;

  start(): void { ... }
  stop(): void { ... }
  setStep(index: number, chord: number | null): void { ... }
  setLength(length: number): void { ... }
  setTempo(bpm: number): void { ... }
  setSwing(amount: number): void { ... }

  // Recording mode
  startRecording(): void { ... }
  stopRecording(): void { ... }
  recordChord(chordIndex: number): void { ... }
}
```

Uses the Web Audio API scheduling technique (lookahead + scheduler) for tight timing.

#### 2. Sequencer Hook
**File**: `src/hooks/useSequencer.ts`

```typescript
export function useSequencer() {
  // Returns: { state, play, stop, record, setStep, clearStep, setLength, setTempo, setSwing, currentStep }
}
```

#### 3. Step Grid Component
**File**: `src/components/shared/StepGrid.tsx`

- 64-step grid (displayed as 4 rows of 16, or scrollable)
- Each step shows assigned chord name or empty
- Click step to assign currently selected chord
- Visual playhead indicator
- Step length selector (1-64)
- Active step highlighting during playback

#### 4. Pattern Management
- 64 pattern slots
- Copy/paste patterns
- Pattern chaining (play patterns in sequence)
- Save/load to localStorage

### Success Criteria:

#### Automated Verification:
- [x] TypeScript compiles: `npx tsc --noEmit`
- [x] Build succeeds: `npm run build`

#### Manual Verification:
- [ ] Can click steps to assign chords
- [ ] Sequencer plays back with correct timing
- [ ] Recording mode captures pad presses as steps
- [ ] Step length can be adjusted (1-64)
- [ ] Tempo control works smoothly
- [ ] Swing adds rhythmic feel
- [ ] Playhead indicator moves accurately
- [ ] Pattern slots save and recall correctly
- [ ] No timing drift during extended playback

**Implementation Note**: Pause for thorough testing of sequencer timing and recording accuracy.

---

## Testing Strategy

### Unit Tests:
- Chord parser: all chord name formats → correct MIDI notes
- Frequency calculation: MIDI → Hz conversion accuracy
- State reducer: all action types produce correct state transitions
- Arpeggiator: pattern generation for all 9 styles

### Integration Tests:
- Audio engine: chord playback → parameter changes → no errors
- Theme switching: all three themes render without errors
- Progression builder: add/remove/reorder/playback flow
- Sequencer: record/playback/edit cycle

### Manual Testing Steps:
1. Play through all 100 chord sets - verify each set loads 12 chords
2. Test all knob controls on each theme
3. Verify arpeggiator styles sound musically correct
4. Record a 16-step sequence and verify playback
5. Test progression builder save/load cycle
6. Test responsive layout on different screen sizes

## Performance Considerations

- **Audio scheduling**: Use Web Audio API's precise timing (`currentTime` + lookahead) rather than `setInterval` for sequencer
- **Voice recycling**: Reuse oscillator nodes where possible to avoid GC pressure
- **Knob rendering**: Use `requestAnimationFrame` for smooth knob rotation, debounce parameter updates
- **Chord data**: Pre-calculate all MIDI notes and frequencies at build time, not runtime
- **Theme components**: Lazy load theme-specific component bundles per route

## File Structure Summary

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Root layout
│   ├── classic/page.tsx            # Skeuomorphic theme
│   ├── modern/page.tsx             # Modern theme
│   └── minimal/page.tsx            # Functional theme
├── audio/
│   ├── context.ts                  # AudioContext manager
│   ├── voice.ts                    # Single synth voice
│   ├── synth-engine.ts             # Polyphonic engine + effects
│   ├── arpeggiator.ts              # Arp pattern player
│   ├── sequencer.ts                # Step sequencer engine
│   └── reverb.ts                   # Impulse response generator
├── components/
│   ├── Synthesizer.tsx             # Main orchestrator
│   ├── classic/                    # Skeuomorphic components
│   │   ├── ClassicPad.tsx
│   │   ├── ClassicKnob.tsx
│   │   ├── ClassicDisplay.tsx
│   │   ├── ClassicTransport.tsx
│   │   └── ClassicLayout.tsx
│   ├── modern/                     # Modern components
│   │   ├── ModernPad.tsx
│   │   ├── ModernKnob.tsx
│   │   ├── ModernDisplay.tsx
│   │   ├── ModernTransport.tsx
│   │   └── ModernLayout.tsx
│   ├── minimal/                    # Functional components
│   │   ├── MinimalPad.tsx
│   │   ├── MinimalKnob.tsx
│   │   ├── MinimalDisplay.tsx
│   │   ├── MinimalTransport.tsx
│   │   └── MinimalLayout.tsx
│   └── shared/                     # Theme-agnostic components
│       ├── ChordDisplay.tsx
│       ├── SequencerGrid.tsx
│       ├── ProgressionBuilder.tsx
│       ├── GenreSelector.tsx
│       └── PresetSelector.tsx
├── context/
│   └── AppContext.tsx               # Global state
├── data/
│   ├── chord-sets.ts               # All 100 chord sets
│   ├── genres.ts                   # Genre definitions
│   ├── synth-presets.ts            # 64 synth presets
│   └── arp-styles.ts              # 9 arp styles × 12 variations
├── hooks/
│   ├── useAudioEngine.ts
│   ├── usePad.ts
│   ├── useKnob.ts
│   ├── useTransport.ts
│   ├── useChordSetSelector.ts
│   ├── useProgressionBuilder.ts
│   └── useSequencer.ts
├── lib/
│   ├── chord-parser.ts            # Chord name → MIDI notes
│   └── storage.ts                 # localStorage persistence
├── themes/
│   └── ThemeProvider.tsx           # Theme switching system
└── types/
    └── index.ts                   # All TypeScript types
```

## References

- Roland J-6 Chord Set List: https://static.roland.com/manuals/J-6_manual_v102/eng/28645807.html
- Roland J-6 Manual: https://static.roland.com/manuals/J-6_manual_v102/eng/
- J-6 Chord Visualizer: https://rolandj6.com/
- Web Audio API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
