import { ChordVoicing, SynthParams, SequencerStep } from '@/types';
import { SynthEngine } from './synth-engine';

export interface SequencerCallbacks {
  onStepChange: (step: number) => void;
  getChord: (chordIndex: number) => ChordVoicing | undefined;
  getParams: () => SynthParams;
  getActiveStyle: () => number;
  getActiveVariation: () => number;
}

function createEmptyStep(): SequencerStep {
  return { chordIndex: null, velocity: 0.8, active: true };
}

/**
 * 64-step sequencer engine with Web Audio look-ahead scheduling.
 *
 * Uses the standard Web Audio scheduling pattern:
 * - A setInterval timer runs frequently (~25ms)
 * - It schedules events slightly ahead of current time
 * - This gives sample-accurate timing without blocking the main thread
 */
export class SequencerEngine {
  private engine: SynthEngine | null = null;
  private callbacks: SequencerCallbacks | null = null;

  private schedulerInterval: ReturnType<typeof setInterval> | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private playing = false;
  private recording = false;

  // Pattern data
  private steps: SequencerStep[] = [];
  private length = 16; // active step count
  private tempo = 120;
  private swing = 0; // 0-1

  private static readonly SCHEDULE_AHEAD = 0.1;
  private static readonly LOOKAHEAD_MS = 25;

  constructor() {
    this.steps = Array.from({ length: 64 }, createEmptyStep);
  }

  init(engine: SynthEngine, callbacks: SequencerCallbacks): void {
    this.engine = engine;
    this.callbacks = callbacks;
  }

  start(): void {
    if (this.playing || !this.engine) return;

    this.playing = true;
    this.currentStep = -1; // Will advance to 0 on first tick
    this.nextStepTime = 0; // Will be set on first scheduler call

    this.schedulerInterval = setInterval(() => this.scheduler(), SequencerEngine.LOOKAHEAD_MS);
  }

  stop(): void {
    this.playing = false;
    this.recording = false;

    if (this.schedulerInterval !== null) {
      clearInterval(this.schedulerInterval);
      this.schedulerInterval = null;
    }

    this.engine?.stopChord();
    this.engine?.stopArp();
    this.callbacks?.onStepChange(-1);
  }

  startRecording(): void {
    this.recording = true;
    if (!this.playing) {
      this.start();
    }
  }

  stopRecording(): void {
    this.recording = false;
  }

  isRecording(): boolean {
    return this.recording;
  }

  isPlaying(): boolean {
    return this.playing;
  }

  /**
   * Record a chord at the current step position.
   */
  recordChord(chordIndex: number): void {
    if (!this.recording) return;
    const step = this.currentStep >= 0 ? this.currentStep : 0;
    this.steps[step] = {
      chordIndex,
      velocity: 0.8,
      active: true,
    };
  }

  setStep(index: number, chordIndex: number | null): void {
    if (index < 0 || index >= 64) return;
    this.steps[index] = {
      chordIndex,
      velocity: 0.8,
      active: chordIndex !== null,
    };
  }

  clearStep(index: number): void {
    if (index < 0 || index >= 64) return;
    this.steps[index] = createEmptyStep();
  }

  getSteps(): SequencerStep[] {
    return [...this.steps];
  }

  getLength(): number {
    return this.length;
  }

  setLength(length: number): void {
    this.length = Math.max(1, Math.min(64, length));
  }

  getTempo(): number {
    return this.tempo;
  }

  setTempo(bpm: number): void {
    this.tempo = Math.max(40, Math.min(300, bpm));
  }

  getSwing(): number {
    return this.swing;
  }

  setSwing(amount: number): void {
    this.swing = Math.max(0, Math.min(1, amount));
  }

  getCurrentStep(): number {
    return this.currentStep;
  }

  clearAllSteps(): void {
    this.steps = Array.from({ length: 64 }, createEmptyStep);
  }

  /**
   * Copy all pattern data for saving.
   */
  exportPattern(): { steps: SequencerStep[]; length: number; tempo: number; swing: number } {
    return {
      steps: this.steps.map(s => ({ ...s })),
      length: this.length,
      tempo: this.tempo,
      swing: this.swing,
    };
  }

  /**
   * Load pattern data.
   */
  importPattern(data: { steps: SequencerStep[]; length: number; tempo: number; swing: number }): void {
    this.steps = data.steps.map(s => ({ ...s }));
    while (this.steps.length < 64) {
      this.steps.push(createEmptyStep());
    }
    this.length = data.length;
    this.tempo = data.tempo;
    this.swing = data.swing;
  }

  dispose(): void {
    this.stop();
  }

  private scheduler(): void {
    if (!this.playing || !this.engine || !this.callbacks) return;

    // Get audio context time from the engine
    const ctx = this.engine.getAudioContext();
    if (!ctx) return;
    const currentTime = ctx.currentTime;

    // Initialize nextStepTime if first call
    if (this.nextStepTime === 0) {
      this.nextStepTime = currentTime;
    }

    while (this.nextStepTime < currentTime + SequencerEngine.SCHEDULE_AHEAD) {
      this.advanceAndPlay();
    }
  }

  private advanceAndPlay(): void {
    if (!this.engine || !this.callbacks) return;

    // Advance step
    this.currentStep = (this.currentStep + 1) % this.length;
    this.callbacks.onStepChange(this.currentStep);

    // Get step data
    const step = this.steps[this.currentStep];

    if (step.active && step.chordIndex !== null) {
      const chord = this.callbacks.getChord(step.chordIndex);
      if (chord) {
        const styleId = this.callbacks.getActiveStyle();
        if (styleId > 0) {
          this.engine.startArp(chord, styleId, this.callbacks.getActiveVariation(), this.tempo);
        } else {
          const params = this.callbacks.getParams();
          this.engine.playChord(chord, params);
        }
      }
    } else {
      // Rest step - stop any playing sound
      this.engine.stopChord();
      this.engine.stopArp();
    }

    // Calculate next step time with swing
    const beatDuration = 60 / this.tempo;
    const stepDuration = beatDuration / 4; // 16th note steps

    // Swing: delay even-numbered steps
    let swingOffset = 0;
    if (this.swing > 0 && this.currentStep % 2 === 1) {
      swingOffset = stepDuration * this.swing * 0.5; // Up to 50% of step duration
    }

    this.nextStepTime += stepDuration + swingOffset;
  }
}
