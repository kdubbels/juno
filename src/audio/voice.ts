import { SynthParams } from '@/types';

/**
 * Maps a normalized 0-1 parameter to filter frequency range.
 * Uses an exponential curve for natural-feeling filter sweep.
 */
function mapFilterCutoff(normalized: number): number {
  const minFreq = 60;
  const maxFreq = 12000;
  return minFreq * Math.pow(maxFreq / minFreq, normalized);
}

/**
 * Maps normalized resonance (0-1) to Q factor.
 */
function mapResonance(normalized: number): number {
  // Q range: 0.5 (gentle) to 20 (self-oscillating)
  return 0.5 + normalized * 19.5;
}

/**
 * Maps normalized envelope time (0-1) to seconds.
 */
function mapEnvelopeTime(normalized: number): number {
  // 5ms to 5s exponential
  return 0.005 * Math.pow(1000, normalized);
}

/**
 * Single JUNO-60-style synth voice.
 *
 * Architecture:
 *   OSC1 (sawtooth) ─┐
 *                     ├─→ Filter (LP) → Envelope (gain) → VCA (gain) → output
 *   OSC2 (pulse/PWM) ─┘
 *
 * Each noteOn creates fresh oscillators (Web Audio oscillators can only start once).
 */
export class SynthVoice {
  private ctx: AudioContext;
  private destination: AudioNode;

  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private oscGain1: GainNode;
  private oscGain2: GainNode;
  private filter: BiquadFilterNode;
  private envelope: GainNode;
  private vca: GainNode;

  private releaseTimeout: ReturnType<typeof setTimeout> | null = null;
  private active = false;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.destination = destination;

    // Oscillator mix gains
    this.oscGain1 = ctx.createGain();
    this.oscGain1.gain.value = 0.5;

    this.oscGain2 = ctx.createGain();
    this.oscGain2.gain.value = 0.5;

    // Low-pass filter (JUNO-60 uses 24dB/oct but BiquadFilter is 12dB,
    // so we cascade two for a steeper slope)
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 8000;
    this.filter.Q.value = 1;

    // Amplitude envelope
    this.envelope = ctx.createGain();
    this.envelope.gain.value = 0;

    // VCA (master voice volume)
    this.vca = ctx.createGain();
    this.vca.gain.value = 0.25; // per-voice level to avoid clipping with 4 voices

    // Signal chain
    this.oscGain1.connect(this.filter);
    this.oscGain2.connect(this.filter);
    this.filter.connect(this.envelope);
    this.envelope.connect(this.vca);
    this.vca.connect(this.destination);
  }

  noteOn(frequency: number, velocity: number, params: SynthParams): void {
    // Clean up any existing oscillators
    this.killOscillators();

    if (this.releaseTimeout) {
      clearTimeout(this.releaseTimeout);
      this.releaseTimeout = null;
    }

    const now = this.ctx.currentTime;

    // Create oscillator 1: Sawtooth
    this.osc1 = this.ctx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc1.frequency.setValueAtTime(frequency, now);
    this.osc1.connect(this.oscGain1);

    // Create oscillator 2: Square (PWM approximation via detuned square)
    this.osc2 = this.ctx.createOscillator();
    this.osc2.type = 'square';
    this.osc2.frequency.setValueAtTime(frequency, now);
    // Slight detune for chorus/thickness effect (classic JUNO-60 trick)
    this.osc2.detune.setValueAtTime(7, now);
    this.osc2.connect(this.oscGain2);

    // Apply filter parameters
    const cutoffFreq = mapFilterCutoff(params.filterCutoff);
    const q = mapResonance(params.filterResonance);
    this.filter.frequency.setValueAtTime(cutoffFreq, now);
    this.filter.Q.setValueAtTime(q, now);

    // Apply ADSR envelope
    const attack = mapEnvelopeTime(params.envAttack);
    const decay = mapEnvelopeTime(params.envDecay);
    const sustain = params.envSustain;
    const vol = velocity * 0.8;

    this.envelope.gain.cancelScheduledValues(now);
    this.envelope.gain.setValueAtTime(0, now);
    // Attack
    this.envelope.gain.linearRampToValueAtTime(vol, now + attack);
    // Decay to sustain
    this.envelope.gain.linearRampToValueAtTime(vol * sustain, now + attack + decay);

    // Filter envelope: open filter during attack, close during decay
    const filterEnvAmount = cutoffFreq * 2;
    this.filter.frequency.cancelScheduledValues(now);
    this.filter.frequency.setValueAtTime(cutoffFreq, now);
    this.filter.frequency.linearRampToValueAtTime(
      Math.min(cutoffFreq + filterEnvAmount, 20000),
      now + attack
    );
    this.filter.frequency.linearRampToValueAtTime(cutoffFreq, now + attack + decay);

    // Start oscillators
    this.osc1.start(now);
    this.osc2.start(now);

    this.active = true;
  }

  noteOff(params: SynthParams): void {
    if (!this.active) return;

    const now = this.ctx.currentTime;
    const release = mapEnvelopeTime(params.envRelease);

    // Release envelope
    this.envelope.gain.cancelScheduledValues(now);
    this.envelope.gain.setValueAtTime(this.envelope.gain.value, now);
    this.envelope.gain.linearRampToValueAtTime(0, now + release);

    // Schedule oscillator cleanup after release completes
    this.releaseTimeout = setTimeout(() => {
      this.killOscillators();
      this.active = false;
    }, release * 1000 + 50);
  }

  updateParams(params: SynthParams): void {
    const now = this.ctx.currentTime;
    const cutoffFreq = mapFilterCutoff(params.filterCutoff);
    const q = mapResonance(params.filterResonance);

    this.filter.frequency.setTargetAtTime(cutoffFreq, now, 0.02);
    this.filter.Q.setTargetAtTime(q, now, 0.02);
  }

  isActive(): boolean {
    return this.active;
  }

  dispose(): void {
    this.killOscillators();
    if (this.releaseTimeout) {
      clearTimeout(this.releaseTimeout);
    }
    this.oscGain1.disconnect();
    this.oscGain2.disconnect();
    this.filter.disconnect();
    this.envelope.disconnect();
    this.vca.disconnect();
  }

  private killOscillators(): void {
    if (this.osc1) {
      try { this.osc1.stop(); } catch { /* already stopped */ }
      this.osc1.disconnect();
      this.osc1 = null;
    }
    if (this.osc2) {
      try { this.osc2.stop(); } catch { /* already stopped */ }
      this.osc2.disconnect();
      this.osc2 = null;
    }
  }
}
