'use client';

import { ChordVoicing } from '@/types';

interface ChordDisplayProps {
  chord: ChordVoicing | null;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midiToNoteName(midi: number): string {
  const note = NOTE_NAMES[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${note}${octave}`;
}

export function ChordDisplay({ chord }: ChordDisplayProps) {
  if (!chord) return null;

  return (
    <div className="text-xs text-zinc-500 font-mono">
      <span className="text-zinc-400">{chord.name}</span>
      <span className="mx-1">:</span>
      {chord.midiNotes.map((n, i) => (
        <span key={i}>
          {i > 0 && <span className="text-zinc-700"> </span>}
          {midiToNoteName(n)}
        </span>
      ))}
    </div>
  );
}
