export interface SynthPreset {
  id: number;
  name: string;
  osc1Type: 'sawtooth' | 'square';
  osc2Type: 'sawtooth' | 'square';
  oscMix: number;           // 0 = osc1 only, 1 = osc2 only, 0.5 = equal
  pulseWidth: number;       // 0-1 for PWM
  filterCutoff: number;     // 0-1 normalized
  filterResonance: number;  // 0-1 normalized
  envAttack: number;        // 0-1 normalized
  envDecay: number;         // 0-1 normalized
  envSustain: number;       // 0-1 normalized
  envRelease: number;       // 0-1 normalized
  filterEnvAmount: number;  // 0-1 how much envelope modulates filter
}

export const synthPresets: SynthPreset[] = [
  // === PADS (0-15) ===
  { id: 0, name: 'Warm Pad', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.45, filterResonance: 0.15, envAttack: 0.5, envDecay: 0.4, envSustain: 0.8, envRelease: 0.6, filterEnvAmount: 0.3 },
  { id: 1, name: 'Bright Strings', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.7, filterResonance: 0.1, envAttack: 0.3, envDecay: 0.3, envSustain: 0.75, envRelease: 0.5, filterEnvAmount: 0.2 },
  { id: 2, name: 'Lush Pad', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.4, pulseWidth: 0.6, filterCutoff: 0.4, filterResonance: 0.2, envAttack: 0.6, envDecay: 0.5, envSustain: 0.85, envRelease: 0.7, filterEnvAmount: 0.25 },
  { id: 3, name: 'Dark Pad', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.25, filterResonance: 0.15, envAttack: 0.7, envDecay: 0.5, envSustain: 0.8, envRelease: 0.8, filterEnvAmount: 0.2 },
  { id: 4, name: 'Ethereal Pad', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.3, filterCutoff: 0.35, filterResonance: 0.25, envAttack: 0.8, envDecay: 0.4, envSustain: 0.7, envRelease: 0.9, filterEnvAmount: 0.35 },
  { id: 5, name: 'Analog Strings', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.55, filterResonance: 0.1, envAttack: 0.4, envDecay: 0.35, envSustain: 0.7, envRelease: 0.55, filterEnvAmount: 0.3 },
  { id: 6, name: 'Choir', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.6, pulseWidth: 0.45, filterCutoff: 0.35, filterResonance: 0.3, envAttack: 0.5, envDecay: 0.4, envSustain: 0.75, envRelease: 0.6, filterEnvAmount: 0.2 },
  { id: 7, name: 'Glass Pad', osc1Type: 'square', osc2Type: 'sawtooth', oscMix: 0.3, pulseWidth: 0.5, filterCutoff: 0.6, filterResonance: 0.35, envAttack: 0.3, envDecay: 0.6, envSustain: 0.5, envRelease: 0.7, filterEnvAmount: 0.5 },
  { id: 8, name: 'Sweep Pad', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.2, filterResonance: 0.3, envAttack: 0.6, envDecay: 0.7, envSustain: 0.6, envRelease: 0.8, filterEnvAmount: 0.7 },
  { id: 9, name: 'Soft Pad', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.3, filterResonance: 0.1, envAttack: 0.6, envDecay: 0.4, envSustain: 0.85, envRelease: 0.7, filterEnvAmount: 0.15 },
  { id: 10, name: 'Ambient Wash', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.45, pulseWidth: 0.4, filterCutoff: 0.3, filterResonance: 0.2, envAttack: 0.9, envDecay: 0.5, envSustain: 0.7, envRelease: 0.95, filterEnvAmount: 0.3 },
  { id: 11, name: 'Vintage Strings', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.5, filterResonance: 0.12, envAttack: 0.35, envDecay: 0.3, envSustain: 0.7, envRelease: 0.5, filterEnvAmount: 0.25 },
  { id: 12, name: 'Thick Pad', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.55, pulseWidth: 0.6, filterCutoff: 0.4, filterResonance: 0.18, envAttack: 0.5, envDecay: 0.45, envSustain: 0.8, envRelease: 0.65, filterEnvAmount: 0.2 },
  { id: 13, name: 'Crystal Pad', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.3, filterCutoff: 0.55, filterResonance: 0.4, envAttack: 0.4, envDecay: 0.5, envSustain: 0.6, envRelease: 0.7, filterEnvAmount: 0.45 },
  { id: 14, name: 'Warm Blanket', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.3, filterResonance: 0.08, envAttack: 0.7, envDecay: 0.5, envSustain: 0.9, envRelease: 0.8, filterEnvAmount: 0.1 },
  { id: 15, name: 'Space Pad', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.4, pulseWidth: 0.35, filterCutoff: 0.35, filterResonance: 0.25, envAttack: 0.8, envDecay: 0.6, envSustain: 0.65, envRelease: 0.9, filterEnvAmount: 0.4 },

  // === KEYS / ELECTRIC PIANO (16-27) ===
  { id: 16, name: 'Electric Piano', osc1Type: 'square', osc2Type: 'sawtooth', oscMix: 0.3, pulseWidth: 0.5, filterCutoff: 0.5, filterResonance: 0.15, envAttack: 0.01, envDecay: 0.5, envSustain: 0.3, envRelease: 0.4, filterEnvAmount: 0.5 },
  { id: 17, name: 'Clav', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.3, filterCutoff: 0.65, filterResonance: 0.2, envAttack: 0.0, envDecay: 0.3, envSustain: 0.2, envRelease: 0.25, filterEnvAmount: 0.6 },
  { id: 18, name: 'Organ', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.6, filterResonance: 0.05, envAttack: 0.01, envDecay: 0.1, envSustain: 0.9, envRelease: 0.15, filterEnvAmount: 0.1 },
  { id: 19, name: 'Harpsichord', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.4, pulseWidth: 0.3, filterCutoff: 0.7, filterResonance: 0.3, envAttack: 0.0, envDecay: 0.4, envSustain: 0.15, envRelease: 0.3, filterEnvAmount: 0.5 },
  { id: 20, name: 'Mellow Keys', osc1Type: 'square', osc2Type: 'sawtooth', oscMix: 0.35, pulseWidth: 0.5, filterCutoff: 0.4, filterResonance: 0.1, envAttack: 0.02, envDecay: 0.45, envSustain: 0.4, envRelease: 0.35, filterEnvAmount: 0.4 },
  { id: 21, name: 'Bright Keys', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.75, filterResonance: 0.15, envAttack: 0.01, envDecay: 0.35, envSustain: 0.35, envRelease: 0.3, filterEnvAmount: 0.45 },
  { id: 22, name: 'Pluck', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.4, filterCutoff: 0.6, filterResonance: 0.2, envAttack: 0.0, envDecay: 0.25, envSustain: 0.1, envRelease: 0.2, filterEnvAmount: 0.7 },
  { id: 23, name: 'Marimba', osc1Type: 'square', osc2Type: 'sawtooth', oscMix: 0.3, pulseWidth: 0.5, filterCutoff: 0.5, filterResonance: 0.25, envAttack: 0.0, envDecay: 0.3, envSustain: 0.05, envRelease: 0.2, filterEnvAmount: 0.6 },
  { id: 24, name: 'Vibes', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.55, filterResonance: 0.2, envAttack: 0.01, envDecay: 0.6, envSustain: 0.2, envRelease: 0.5, filterEnvAmount: 0.4 },
  { id: 25, name: 'Bell', osc1Type: 'square', osc2Type: 'sawtooth', oscMix: 0.4, pulseWidth: 0.3, filterCutoff: 0.65, filterResonance: 0.35, envAttack: 0.0, envDecay: 0.7, envSustain: 0.1, envRelease: 0.6, filterEnvAmount: 0.5 },
  { id: 26, name: 'Celesta', osc1Type: 'square', osc2Type: 'square', oscMix: 0.4, pulseWidth: 0.4, filterCutoff: 0.6, filterResonance: 0.3, envAttack: 0.0, envDecay: 0.5, envSustain: 0.08, envRelease: 0.45, filterEnvAmount: 0.55 },
  { id: 27, name: 'Music Box', osc1Type: 'square', osc2Type: 'sawtooth', oscMix: 0.25, pulseWidth: 0.5, filterCutoff: 0.7, filterResonance: 0.4, envAttack: 0.0, envDecay: 0.4, envSustain: 0.05, envRelease: 0.35, filterEnvAmount: 0.6 },

  // === LEADS (28-39) ===
  { id: 28, name: 'Saw Lead', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.65, filterResonance: 0.2, envAttack: 0.02, envDecay: 0.3, envSustain: 0.7, envRelease: 0.25, filterEnvAmount: 0.3 },
  { id: 29, name: 'Square Lead', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.55, filterResonance: 0.15, envAttack: 0.01, envDecay: 0.25, envSustain: 0.75, envRelease: 0.2, filterEnvAmount: 0.25 },
  { id: 30, name: 'Sync Lead', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.6, pulseWidth: 0.4, filterCutoff: 0.7, filterResonance: 0.3, envAttack: 0.01, envDecay: 0.2, envSustain: 0.65, envRelease: 0.2, filterEnvAmount: 0.5 },
  { id: 31, name: 'Acid Lead', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.3, filterResonance: 0.65, envAttack: 0.0, envDecay: 0.2, envSustain: 0.3, envRelease: 0.15, filterEnvAmount: 0.8 },
  { id: 32, name: 'Whistle', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.4, filterResonance: 0.5, envAttack: 0.1, envDecay: 0.2, envSustain: 0.8, envRelease: 0.3, filterEnvAmount: 0.2 },
  { id: 33, name: 'Portamento Lead', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.45, filterCutoff: 0.55, filterResonance: 0.25, envAttack: 0.05, envDecay: 0.3, envSustain: 0.7, envRelease: 0.25, filterEnvAmount: 0.35 },
  { id: 34, name: 'Warm Lead', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.5, filterResonance: 0.15, envAttack: 0.03, envDecay: 0.35, envSustain: 0.65, envRelease: 0.3, filterEnvAmount: 0.3 },
  { id: 35, name: 'Resonant Lead', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.4, filterCutoff: 0.45, filterResonance: 0.55, envAttack: 0.01, envDecay: 0.25, envSustain: 0.6, envRelease: 0.2, filterEnvAmount: 0.6 },
  { id: 36, name: 'Nasal Lead', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.3, filterCutoff: 0.5, filterResonance: 0.45, envAttack: 0.0, envDecay: 0.2, envSustain: 0.7, envRelease: 0.15, filterEnvAmount: 0.4 },
  { id: 37, name: 'Soft Lead', osc1Type: 'square', osc2Type: 'sawtooth', oscMix: 0.4, pulseWidth: 0.5, filterCutoff: 0.4, filterResonance: 0.1, envAttack: 0.05, envDecay: 0.3, envSustain: 0.7, envRelease: 0.3, filterEnvAmount: 0.2 },
  { id: 38, name: 'Brass Lead', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.35, filterResonance: 0.15, envAttack: 0.08, envDecay: 0.2, envSustain: 0.75, envRelease: 0.2, filterEnvAmount: 0.65 },
  { id: 39, name: 'PWM Lead', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.2, filterCutoff: 0.55, filterResonance: 0.2, envAttack: 0.02, envDecay: 0.25, envSustain: 0.7, envRelease: 0.2, filterEnvAmount: 0.3 },

  // === BASS (40-51) ===
  { id: 40, name: 'Sub Bass', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.2, filterResonance: 0.1, envAttack: 0.0, envDecay: 0.3, envSustain: 0.8, envRelease: 0.15, filterEnvAmount: 0.1 },
  { id: 41, name: 'Saw Bass', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.35, filterResonance: 0.2, envAttack: 0.0, envDecay: 0.25, envSustain: 0.5, envRelease: 0.15, filterEnvAmount: 0.5 },
  { id: 42, name: 'Acid Bass', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.2, filterResonance: 0.7, envAttack: 0.0, envDecay: 0.15, envSustain: 0.2, envRelease: 0.1, filterEnvAmount: 0.85 },
  { id: 43, name: 'Pluck Bass', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.4, filterCutoff: 0.4, filterResonance: 0.25, envAttack: 0.0, envDecay: 0.2, envSustain: 0.15, envRelease: 0.1, filterEnvAmount: 0.6 },
  { id: 44, name: 'Funk Bass', osc1Type: 'square', osc2Type: 'sawtooth', oscMix: 0.4, pulseWidth: 0.5, filterCutoff: 0.35, filterResonance: 0.35, envAttack: 0.0, envDecay: 0.2, envSustain: 0.3, envRelease: 0.12, filterEnvAmount: 0.55 },
  { id: 45, name: 'Rubber Bass', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.6, filterCutoff: 0.25, filterResonance: 0.3, envAttack: 0.0, envDecay: 0.35, envSustain: 0.4, envRelease: 0.2, filterEnvAmount: 0.4 },
  { id: 46, name: 'Warm Bass', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.3, filterResonance: 0.1, envAttack: 0.01, envDecay: 0.3, envSustain: 0.6, envRelease: 0.2, filterEnvAmount: 0.3 },
  { id: 47, name: 'Growl Bass', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.25, filterResonance: 0.5, envAttack: 0.0, envDecay: 0.18, envSustain: 0.35, envRelease: 0.12, filterEnvAmount: 0.7 },
  { id: 48, name: 'Moog Bass', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.6, pulseWidth: 0.45, filterCutoff: 0.3, filterResonance: 0.35, envAttack: 0.0, envDecay: 0.22, envSustain: 0.4, envRelease: 0.15, filterEnvAmount: 0.55 },
  { id: 49, name: 'Round Bass', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.25, filterResonance: 0.08, envAttack: 0.01, envDecay: 0.35, envSustain: 0.55, envRelease: 0.2, filterEnvAmount: 0.2 },
  { id: 50, name: 'Punch Bass', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.3, filterResonance: 0.2, envAttack: 0.0, envDecay: 0.15, envSustain: 0.3, envRelease: 0.1, filterEnvAmount: 0.75 },
  { id: 51, name: 'Wobble Bass', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.3, filterCutoff: 0.2, filterResonance: 0.55, envAttack: 0.0, envDecay: 0.3, envSustain: 0.25, envRelease: 0.15, filterEnvAmount: 0.8 },

  // === FX / SPECIAL (52-63) ===
  { id: 52, name: 'Stab', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.4, filterCutoff: 0.6, filterResonance: 0.25, envAttack: 0.0, envDecay: 0.12, envSustain: 0.1, envRelease: 0.08, filterEnvAmount: 0.7 },
  { id: 53, name: 'Brass Section', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.35, filterResonance: 0.12, envAttack: 0.1, envDecay: 0.15, envSustain: 0.8, envRelease: 0.15, filterEnvAmount: 0.6 },
  { id: 54, name: 'Synth Brass', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.55, pulseWidth: 0.45, filterCutoff: 0.4, filterResonance: 0.18, envAttack: 0.06, envDecay: 0.2, envSustain: 0.75, envRelease: 0.18, filterEnvAmount: 0.5 },
  { id: 55, name: 'Noise Pad', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.2, filterResonance: 0.4, envAttack: 0.5, envDecay: 0.6, envSustain: 0.5, envRelease: 0.8, filterEnvAmount: 0.5 },
  { id: 56, name: 'Resonance Sweep', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.15, filterResonance: 0.7, envAttack: 0.0, envDecay: 0.5, envSustain: 0.2, envRelease: 0.4, filterEnvAmount: 0.9 },
  { id: 57, name: 'Arp Tone', osc1Type: 'square', osc2Type: 'sawtooth', oscMix: 0.4, pulseWidth: 0.4, filterCutoff: 0.55, filterResonance: 0.2, envAttack: 0.0, envDecay: 0.15, envSustain: 0.25, envRelease: 0.15, filterEnvAmount: 0.5 },
  { id: 58, name: 'Chiptune', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.8, filterResonance: 0.05, envAttack: 0.0, envDecay: 0.2, envSustain: 0.6, envRelease: 0.1, filterEnvAmount: 0.1 },
  { id: 59, name: 'Retro Poly', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.5, filterResonance: 0.15, envAttack: 0.02, envDecay: 0.35, envSustain: 0.5, envRelease: 0.3, filterEnvAmount: 0.35 },
  { id: 60, name: 'Film Score', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.35, filterResonance: 0.1, envAttack: 0.6, envDecay: 0.4, envSustain: 0.8, envRelease: 0.7, filterEnvAmount: 0.25 },
  { id: 61, name: 'Synthwave', osc1Type: 'sawtooth', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.4, filterCutoff: 0.45, filterResonance: 0.2, envAttack: 0.03, envDecay: 0.3, envSustain: 0.6, envRelease: 0.3, filterEnvAmount: 0.4 },
  { id: 62, name: 'Lo-Fi', osc1Type: 'square', osc2Type: 'square', oscMix: 0.5, pulseWidth: 0.6, filterCutoff: 0.3, filterResonance: 0.1, envAttack: 0.02, envDecay: 0.4, envSustain: 0.5, envRelease: 0.35, filterEnvAmount: 0.2 },
  { id: 63, name: 'Init Patch', osc1Type: 'sawtooth', osc2Type: 'sawtooth', oscMix: 0.5, pulseWidth: 0.5, filterCutoff: 0.5, filterResonance: 0.15, envAttack: 0.01, envDecay: 0.3, envSustain: 0.6, envRelease: 0.3, filterEnvAmount: 0.3 },
];

export function getPreset(id: number): SynthPreset {
  return synthPresets[Math.max(0, Math.min(id, synthPresets.length - 1))];
}
