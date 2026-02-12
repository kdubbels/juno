import { ChordSet } from '@/types';
import { chordSets } from './chord-sets';

export const genres = [
  'Pop', 'Jazz', 'Blues', 'Trad Maj', 'Trad Min',
  'Pop Min', 'Jazz Min', 'Oct Stack', '4th Stack', '5th Stack',
  'Utility', 'Pop/Synth', 'Cinematic', 'Synthwave', 'Trance',
  'House', 'Jazz House', 'Techno', 'EDM', 'Gospel/R&B',
  'Lofi R&B', 'Funk', 'Neo Soul', 'Neo-Soul', 'Jazz/Bossa',
  'Bossa Nova', 'Classical', 'Modern',
] as const;

export type Genre = typeof genres[number];

export function getChordSetsByGenre(genre: string): ChordSet[] {
  return chordSets.filter(s => s.genre === genre);
}

export function getUniqueGenres(): string[] {
  return [...new Set(chordSets.map(s => s.genre))];
}
