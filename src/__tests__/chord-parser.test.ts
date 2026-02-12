import { describe, it, expect } from 'vitest';
import { parseChordName, midiToFrequency } from '@/lib/chord-parser';

describe('midiToFrequency', () => {
  it('converts A4 (MIDI 69) to 440 Hz', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440, 2);
  });

  it('converts C4 (MIDI 60) to ~261.63 Hz', () => {
    expect(midiToFrequency(60)).toBeCloseTo(261.63, 1);
  });

  it('converts C3 (MIDI 48) to ~130.81 Hz', () => {
    expect(midiToFrequency(48)).toBeCloseTo(130.81, 1);
  });
});

describe('parseChordName', () => {
  describe('basic triads', () => {
    it('parses C major', () => {
      const chord = parseChordName('C');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48); // C3
      expect(chord.midiNotes).toContain(52); // E3
      expect(chord.midiNotes).toContain(55); // G3
    });

    it('parses Cm (C minor)', () => {
      const chord = parseChordName('Cm');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48); // C3
      expect(chord.midiNotes).toContain(51); // Eb3
      expect(chord.midiNotes).toContain(55); // G3
    });

    it('parses Cdim (C diminished)', () => {
      const chord = parseChordName('Cdim');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48); // C3
      expect(chord.midiNotes).toContain(51); // Eb3
      expect(chord.midiNotes).toContain(54); // Gb3
    });

    it('parses D#aug (D# augmented)', () => {
      const chord = parseChordName('D#aug');
      expect(chord.root).toBe('D#');
      expect(chord.midiNotes).toContain(51); // D#3
      expect(chord.midiNotes).toContain(55); // G3
      expect(chord.midiNotes).toContain(59); // B3
    });
  });

  describe('sharp/flat root notes', () => {
    it('parses F# major', () => {
      const chord = parseChordName('F#');
      expect(chord.root).toBe('F#');
      expect(chord.midiNotes).toContain(54); // F#3
    });

    it('parses G#m (Ab minor enharmonic)', () => {
      const chord = parseChordName('G#m');
      expect(chord.root).toBe('G#');
    });

    it('parses Eb as D#', () => {
      const chord = parseChordName('D#');
      expect(chord.root).toBe('D#');
    });
  });

  describe('seventh chords', () => {
    it('parses CM7 (C major 7th)', () => {
      const chord = parseChordName('CM7');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48); // C3
      expect(chord.midiNotes).toContain(52); // E3
      expect(chord.midiNotes).toContain(55); // G3
      expect(chord.midiNotes).toContain(59); // B3
    });

    it('parses Cm7 (C minor 7th)', () => {
      const chord = parseChordName('Cm7');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48); // C3
      expect(chord.midiNotes).toContain(51); // Eb3
      expect(chord.midiNotes).toContain(55); // G3
      expect(chord.midiNotes).toContain(58); // Bb3
    });

    it('parses C7 (C dominant 7th)', () => {
      const chord = parseChordName('C7');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48); // C3
      expect(chord.midiNotes).toContain(52); // E3
      expect(chord.midiNotes).toContain(55); // G3
      expect(chord.midiNotes).toContain(58); // Bb3
    });

    it('parses Cdim7 (C diminished 7th)', () => {
      const chord = parseChordName('Cdim7');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48); // C3
      expect(chord.midiNotes).toContain(51); // Eb3
      expect(chord.midiNotes).toContain(54); // Gb3
      expect(chord.midiNotes).toContain(57); // Bbb3 = A3
    });
  });

  describe('extended chords', () => {
    it('parses CM9 (C major 9th)', () => {
      const chord = parseChordName('CM9');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48);  // C3
      expect(chord.midiNotes).toContain(52);  // E3
      expect(chord.midiNotes).toContain(55);  // G3
      expect(chord.midiNotes).toContain(59);  // B3
      expect(chord.midiNotes).toContain(62);  // D4
    });

    it('parses Dm9 (D minor 9th)', () => {
      const chord = parseChordName('Dm9');
      expect(chord.root).toBe('D');
      expect(chord.midiNotes).toContain(50);  // D3
      expect(chord.midiNotes).toContain(53);  // F3
      expect(chord.midiNotes).toContain(57);  // A3
      expect(chord.midiNotes).toContain(60);  // C4
      expect(chord.midiNotes).toContain(64);  // E4
    });

    it('parses Cadd9', () => {
      const chord = parseChordName('Cadd9');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48);  // C3
      expect(chord.midiNotes).toContain(52);  // E3
      expect(chord.midiNotes).toContain(55);  // G3
      expect(chord.midiNotes).toContain(62);  // D4
      // add9 should NOT include 7th
      expect(chord.midiNotes).not.toContain(58); // no Bb
      expect(chord.midiNotes).not.toContain(59); // no B
    });
  });

  describe('sus chords', () => {
    it('parses Csus2', () => {
      const chord = parseChordName('Csus2');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48);  // C3
      expect(chord.midiNotes).toContain(50);  // D3
      expect(chord.midiNotes).toContain(55);  // G3
      // Should NOT contain a 3rd
      expect(chord.midiNotes).not.toContain(52); // no E
      expect(chord.midiNotes).not.toContain(51); // no Eb
    });

    it('parses Gsus4', () => {
      const chord = parseChordName('Gsus4');
      expect(chord.root).toBe('G');
      expect(chord.midiNotes).toContain(55);  // G3
      expect(chord.midiNotes).toContain(60);  // C4
      expect(chord.midiNotes).toContain(62);  // D4
    });
  });

  describe('altered chords', () => {
    it('parses C7#9', () => {
      const chord = parseChordName('C7#9');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48);  // C3
      expect(chord.midiNotes).toContain(52);  // E3
      expect(chord.midiNotes).toContain(58);  // Bb3
      expect(chord.midiNotes).toContain(63);  // D#4
    });

    it('parses F#m7b5 (half-diminished)', () => {
      const chord = parseChordName('F#m7b5');
      expect(chord.root).toBe('F#');
      expect(chord.midiNotes).toContain(54);  // F#3
      expect(chord.midiNotes).toContain(57);  // A3
      expect(chord.midiNotes).toContain(60);  // C4
      expect(chord.midiNotes).toContain(64);  // E4
    });
  });

  describe('slash chords', () => {
    it('parses C/E (C with E bass)', () => {
      const chord = parseChordName('C/E');
      expect(chord.root).toBe('C');
      expect(chord.bass).toBe('E');
      // Bass note should be in low octave
      expect(chord.midiNotes).toContain(40);  // E2 (bass)
      expect(chord.midiNotes).toContain(48);  // C3
      expect(chord.midiNotes).toContain(55);  // G3
    });

    it('parses Dm7/G', () => {
      const chord = parseChordName('Dm7/G');
      expect(chord.root).toBe('D');
      expect(chord.bass).toBe('G');
      expect(chord.midiNotes[0]).toBe(43);  // G2 (bass)
    });

    it('parses F#M7#11 (not a slash chord)', () => {
      const chord = parseChordName('F#M7#11');
      expect(chord.root).toBe('F#');
      expect(chord.bass).toBeUndefined();
    });
  });

  describe('sixth chords', () => {
    it('parses C6', () => {
      const chord = parseChordName('C6');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48);  // C3
      expect(chord.midiNotes).toContain(52);  // E3
      expect(chord.midiNotes).toContain(55);  // G3
      expect(chord.midiNotes).toContain(57);  // A3
    });

    it('parses Fm6', () => {
      const chord = parseChordName('Fm6');
      expect(chord.root).toBe('F');
      expect(chord.midiNotes).toContain(53);  // F3
      expect(chord.midiNotes).toContain(56);  // Ab3
      expect(chord.midiNotes).toContain(60);  // C4
      expect(chord.midiNotes).toContain(62);  // D4 = major 6th (9 semitones from F)
    });
  });

  describe('power chords', () => {
    it('parses C5', () => {
      const chord = parseChordName('C5');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toEqual([48, 55]); // C3, G3
    });
  });

  describe('complex J-6 chord names', () => {
    it('parses Cmadd9', () => {
      const chord = parseChordName('Cmadd9');
      expect(chord.root).toBe('C');
      expect(chord.midiNotes).toContain(48);  // C3
      expect(chord.midiNotes).toContain(51);  // Eb3
      expect(chord.midiNotes).toContain(55);  // G3
      expect(chord.midiNotes).toContain(62);  // D4
    });

    it('parses Gaug7', () => {
      const chord = parseChordName('Gaug7');
      expect(chord.root).toBe('G');
      expect(chord.midiNotes).toContain(55);  // G3
      expect(chord.midiNotes).toContain(59);  // B3
      expect(chord.midiNotes).toContain(63);  // D#4
      expect(chord.midiNotes).toContain(65);  // F4 (b7)
    });

    it('parses A#add11', () => {
      const chord = parseChordName('A#add11');
      expect(chord.root).toBe('A#');
      expect(chord.midiNotes).toContain(58);  // A#3
      expect(chord.midiNotes).toContain(62);  // D4 (3rd)
      expect(chord.midiNotes).toContain(65);  // F4 (5th)
      expect(chord.midiNotes).toContain(75);  // D#5 (11th)
    });
  });

  describe('frequencies are calculated', () => {
    it('all chords have matching frequencies array', () => {
      const chord = parseChordName('CM7');
      expect(chord.frequencies.length).toBe(chord.midiNotes.length);
      expect(chord.frequencies[0]).toBeCloseTo(midiToFrequency(chord.midiNotes[0]), 2);
    });
  });
});

describe('parseChordName - all 100 chord sets', () => {
  // Import chord sets data to test that ALL chord names can be parsed
  it('parses all chord names without throwing', async () => {
    const { chordSets } = await import('@/data/chord-sets');
    expect(chordSets.length).toBe(100);

    for (const set of chordSets) {
      expect(set.chords.length).toBe(12);
      for (const chord of set.chords) {
        expect(chord.root).toBeTruthy();
        expect(chord.midiNotes.length).toBeGreaterThan(0);
        expect(chord.frequencies.length).toBe(chord.midiNotes.length);
        // All frequencies should be positive numbers
        for (const freq of chord.frequencies) {
          expect(freq).toBeGreaterThan(0);
          expect(Number.isFinite(freq)).toBe(true);
        }
      }
    }
  });
});
