import { ChordVoicing, SynthParams } from '@/types';
import { getArpStyle } from '@/data/arp-styles';
import { SynthVoice } from './voice';

/**
 * Arpeggiator engine that plays chord notes in patterns.
 *
 * Uses the Web Audio look-ahead scheduling pattern for sample-accurate timing:
 * A setInterval polls frequently, and schedules notes slightly ahead of time
 * using the AudioContext's high-precision clock.
 *
 * Pattern note indices:
 *   -1 = play all notes (full chord hit)
 *   0..N = index into the chord's notes (wraps with octave if index >= chord length)
 */
export class Arpeggiator {
  private ctx: AudioContext | null = null;
  private voices: SynthVoice[] = [];
  private destination: AudioNode | null = null;

  private intervalId: ReturnType<typeof setInterval> | null = null;
  private currentStepIndex = 0;
  private nextNoteTime = 0;

  private activeChord: ChordVoicing | null = null;
  private activeStyleId = 0;
  private activeVariationId = 1;
  private tempo = 120; // BPM
  private params: SynthParams | null = null;

  private running = false;

  private static readonly SCHEDULE_AHEAD = 0.1; // seconds to schedule ahead
  private static readonly LOOKAHEAD_MS = 25; // how often to check (ms)
  private static readonly MAX_ARP_VOICES = 6;

  init(ctx: AudioContext, destination: AudioNode): void {
    this.ctx = ctx;
    this.destination = destination;

    // Create a pool of voices for the arpeggiator
    for (let i = 0; i < Arpeggiator.MAX_ARP_VOICES; i++) {
      this.voices.push(new SynthVoice(ctx, destination));
    }
  }

  /**
   * Start arpeggiating a chord with the given style and variation.
   */
  start(
    chord: ChordVoicing,
    styleId: number,
    variationId: number,
    tempo: number,
    params: SynthParams
  ): void {
    this.stop(); // Stop any current arpeggio

    this.activeChord = chord;
    this.activeStyleId = styleId;
    this.activeVariationId = variationId;
    this.tempo = tempo;
    this.params = params;
    this.currentStepIndex = 0;
    this.running = true;

    if (!this.ctx) return;

    this.nextNoteTime = this.ctx.currentTime;
    this.intervalId = setInterval(() => this.scheduler(), Arpeggiator.LOOKAHEAD_MS);
  }

  /**
   * Stop the current arpeggio.
   */
  stop(): void {
    this.running = false;

    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    // Release all voices
    for (const voice of this.voices) {
      if (voice.isActive() && this.params) {
        voice.noteOff(this.params);
      }
    }

    this.activeChord = null;
  }

  setTempo(bpm: number): void {
    this.tempo = bpm;
  }

  updateParams(params: SynthParams): void {
    this.params = params;
  }

  isRunning(): boolean {
    return this.running;
  }

  dispose(): void {
    this.stop();
    for (const voice of this.voices) {
      voice.dispose();
    }
    this.voices = [];
  }

  /**
   * The scheduler loop: looks ahead and schedules notes that fall within
   * the schedule window.
   */
  private scheduler(): void {
    if (!this.ctx || !this.running || !this.activeChord) return;

    const style = getArpStyle(this.activeStyleId);
    if (!style) return;

    const variation = style.variations.find(v => v.id === this.activeVariationId);
    if (!variation) return;

    while (this.nextNoteTime < this.ctx.currentTime + Arpeggiator.SCHEDULE_AHEAD) {
      this.scheduleNote(variation.pattern, variation.rhythm, this.nextNoteTime);
      this.advanceStep(variation.rhythm);
    }
  }

  /**
   * Schedule a single note (or chord) at the given time.
   */
  private scheduleNote(pattern: number[], rhythm: number[], time: number): void {
    if (!this.activeChord || !this.params) return;

    const noteIndex = pattern[this.currentStepIndex % pattern.length];
    const chordNotes = this.activeChord.frequencies;

    if (noteIndex === -1) {
      // Play all notes (full chord hit)
      const count = Math.min(chordNotes.length, this.voices.length);
      for (let i = 0; i < count; i++) {
        this.playVoiceAt(i, chordNotes[i], time, rhythm);
      }
    } else {
      // Play single note - wrap index with octave transposition
      const actualIndex = noteIndex % chordNotes.length;
      const octaveShift = Math.floor(noteIndex / chordNotes.length);
      const freq = chordNotes[actualIndex] * Math.pow(2, octaveShift);

      // Find an available voice (round-robin through first 2 for single notes)
      const voiceIdx = this.currentStepIndex % 2;
      this.playVoiceAt(voiceIdx, freq, time, rhythm);
    }
  }

  private playVoiceAt(voiceIdx: number, frequency: number, time: number, rhythm: number[]): void {
    if (voiceIdx >= this.voices.length || !this.params || !this.ctx) return;

    const voice = this.voices[voiceIdx];

    // Stop previous note on this voice
    if (voice.isActive()) {
      voice.noteOff(this.params);
    }

    // Calculate note duration: use 80% of the step duration for note-on, leaving a gap
    const stepDuration = this.getStepDuration(rhythm);
    const noteDuration = stepDuration * 0.8;

    // Use a short attack for arpeggiated notes
    const arpParams: SynthParams = {
      ...this.params,
      envAttack: Math.min(this.params.envAttack, 0.05),
      envRelease: Math.min(this.params.envRelease, 0.15),
    };

    // Schedule note on
    // We use setTimeout relative to audio context time for the noteOn
    const delay = Math.max(0, (time - this.ctx.currentTime) * 1000);
    setTimeout(() => {
      if (!this.running) return;
      voice.noteOn(frequency, 0.7, arpParams);

      // Schedule note off
      setTimeout(() => {
        if (voice.isActive() && this.params) {
          voice.noteOff(arpParams);
        }
      }, noteDuration * 1000);
    }, delay);
  }

  /**
   * Get the duration of the current step in seconds.
   */
  private getStepDuration(rhythm: number[]): number {
    const beatDuration = 60 / this.tempo; // seconds per beat
    const rhythmIndex = this.currentStepIndex % rhythm.length;
    return rhythm[rhythmIndex] * beatDuration;
  }

  /**
   * Advance to the next step and update the next note time.
   */
  private advanceStep(rhythm: number[]): void {
    const stepDuration = this.getStepDuration(rhythm);
    this.nextNoteTime += stepDuration;
    this.currentStepIndex++;
  }
}
