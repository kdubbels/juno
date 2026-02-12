import { ArpStyle, ArpVariation } from '@/types';

/**
 * Generate variations for a style by applying different rhythmic subdivisions
 * and pattern lengths to the base note pattern generator.
 */
function makeVariations(
  generatePattern: (variationId: number) => number[],
  generateRhythm: (variationId: number) => number[],
  namePrefix: string
): ArpVariation[] {
  return Array.from({ length: 12 }, (_, i) => {
    const id = i + 1;
    return {
      id,
      pattern: generatePattern(id),
      rhythm: generateRhythm(id),
      name: `${namePrefix} ${id}`,
    };
  });
}

// Common rhythm patterns (values are beat fractions: 1 = quarter, 0.5 = eighth, 0.25 = sixteenth)
const RHYTHMS = {
  quarters: [1, 1, 1, 1],
  eighths: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
  sixteenths: [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25],
  triplets: [1/3, 1/3, 1/3, 1/3, 1/3, 1/3, 1/3, 1/3, 1/3, 1/3, 1/3, 1/3],
  dotted8ths: [0.75, 0.75, 0.75, 0.75, 0.75],
  swung: [0.667, 0.333, 0.667, 0.333, 0.667, 0.333, 0.667, 0.333],
  mixed1: [0.5, 0.5, 0.25, 0.25, 0.5, 0.5, 0.5, 0.25, 0.25, 0.5],
  mixed2: [0.75, 0.25, 0.5, 0.5, 0.75, 0.25, 0.5, 0.5],
  mixed3: [1, 0.5, 0.5, 1, 0.5, 0.5],
  gallop: [0.25, 0.25, 0.5, 0.25, 0.25, 0.5, 0.25, 0.25, 0.5, 0.25, 0.25, 0.5],
  syncopated: [0.75, 0.5, 0.75, 0.5, 0.5],
  habanera: [0.75, 0.25, 0.5, 0.25, 0.25],
};

function rhythmForVariation(id: number): number[] {
  switch (id) {
    case 1: return RHYTHMS.quarters;
    case 2: return RHYTHMS.eighths;
    case 3: return RHYTHMS.sixteenths;
    case 4: return RHYTHMS.triplets;
    case 5: return RHYTHMS.dotted8ths;
    case 6: return RHYTHMS.swung;
    case 7: return RHYTHMS.mixed1;
    case 8: return RHYTHMS.mixed2;
    case 9: return RHYTHMS.mixed3;
    case 10: return RHYTHMS.gallop;
    case 11: return RHYTHMS.syncopated;
    case 12: return RHYTHMS.habanera;
    default: return RHYTHMS.eighths;
  }
}

// Style 1: Up - ascending through chord notes
const upStyle: ArpStyle = {
  id: 1,
  name: 'Up',
  variations: makeVariations(
    (id) => {
      // Ascending patterns with different ranges
      if (id <= 4) return [0, 1, 2, 3]; // Basic 4-note up
      if (id <= 8) return [0, 1, 2, 3, 4, 5]; // Extended 6-note up (wraps with octave)
      return [0, 1, 2, 3, 0, 1, 2, 3]; // Repeated 4-note up
    },
    rhythmForVariation,
    'Up'
  ),
};

// Style 2: Down - descending through chord notes
const downStyle: ArpStyle = {
  id: 2,
  name: 'Down',
  variations: makeVariations(
    (id) => {
      if (id <= 4) return [3, 2, 1, 0];
      if (id <= 8) return [5, 4, 3, 2, 1, 0];
      return [3, 2, 1, 0, 3, 2, 1, 0];
    },
    rhythmForVariation,
    'Down'
  ),
};

// Style 3: Up-Down - bounce pattern
const upDownStyle: ArpStyle = {
  id: 3,
  name: 'Up-Down',
  variations: makeVariations(
    (id) => {
      if (id <= 4) return [0, 1, 2, 3, 2, 1];
      if (id <= 8) return [0, 1, 2, 3, 3, 2, 1, 0]; // with repeated top/bottom
      return [0, 1, 2, 3, 2, 1, 0, 1]; // continuous bounce
    },
    rhythmForVariation,
    'Up-Down'
  ),
};

// Style 4: Random - random note selection (indices act as a seed pattern)
const randomStyle: ArpStyle = {
  id: 4,
  name: 'Random',
  variations: makeVariations(
    (id) => {
      // Pre-defined "random" patterns for reproducibility
      const patterns: Record<number, number[]> = {
        1: [2, 0, 3, 1],
        2: [1, 3, 0, 2, 3, 0],
        3: [3, 1, 2, 0, 1, 3, 2, 0],
        4: [0, 3, 1, 2],
        5: [2, 3, 0, 1, 3, 2],
        6: [1, 0, 3, 2, 0, 3],
        7: [3, 0, 2, 1, 0, 3, 1, 2],
        8: [0, 2, 1, 3, 2, 0],
        9: [2, 1, 3, 0],
        10: [3, 2, 0, 1, 2, 3, 1, 0],
        11: [1, 3, 2, 0, 3, 1],
        12: [0, 3, 2, 1, 3, 0, 1, 2],
      };
      return patterns[id] ?? [2, 0, 3, 1];
    },
    rhythmForVariation,
    'Random'
  ),
};

// Style 5: Chord Strum - quick strum then hold
const strumStyle: ArpStyle = {
  id: 5,
  name: 'Chord Strum',
  variations: makeVariations(
    (id) => {
      if (id <= 3) return [0, 1, 2, 3]; // Up strum
      if (id <= 6) return [3, 2, 1, 0]; // Down strum
      if (id <= 9) return [0, 1, 2, 3, 3, 2, 1, 0]; // Up-down strum
      return [0, 1, 2, 3, 0, 1, 2, 3]; // Double strum
    },
    (id) => {
      // Strums use very short notes followed by silence
      if (id <= 3) return [0.1, 0.1, 0.1, 0.1]; // Very fast strum
      if (id <= 6) return [0.15, 0.15, 0.15, 0.15]; // Medium strum
      if (id <= 9) return [0.1, 0.1, 0.1, 0.5, 0.1, 0.1, 0.1, 0.5]; // Strum with pause
      return [0.1, 0.1, 0.1, 0.7, 0.1, 0.1, 0.1, 0.7]; // Strum with longer pause
    },
    'Strum'
  ),
};

// Style 6: Rhythmic - chord hits in rhythmic patterns
const rhythmicStyle: ArpStyle = {
  id: 6,
  name: 'Rhythmic',
  variations: makeVariations(
    () => {
      // All notes play together as chord hits, -1 means "all notes"
      return [-1, -1, -1, -1];
    },
    (id) => {
      // Different rhythmic patterns for chord hits
      const patterns: Record<number, number[]> = {
        1: [1, 1, 1, 1], // Straight quarters
        2: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], // Straight eighths
        3: [0.75, 0.25, 0.5, 0.5], // Syncopated
        4: [1, 0.5, 0.5, 1, 0.5, 0.5], // 3+3+2
        5: [0.5, 1, 0.5, 0.5, 0.5], // Offbeat accent
        6: [0.25, 0.75, 0.25, 0.75, 0.5, 0.5], // Ska/reggae
        7: [1.5, 0.5, 1, 1], // Half-dotted
        8: [0.5, 0.25, 0.25, 0.5, 0.5, 0.5, 0.5], // Funk
        9: [0.75, 0.75, 0.5, 1], // Bossa-like
        10: [0.25, 0.25, 0.5, 0.25, 0.25, 0.5, 0.25, 0.25, 0.5, 0.25, 0.25, 0.5], // Gallop
        11: [1, 1, 0.5, 0.5, 1], // March
        12: [0.5, 0.5, 0.5, 0.25, 0.25, 0.5, 0.5, 0.5, 0.5], // Shuffle
      };
      return patterns[id] ?? [1, 1, 1, 1];
    },
    'Rhythm'
  ),
};

// Style 7: Bass + Chord - bass note then upper chord tones
const bassChordStyle: ArpStyle = {
  id: 7,
  name: 'Bass + Chord',
  variations: makeVariations(
    (id) => {
      // 0 = bass (root), -1 = full chord
      if (id <= 4) return [0, -1, 0, -1]; // Alternating bass/chord
      if (id <= 8) return [0, -1, -1, 0, -1, -1]; // Bass then two chords
      return [0, 0, -1, 0, -1, -1]; // Double bass + chords
    },
    (id) => {
      if (id <= 4) return rhythmForVariation(id);
      if (id <= 8) return [0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
      return [0.25, 0.25, 0.5, 0.25, 0.25, 0.5];
    },
    'Bass+Chord'
  ),
};

// Style 8: Broken - broken chord patterns (non-sequential intervals)
const brokenStyle: ArpStyle = {
  id: 8,
  name: 'Broken',
  variations: makeVariations(
    (id) => {
      const patterns: Record<number, number[]> = {
        1: [0, 2, 1, 3], // Skip pattern
        2: [0, 2, 1, 3, 2, 0], // Extended skip
        3: [0, 3, 1, 2], // Wide skip
        4: [3, 0, 2, 1], // Reverse skip
        5: [0, 2, 3, 1, 0, 3], // Alternating wide/narrow
        6: [0, 3, 2, 0, 1, 3], // Pedal-tone-like
        7: [0, 1, 3, 0, 2, 3], // Rising with skips
        8: [3, 1, 2, 0, 3, 2], // Falling with skips
        9: [0, 3, 0, 2, 0, 1], // Pedal on root
        10: [0, 2, 0, 3, 0, 1, 0, 2], // Root pedal extended
        11: [3, 1, 3, 0, 3, 2], // Top-note pedal
        12: [0, 3, 1, 0, 2, 3, 1, 2], // Complex broken
      };
      return patterns[id] ?? [0, 2, 1, 3];
    },
    rhythmForVariation,
    'Broken'
  ),
};

// Style 9: Sequence - melodic sequence patterns
const sequenceStyle: ArpStyle = {
  id: 9,
  name: 'Sequence',
  variations: makeVariations(
    (id) => {
      const patterns: Record<number, number[]> = {
        1: [0, 1, 2, 1, 2, 3], // Step up in thirds
        2: [3, 2, 1, 2, 1, 0], // Step down in thirds
        3: [0, 1, 0, 2, 0, 3], // From root to each note
        4: [0, 1, 2, 0, 1, 2, 3, 0], // Rotating ascend
        5: [0, 2, 1, 3, 2, 0], // Zigzag
        6: [0, 1, 2, 3, 3, 2, 1, 0], // Scale run up-down
        7: [0, 0, 1, 1, 2, 2, 3, 3], // Double notes
        8: [0, 1, 2, 1, 0, 1, 2, 3], // Approach from below
        9: [3, 2, 1, 2, 3, 2, 1, 0], // Approach from above
        10: [0, 2, 1, 0, 3, 1, 2, 3], // Weaving
        11: [0, 1, 3, 2, 0, 2, 3, 1], // Cross pattern
        12: [0, 3, 1, 2, 3, 0, 2, 1], // Spiral
      };
      return patterns[id] ?? [0, 1, 2, 1, 2, 3];
    },
    rhythmForVariation,
    'Sequence'
  ),
};

export const arpStyles: ArpStyle[] = [
  upStyle,
  downStyle,
  upDownStyle,
  randomStyle,
  strumStyle,
  rhythmicStyle,
  bassChordStyle,
  brokenStyle,
  sequenceStyle,
];

export function getArpStyle(id: number): ArpStyle | undefined {
  return arpStyles.find(s => s.id === id);
}

export function getArpVariation(styleId: number, variationId: number): ArpVariation | undefined {
  const style = getArpStyle(styleId);
  if (!style) return undefined;
  return style.variations.find(v => v.id === variationId);
}
