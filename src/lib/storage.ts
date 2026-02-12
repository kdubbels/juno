export interface SavedProgression {
  id: string;
  name: string;
  chordSetId: number;
  chordIndices: number[];
  tempo: number;
  createdAt: number;
}

const STORAGE_KEY = 'j6-progressions';

function getAll(): SavedProgression[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedProgression[];
  } catch {
    return [];
  }
}

function setAll(progressions: SavedProgression[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progressions));
}

export function loadProgressions(): SavedProgression[] {
  return getAll();
}

export function saveProgression(
  name: string,
  chordSetId: number,
  chordIndices: number[],
  tempo: number
): SavedProgression {
  const progression: SavedProgression = {
    id: `prog_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    chordSetId,
    chordIndices,
    tempo,
    createdAt: Date.now(),
  };

  const all = getAll();
  all.push(progression);
  setAll(all);
  return progression;
}

export function deleteProgression(id: string): void {
  const all = getAll();
  setAll(all.filter(p => p.id !== id));
}
