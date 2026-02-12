import { NoteName, ChordVoicing } from '@/types';

const NOTE_NAMES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Enharmonic mappings for flat notation
const ENHARMONIC_MAP: Record<string, NoteName> = {
  'Cb': 'B', 'Db': 'C#', 'Eb': 'D#', 'Fb': 'E', 'Gb': 'F#',
  'Ab': 'G#', 'Bb': 'A#',
  'C': 'C', 'C#': 'C#', 'D': 'D', 'D#': 'D#', 'E': 'E', 'F': 'F',
  'F#': 'F#', 'G': 'G', 'G#': 'G#', 'A': 'A', 'A#': 'A#', 'B': 'B',
};

/**
 * Convert MIDI note number to frequency in Hz.
 * A4 (MIDI 69) = 440 Hz
 */
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Get the semitone index (0-11) for a note name, handling flats.
 */
function noteToSemitone(note: NoteName): number {
  return NOTE_NAMES.indexOf(note);
}

/**
 * Parse the root note from the beginning of a chord name string.
 * Returns [noteName, remainingString].
 */
function parseRootNote(input: string): [NoteName, string] {
  if (input.length === 0) throw new Error('Empty chord name');

  const letter = input[0].toUpperCase();
  if (!'ABCDEFG'.includes(letter)) throw new Error(`Invalid note letter: ${letter}`);

  let notePart = letter;
  let rest = input.slice(1);

  // Check for sharp or flat
  if (rest.startsWith('#')) {
    notePart += '#';
    rest = rest.slice(1);
  } else if (rest.startsWith('b') && !rest.startsWith('bass')) {
    // 'b' is flat only if it's a note modifier, not part of quality like "b5", "b9", "b13"
    // Check: if the next char after 'b' is a digit or end of string following a root letter,
    // then 'b' is a flat sign only if we're still parsing the root
    // Flat applies when: Eb, Ab, Db, Gb, Bb, Cb, Fb
    // Doesn't apply when: Cm7b5 (the b is part of quality)
    // Simple rule: 'b' is flat if immediately after the root letter
    notePart += 'b';
    rest = rest.slice(1);
  }

  const resolved = ENHARMONIC_MAP[notePart];
  if (!resolved) throw new Error(`Cannot resolve note: ${notePart}`);

  return [resolved, rest];
}

/**
 * Interval definitions in semitones from root.
 */
const INTERVALS: Record<string, number> = {
  '1': 0,        // root / unison
  'b2': 1,       // minor 2nd
  '2': 2,        // major 2nd
  'b3': 3,       // minor 3rd
  '3': 4,        // major 3rd
  '4': 5,        // perfect 4th
  '#4': 6,       // augmented 4th / tritone
  'b5': 6,       // diminished 5th
  '5': 7,        // perfect 5th
  '#5': 8,       // augmented 5th
  'b6': 8,       // minor 6th (enharmonic with #5)
  '6': 9,        // major 6th
  'bb7': 9,      // diminished 7th (enharmonic with 6)
  'b7': 10,      // minor 7th
  '7': 11,       // major 7th
  'b9': 13,      // flat 9th
  '9': 14,       // 9th
  '#9': 15,      // sharp 9th
  '11': 17,      // 11th
  '#11': 18,     // sharp 11th
  'b13': 20,     // flat 13th
  '13': 21,      // 13th
};

/**
 * Build intervals array from a chord quality string.
 * Returns array of semitone offsets from root.
 */
function qualityToIntervals(quality: string): number[] {
  // Normalize quality string
  const q = quality.trim();

  // Remove parenthetical "no X" markers and collect them
  const noNotes = new Set<string>();
  const cleanQ = q.replace(/\(?\s*no\s*(\d+)\s*\)?/gi, (_, n) => {
    noNotes.add(n);
    return '';
  }).replace(/\(\)/g, '').trim();

  let intervals = buildIntervalsFromQuality(cleanQ);

  // Remove "no" notes
  if (noNotes.size > 0) {
    intervals = intervals.filter(semitone => {
      for (const n of noNotes) {
        if (INTERVALS[n] !== undefined && semitone === INTERVALS[n]) return false;
      }
      return true;
    });
  }

  return intervals;
}

function buildIntervalsFromQuality(q: string): number[] {
  // Power chord / 5th
  if (q === '5') return [0, 7];

  // Handle "sus" chords
  if (q.startsWith('sus')) return parseSusChord(q);

  // Determine if minor, diminished, augmented, or major
  const isMinor = q.startsWith('m') && !q.startsWith('maj') && !q.startsWith('M');
  const isDim = q.startsWith('dim') || q.startsWith('Dim');
  const isAug = q.startsWith('aug') || q.startsWith('+');

  let third: number;
  let fifth: number;
  let remaining: string;

  if (isDim) {
    third = INTERVALS['b3'];
    fifth = INTERVALS['b5'];
    remaining = q.replace(/^[Dd]im/, '');
  } else if (isAug) {
    third = INTERVALS['3'];
    fifth = INTERVALS['#5'];
    remaining = q.replace(/^aug|\+/, '');
  } else if (isMinor) {
    third = INTERVALS['b3'];
    fifth = INTERVALS['5'];
    remaining = q.slice(1); // remove 'm'
  } else {
    // Major
    third = INTERVALS['3'];
    fifth = INTERVALS['5'];
    // Handle "M7", "M9", "M13" etc. - the "M" indicates major 7th extensions
    // Also handle "Maj7", "Maj9" etc.
    const majExtMatch = q.match(/^(?:M(?:aj)?|maj)(\d+.*)/);
    if (majExtMatch) {
      // "M7" -> need to flag that 7th should be major, not dominant
      remaining = 'M' + majExtMatch[1]; // preserve "M" prefix for parseExtensions
    } else {
      remaining = q.replace(/^[Mm]aj/, '').replace(/^M/, '');
    }
  }

  const intervals = [0, third, fifth];

  // Parse remaining quality modifiers
  if (remaining === '' || remaining === 'or') {
    return intervals;
  }

  return parseExtensions(intervals, remaining, isMinor, isDim);
}

function parseSusChord(q: string): number[] {
  const intervals = [0];
  const remaining = q.slice(3); // remove 'sus'

  if (remaining.startsWith('2')) {
    intervals.push(INTERVALS['2']); // sus2
    intervals.push(INTERVALS['5']);
    return parseAdditionalIntervals(intervals, remaining.slice(1));
  } else if (remaining.startsWith('4')) {
    intervals.push(INTERVALS['4']); // sus4
    intervals.push(INTERVALS['5']);
    return parseAdditionalIntervals(intervals, remaining.slice(1));
  } else if (remaining.startsWith('9')) {
    // sus9 = sus4 + 9
    intervals.push(INTERVALS['4']);
    intervals.push(INTERVALS['5']);
    intervals.push(INTERVALS['b7']);
    intervals.push(INTERVALS['9']);
    return parseAdditionalIntervals(intervals, remaining.slice(1));
  } else if (remaining.startsWith('11')) {
    // sus11
    intervals.push(INTERVALS['4']);
    intervals.push(INTERVALS['5']);
    intervals.push(INTERVALS['b7']);
    intervals.push(INTERVALS['11']);
    return parseAdditionalIntervals(intervals, remaining.slice(2));
  } else if (remaining.startsWith('13')) {
    // sus13
    intervals.push(INTERVALS['4']);
    intervals.push(INTERVALS['5']);
    intervals.push(INTERVALS['b7']);
    intervals.push(INTERVALS['13']);
    return parseAdditionalIntervals(intervals, remaining.slice(2));
  }

  // Default sus4
  intervals.push(INTERVALS['4']);
  intervals.push(INTERVALS['5']);
  return parseAdditionalIntervals(intervals, remaining);
}

function parseAdditionalIntervals(intervals: number[], remaining: string): number[] {
  let r = remaining;

  // Parse /13, /b13, etc. appended intervals
  while (r.length > 0) {
    if (r.startsWith('/')) {
      r = r.slice(1);
      continue;
    }

    const match = r.match(/^([#b]?\d+)/);
    if (match) {
      const intervalName = match[1];
      if (INTERVALS[intervalName] !== undefined) {
        const semitone = INTERVALS[intervalName];
        if (!intervals.includes(semitone)) {
          intervals.push(semitone);
        }
      }
      r = r.slice(match[0].length);
    } else {
      break;
    }
  }

  return intervals;
}

function parseExtensions(
  intervals: number[],
  remaining: string,
  isMinor: boolean,
  isDim: boolean
): number[] {
  let r = remaining;

  // Handle "add" prefix
  if (r.startsWith('add')) {
    r = r.slice(3);
    const match = r.match(/^([#b]?\d+)/);
    if (match) {
      const intervalName = match[1];
      if (INTERVALS[intervalName] !== undefined) {
        intervals.push(INTERVALS[intervalName]);
      }
      r = r.slice(match[0].length);
    }
    return parseAdditionalModifiers(intervals, r);
  }

  // Handle 7th variants
  if (r.startsWith('M7') || r.startsWith('maj7') || r.startsWith('Maj7')) {
    intervals.push(INTERVALS['7']); // major 7th
    r = r.replace(/^(?:M(?:aj)?7|maj7|Maj7)/, '');
  } else if (r === '7' || r.startsWith('7')) {
    if (isDim) {
      intervals.push(INTERVALS['bb7']); // diminished 7th = 9 semitones
    } else {
      intervals.push(INTERVALS['b7']); // dominant 7th
    }
    r = r.slice(1);
  } else if (r.startsWith('6')) {
    intervals.push(INTERVALS['6']);
    r = r.slice(1);
    if (r.startsWith('/9') || r.startsWith('9')) {
      r = r.replace(/^\/?9/, '');
      intervals.push(INTERVALS['9']);
    }
    return parseAdditionalModifiers(intervals, r);
  } else if (r.startsWith('9')) {
    // 9th chord implies 7th
    if (isMinor || isDim) {
      intervals.push(INTERVALS['b7']);
    } else {
      intervals.push(INTERVALS['b7']); // dominant 9th by default
    }
    intervals.push(INTERVALS['9']);
    r = r.slice(1);
  } else if (r === '11' || r.startsWith('11')) {
    intervals.push(INTERVALS['b7']);
    intervals.push(INTERVALS['9']);
    intervals.push(INTERVALS['11']);
    r = r.slice(2);
  } else if (r.startsWith('13')) {
    intervals.push(INTERVALS['b7']);
    intervals.push(INTERVALS['9']);
    intervals.push(INTERVALS['13']);
    r = r.slice(2);
  }

  // Handle "M9", "M13" - major 7th + extension
  if (r.startsWith('M9') || r.startsWith('Maj9')) {
    intervals.push(INTERVALS['7']); // major 7th
    intervals.push(INTERVALS['9']);
    r = r.replace(/^M(?:aj)?9/, '');
  } else if (r.startsWith('M13') || r.startsWith('Maj13')) {
    intervals.push(INTERVALS['7']); // major 7th
    intervals.push(INTERVALS['9']);
    intervals.push(INTERVALS['13']);
    r = r.replace(/^M(?:aj)?13/, '');
  } else if (r.startsWith('M11') || r.startsWith('Maj11')) {
    intervals.push(INTERVALS['7']);
    intervals.push(INTERVALS['9']);
    intervals.push(INTERVALS['11']);
    r = r.replace(/^M(?:aj)?11/, '');
  }

  return parseAdditionalModifiers(intervals, r);
}

function parseAdditionalModifiers(intervals: number[], remaining: string): number[] {
  let r = remaining;

  while (r.length > 0) {
    // Skip separators
    if (r.startsWith('/') || r.startsWith(' ')) {
      r = r.slice(1);
      continue;
    }

    // Handle "add" keyword
    if (r.startsWith('add')) {
      r = r.slice(3);
      const match = r.match(/^([#b]?\d+)/);
      if (match) {
        const intervalName = match[1];
        if (INTERVALS[intervalName] !== undefined) {
          const semitone = INTERVALS[intervalName];
          if (!intervals.includes(semitone)) {
            intervals.push(semitone);
          }
        }
        r = r.slice(match[0].length);
      }
      continue;
    }

    // Handle alterations like #5, b5, #9, b9, #11, b13
    const altMatch = r.match(/^([#b]+\d+)/);
    if (altMatch) {
      const intervalName = altMatch[1];
      if (INTERVALS[intervalName] !== undefined) {
        const semitone = INTERVALS[intervalName];
        // Replace the natural version if present
        const naturalName = intervalName.replace(/[#b]+/, '');
        if (INTERVALS[naturalName] !== undefined) {
          const naturalSemitone = INTERVALS[naturalName];
          const idx = intervals.indexOf(naturalSemitone);
          if (idx !== -1) {
            intervals[idx] = semitone;
          } else if (!intervals.includes(semitone)) {
            intervals.push(semitone);
          }
        } else if (!intervals.includes(semitone)) {
          intervals.push(semitone);
        }
      }
      r = r.slice(altMatch[0].length);
      continue;
    }

    // Handle "sus2", "sus4" in middle of quality
    if (r.startsWith('sus')) {
      r = r.slice(3);
      if (r.startsWith('2')) {
        // Replace 3rd with 2nd
        const thirdIdx = intervals.indexOf(INTERVALS['3']);
        const minThirdIdx = intervals.indexOf(INTERVALS['b3']);
        if (thirdIdx !== -1) intervals[thirdIdx] = INTERVALS['2'];
        else if (minThirdIdx !== -1) intervals[minThirdIdx] = INTERVALS['2'];
        else intervals.push(INTERVALS['2']);
        r = r.slice(1);
      } else if (r.startsWith('4')) {
        const thirdIdx = intervals.indexOf(INTERVALS['3']);
        const minThirdIdx = intervals.indexOf(INTERVALS['b3']);
        if (thirdIdx !== -1) intervals[thirdIdx] = INTERVALS['4'];
        else if (minThirdIdx !== -1) intervals[minThirdIdx] = INTERVALS['4'];
        else intervals.push(INTERVALS['4']);
        r = r.slice(1);
      }
      continue;
    }

    // Handle "alt" (altered dominant: b5 #5 b9 #9)
    if (r.startsWith('alt')) {
      // Altered dominant typically: 1 3 b7 b5(or #5) b9(or #9)
      if (!intervals.includes(INTERVALS['b7'])) intervals.push(INTERVALS['b7']);
      // Replace 5 with #5
      const fifthIdx = intervals.indexOf(INTERVALS['5']);
      if (fifthIdx !== -1) intervals[fifthIdx] = INTERVALS['#5'];
      else if (!intervals.includes(INTERVALS['#5']) && !intervals.includes(INTERVALS['b5'])) {
        intervals.push(INTERVALS['#5']);
      }
      if (!intervals.includes(INTERVALS['b9'])) intervals.push(INTERVALS['b9']);
      r = r.slice(3);
      continue;
    }

    // Skip unknown characters
    r = r.slice(1);
  }

  return intervals;
}

/**
 * Parse a full chord name string into a ChordVoicing.
 * Handles formats like: "Cadd9", "F#m7b5", "Dm9/F", "CM7#11", "C7(13)", etc.
 */
export function parseChordName(name: string): ChordVoicing {
  // Clean the name
  const cleanName = name.trim();

  // Detect slash chord bass note
  // The slash chord bass note is the part after the LAST "/" that looks like a note name
  // But be careful: "CM9/#11" - the #11 is NOT a bass note
  let bass: NoteName | undefined;
  let chordPart = cleanName;

  // Find potential bass note after slash
  const slashIdx = cleanName.lastIndexOf('/');
  if (slashIdx > 0) {
    const afterSlash = cleanName.slice(slashIdx + 1);
    // It's a bass note if it starts with a valid note letter and is short (1-2 chars)
    // and doesn't look like an interval modifier (#11, b5, 9, etc.)
    if (/^[A-G][b#]?$/i.test(afterSlash)) {
      try {
        const [bassNote] = parseRootNote(afterSlash);
        bass = bassNote;
        chordPart = cleanName.slice(0, slashIdx);
      } catch {
        // Not a valid bass note, treat as part of quality
      }
    }
  }

  // Parse root note
  const [root, quality] = parseRootNote(chordPart);

  // Handle parenthetical notation like "7(13)", "M7(11)"
  const normalizedQuality = quality
    .replace(/\((\d+)\)/g, '$1')   // Remove parens around numbers
    .replace(/\(#(\d+)\)/g, '#$1') // Handle (#11) etc.
    .replace(/\(b(\d+)\)/g, 'b$1');

  // Get intervals for this chord quality
  const intervals = qualityToIntervals(normalizedQuality);

  // Remove duplicates and sort
  const uniqueIntervals = [...new Set(intervals)].sort((a, b) => a - b);

  // Calculate MIDI notes (starting from octave 3, MIDI 48 = C3)
  const rootMidi = 48 + noteToSemitone(root);
  let midiNotes = uniqueIntervals.map(interval => rootMidi + interval);

  // Add bass note if slash chord
  if (bass !== undefined) {
    const bassMidi = 36 + noteToSemitone(bass); // Bass in octave 2
    // If bass is already in the chord (just in a different octave), keep as is
    // Otherwise add it
    midiNotes = [bassMidi, ...midiNotes.filter(n => n % 12 !== bassMidi % 12)];
  }

  // Calculate frequencies
  const frequencies = midiNotes.map(midiToFrequency);

  return {
    name: cleanName,
    root,
    quality: normalizedQuality,
    bass,
    midiNotes,
    frequencies,
  };
}

/**
 * Parse a raw chord set definition into a full ChordSet.
 */
export function parseChordSet(raw: { id: number; genre: string; chords: string[] }): {
  id: number;
  genre: string;
  chords: ChordVoicing[];
} {
  return {
    id: raw.id,
    genre: raw.genre,
    chords: raw.chords.map(parseChordName),
  };
}
