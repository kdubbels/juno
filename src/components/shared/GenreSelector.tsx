'use client';

import { useChordSetSelector } from '@/hooks/useChordSetSelector';

export function GenreSelector() {
  const { activeId, setChordSet, setsByGenre } = useChordSetSelector();

  return (
    <select
      value={activeId}
      onChange={(e) => setChordSet(Number(e.target.value))}
      className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-sm text-zinc-300 font-mono"
    >
      {setsByGenre.map(({ genre, sets }) => (
        <optgroup key={genre} label={genre}>
          {sets.map(set => (
            <option key={set.id} value={set.id}>
              {set.id}. {set.genre}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
