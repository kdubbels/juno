import { ChordVoicing, SynthParams } from '@/types';
import { AudioContextManager } from './context';
import { SynthVoice } from './voice';
import { createReverbImpulse } from './reverb';
import { Arpeggiator } from './arpeggiator';

const MAX_VOICES = 6; // Support up to 6 simultaneous notes

/**
 * Polyphonic synth engine with JUNO-60-style voices and effects.
 *
 * Signal chain:
 *   Voices → voiceBus → dryGain ──────────────────┐
 *                     → delayInput → delay → feedback ─→ delayMix ─┐
 *                     → reverbInput → convolver → reverbMix ───────┤
 *                                                                   ├→ masterGain → destination
 */
export class SynthEngine {
  private ctx: AudioContext | null = null;
  private voices: SynthVoice[] = [];
  private initialized = false;

  // Signal routing
  private voiceBus: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private masterGain: GainNode | null = null;

  // Delay effect
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayMix: GainNode | null = null;
  private delayInput: GainNode | null = null;

  // Reverb effect
  private convolver: ConvolverNode | null = null;
  private reverbMix: GainNode | null = null;
  private reverbInput: GainNode | null = null;

  // Arpeggiator
  private arpeggiator: Arpeggiator = new Arpeggiator();

  private currentParams: SynthParams = {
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

  /**
   * Initialize the audio engine. Must be called from a user gesture handler.
   */
  async init(): Promise<void> {
    if (this.initialized) return;

    await AudioContextManager.resume();
    this.ctx = AudioContextManager.get();

    // Create master output
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.8;
    this.masterGain.connect(this.ctx.destination);

    // Voice bus - all voices feed into this
    this.voiceBus = this.ctx.createGain();
    this.voiceBus.gain.value = 1.0;

    // Dry signal path
    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 1.0;
    this.voiceBus.connect(this.dryGain);
    this.dryGain.connect(this.masterGain);

    // Delay effect
    this.setupDelay();

    // Reverb effect
    this.setupReverb();

    // Create voice pool
    for (let i = 0; i < MAX_VOICES; i++) {
      this.voices.push(new SynthVoice(this.ctx, this.voiceBus));
    }

    // Initialize arpeggiator with its own voice pool connected to the same bus
    this.arpeggiator.init(this.ctx, this.voiceBus);

    this.initialized = true;
  }

  private setupDelay(): void {
    if (!this.ctx || !this.masterGain || !this.voiceBus) return;

    this.delayInput = this.ctx.createGain();
    this.delayInput.gain.value = 1.0;

    this.delayNode = this.ctx.createDelay(2.0);
    this.delayNode.delayTime.value = this.currentParams.delayTime * 1.0; // max 1 second

    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = this.currentParams.delayFeedback;

    this.delayMix = this.ctx.createGain();
    this.delayMix.gain.value = this.currentParams.delayMix;

    // Wire delay: voiceBus → delayInput → delay → feedback loop, delay → delayMix → master
    this.voiceBus.connect(this.delayInput);
    this.delayInput.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode); // feedback loop
    this.delayNode.connect(this.delayMix);
    this.delayMix.connect(this.masterGain);
  }

  private setupReverb(): void {
    if (!this.ctx || !this.masterGain || !this.voiceBus) return;

    this.reverbInput = this.ctx.createGain();
    this.reverbInput.gain.value = 1.0;

    this.convolver = this.ctx.createConvolver();
    this.convolver.buffer = createReverbImpulse(
      this.ctx,
      2.0 + this.currentParams.reverbDecay * 4.0,
      1.5 + this.currentParams.reverbDecay * 3.0
    );

    this.reverbMix = this.ctx.createGain();
    this.reverbMix.gain.value = this.currentParams.reverbMix;

    // Wire reverb: voiceBus → reverbInput → convolver → reverbMix → master
    this.voiceBus.connect(this.reverbInput);
    this.reverbInput.connect(this.convolver);
    this.convolver.connect(this.reverbMix);
    this.reverbMix.connect(this.masterGain);
  }

  /**
   * Play a chord by assigning each note to a voice.
   */
  playChord(voicing: ChordVoicing, params?: Partial<SynthParams>): void {
    if (!this.initialized) return;

    if (params) {
      this.currentParams = { ...this.currentParams, ...params };
    }

    // Stop any currently playing notes
    this.stopChord();

    // Assign each note in the voicing to a voice
    const notesToPlay = voicing.frequencies.slice(0, MAX_VOICES);
    for (let i = 0; i < notesToPlay.length; i++) {
      if (i < this.voices.length) {
        this.voices[i].noteOn(notesToPlay[i], 0.8, this.currentParams);
      }
    }
  }

  /**
   * Stop all currently playing voices.
   */
  stopChord(): void {
    for (const voice of this.voices) {
      if (voice.isActive()) {
        voice.noteOff(this.currentParams);
      }
    }
  }

  /**
   * Update synth parameters in real-time.
   */
  updateParams(params: Partial<SynthParams>): void {
    this.currentParams = { ...this.currentParams, ...params };

    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Update active voice filter params
    for (const voice of this.voices) {
      if (voice.isActive()) {
        voice.updateParams(this.currentParams);
      }
    }

    // Update arpeggiator params
    this.arpeggiator.updateParams(this.currentParams);

    // Update delay
    if (params.delayTime !== undefined && this.delayNode) {
      this.delayNode.delayTime.setTargetAtTime(
        params.delayTime * 1.0, now, 0.05
      );
    }
    if (params.delayFeedback !== undefined && this.delayFeedback) {
      this.delayFeedback.gain.setTargetAtTime(
        params.delayFeedback * 0.85, now, 0.02 // cap at 0.85 to prevent runaway
      );
    }
    if (params.delayMix !== undefined && this.delayMix) {
      this.delayMix.gain.setTargetAtTime(params.delayMix, now, 0.02);
    }

    // Update reverb mix
    if (params.reverbMix !== undefined && this.reverbMix) {
      this.reverbMix.gain.setTargetAtTime(params.reverbMix, now, 0.02);
    }

    // Rebuild reverb IR if decay changed significantly
    if (params.reverbDecay !== undefined && this.convolver && this.ctx) {
      this.convolver.buffer = createReverbImpulse(
        this.ctx,
        2.0 + this.currentParams.reverbDecay * 4.0,
        1.5 + this.currentParams.reverbDecay * 3.0
      );
    }
  }

  /**
   * Set delay parameters.
   */
  setDelay(time: number, feedback: number, mix: number): void {
    this.updateParams({ delayTime: time, delayFeedback: feedback, delayMix: mix });
  }

  /**
   * Set reverb parameters.
   */
  setReverb(decay: number, mix: number): void {
    this.updateParams({ reverbDecay: decay, reverbMix: mix });
  }

  /**
   * Get current parameters.
   */
  getParams(): SynthParams {
    return { ...this.currentParams };
  }

  /**
   * Start arpeggiating a chord.
   */
  startArp(voicing: ChordVoicing, styleId: number, variationId: number, tempo: number): void {
    if (!this.initialized) return;
    this.stopChord(); // Stop any static chord
    this.arpeggiator.start(voicing, styleId, variationId, tempo, this.currentParams);
  }

  /**
   * Stop the arpeggiator.
   */
  stopArp(): void {
    this.arpeggiator.stop();
  }

  /**
   * Update arpeggiator tempo.
   */
  setArpTempo(bpm: number): void {
    this.arpeggiator.setTempo(bpm);
  }

  /**
   * Check if arpeggiator is currently running.
   */
  isArpRunning(): boolean {
    return this.arpeggiator.isRunning();
  }

  /**
   * Get the AudioContext (for sequencer scheduling).
   */
  getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  /**
   * Check if the engine is ready.
   */
  isReady(): boolean {
    return this.initialized;
  }

  /**
   * Clean up all audio resources.
   */
  dispose(): void {
    this.arpeggiator.dispose();
    for (const voice of this.voices) {
      voice.dispose();
    }
    this.voices = [];
    this.initialized = false;

    // Disconnect all nodes
    this.voiceBus?.disconnect();
    this.dryGain?.disconnect();
    this.delayInput?.disconnect();
    this.delayNode?.disconnect();
    this.delayFeedback?.disconnect();
    this.delayMix?.disconnect();
    this.reverbInput?.disconnect();
    this.convolver?.disconnect();
    this.reverbMix?.disconnect();
    this.masterGain?.disconnect();
  }
}
